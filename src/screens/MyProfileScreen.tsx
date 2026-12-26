import React, { useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader, HEADER_HEIGHT, HeaderButton, HeaderMenu } from '../components/AppHeader';
import { Avatar } from '../components/Avatar';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { Glass, GlassScene } from '../components/Glass';
import { Icon, IconName } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { ActionRow } from '../components/rows';
import { currentUser, ME, posts } from '../data/sampleData';
import { useApp } from '../state/AppContext';
import { plural } from '../utils/format';

/** Layout of the page, measured from the status bar. The scroll animation needs these numbers. */
const AVATAR = { y: 30, size: 92 };
const NAME = { y: 132, height: 30 };
const STATUS = { y: 165, height: 20 };
const BUTTONS = { y: 198, height: 58 };
const PHONE = { y: 268, height: 60 };
const SWITCH = { y: 340, height: 42 };
const GRID_Y = 392;
/** Scroll position at which the Posts switch reaches the header and stays there. */
const STUCK = SWITCH.y - HEADER_HEIGHT;

const COLUMNS = 3;
const GAP = 2;
/** The posts in rows. Rows that share their width out cannot wrap when a phone rounds to whole pixels. */
const postRows = Array.from({ length: Math.ceil(posts.length / COLUMNS) }, (_, i) => posts.slice(i * COLUMNS, (i + 1) * COLUMNS));

const views = ['Posts', 'Archived Posts'] as const;

type Props = {
  /** Grows from 0 to 1 while the page slides in. */
  shown: Animated.AnimatedInterpolation<number>;
  onOpenSettings: () => void;
};

/** The Profile tab. Not one of the 20 required screens. */
export function MyProfileScreen({ shown, onOpenSettings }: Props) {
  const { theme, phone } = useApp();
  const navigation = useNavigation();
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const window = useSafeAreaFrame();
  const [view, setView] = useState<(typeof views)[number]>('Posts');
  const scrollY = useRef(new Animated.Value(0)).current;
  const between = (inputRange: number[], outputRange: number[]) => scrollY.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  const tileHeight = ((window.width - GAP * (COLUMNS - 1)) / COLUMNS) * 1.25;

  const buttons: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'camera-plus', label: 'Set Photo', onPress: notice },
    { icon: 'pencil', label: 'Edit Info', onPress: notice },
    { icon: 'cog', label: 'Settings', onPress: onOpenSettings },
  ];

  const content = (
    <Animated.ScrollView
      // Always long enough to bring the switch up to the header.
      contentContainerStyle={{ paddingTop: insets.top + BUTTONS.y, paddingBottom: insets.bottom + TAB_BAR_SPACE + 60, minHeight: window.height + STUCK }}
      showsVerticalScrollIndicator={false} scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
    >
      <View style={[styles.buttons, { marginBottom: PHONE.y - BUTTONS.y - BUTTONS.height }]}>
        {/* The three buttons grow while the page comes in. */}
        {buttons.map((button) => (
          <Animated.View key={button.label} style={{ flex: 1, opacity: shown, transform: [{ scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
            <Folding scrollY={scrollY} y={BUTTONS.y} height={BUTTONS.height} radius={18}>
              <Pressable
                onPress={button.onPress} accessibilityRole="button" accessibilityLabel={button.label}
                android_ripple={{ color: theme.pressed }} style={[styles.button, { backgroundColor: theme.card }]}
              >
                <Icon name={button.icon} size={23} color={theme.text} />
                <Text style={[styles.buttonLabel, { color: theme.text }]}>{button.label}</Text>
              </Pressable>
            </Folding>
          </Animated.View>
        ))}
      </View>
      <View style={{ marginHorizontal: 12, marginBottom: SWITCH.y - PHONE.y - PHONE.height }}>
        <Folding scrollY={scrollY} y={PHONE.y} height={PHONE.height} radius={20}>
          <View style={[styles.phone, { backgroundColor: theme.card }]}><ActionRow label={phone} detail="Mobile" /></View>
        </Folding>
      </View>

      <Animated.View
        style={[styles.switch, {
          marginBottom: GRID_Y - SWITCH.y - SWITCH.height,
          transform: [{ translateY: scrollY.interpolate({ inputRange: [0, STUCK, STUCK + 1], outputRange: [0, 0, 1], extrapolateLeft: 'clamp' }) }],
        }]}
      >
        <Glass style={styles.switchPill}>
          {views.map((v) => (
            <Pressable
              key={v} onPress={() => setView(v)} accessibilityRole="tab" accessibilityLabel={v} accessibilityState={{ selected: v === view }}
              style={[styles.segment, v === view && { backgroundColor: theme.selected }]}
            >
              <Text style={{ fontSize: 14.5, fontWeight: '600', color: v === view ? theme.accent : theme.muted }}>{v}</Text>
            </Pressable>
          ))}
        </Glass>
      </Animated.View>

      {view === 'Posts' ? (
        <View style={styles.grid}>
          {postRows.map((row) => (
            <View key={row[0].id} style={styles.gridRow}>
              {row.map((post) => (
                <Pressable key={post.id} onPress={notice} accessibilityRole="imagebutton" accessibilityLabel={`Post, ${plural(post.views, 'view')}`} style={{ flex: 1 }}>
                  <Image source={post.photo} style={{ width: '100%', height: tileHeight }} />
                  <View style={[styles.stat, { left: 5 }]}><Icon name="play" size={12} color="#FFFFFF" /><Text style={styles.statText}>{post.duration}</Text></View>
                  <View style={[styles.stat, { right: 5 }]}><Icon name="eye" size={12} color="#FFFFFF" /><Text style={styles.statText}>{post.views}</Text></View>
                </Pressable>
              ))}
              {/* Empty places keep the photos of a short last row at their normal width. */}
              {Array.from({ length: COLUMNS - row.length }, (_, i) => <View key={i} style={{ flex: 1 }} />)}
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <Icon name="archive-outline" size={56} color={theme.badgeMuted} />
          <Text style={{ color: theme.muted, fontSize: 15.5 }}>No archived posts yet</Text>
        </View>
      )}
    </Animated.ScrollView>
  );

  const status = [styles.line, styles.status, { top: insets.top + STATUS.y }];
  const statusMotion = { translateY: between([0, 134], [0, -134]) };
  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <GlassScene color={theme.backdrop} content={content}>
        <AppHeader
          fade={between([BUTTONS.y - HEADER_HEIGHT - 30, BUTTONS.y - HEADER_HEIGHT], [0, 1])} background={theme.backdrop}
          left={<HeaderButton glass icon="qrcode" label="Show QR code" onPress={() => navigation.navigate('QrCode')} />}
          right={
            <HeaderMenu
              glass
              items={[
                { icon: 'palette-outline', label: 'Change profile color', onPress: notice },
                { icon: 'at', label: 'Set username', onPress: notice },
              ]}
            />
          }
        />

        {/* Avatar, name and status float over the page: each one travels to its own place in the header. */}
        <View style={[StyleSheet.absoluteFill, styles.travellers]} pointerEvents="none">
          <Animated.View
            style={[styles.avatar, {
              top: insets.top + AVATAR.y, opacity: between([112, 128], [1, 0]),
              transform: [
                { translateY: between([0, 125], [0, -(insets.top + AVATAR.y + AVATAR.size / 2)]) },
                { scale: between([0, 112], [1, 0.22]) },
              ],
            }]}
          >
            <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={AVATAR.size} />
            <Animated.View style={[StyleSheet.absoluteFill, styles.shade, { opacity: between([15, 85], [0, 1]) }]} />
          </Animated.View>
          <Animated.Text
            numberOfLines={1}
            style={[styles.line, styles.name, {
              top: insets.top + NAME.y, color: theme.text,
              transform: [{ translateY: between([0, 127], [0, -127]) }, { scale: between([50, 127], [1, 0.78]) }],
            }]}
          >
            {currentUser.name}
          </Animated.Text>
          <Animated.Text style={[status, { color: theme.accent, opacity: between([STUCK - 16, STUCK - 6], [1, 0]), transform: [statusMotion] }]}>online</Animated.Text>
          <Animated.Text style={[status, { color: theme.muted, opacity: between([STUCK - 10, STUCK], [0, 1]), transform: [statusMotion] }]}>{plural(posts.length, 'post')}</Animated.Text>
        </View>

        <Pressable
          onPress={notice} accessibilityRole="button" android_ripple={{ color: 'rgba(255,255,255,0.3)' }}
          style={[styles.add, { bottom: insets.bottom + TAB_BAR_SPACE, backgroundColor: theme.accent }]}
        >
          <Icon name="camera" size={20} color="#FFFFFF" />
          <Text style={styles.addText}>Add a post</Text>
        </Pressable>
      </GlassScene>
    </View>
  );
}

type FoldingProps = { scrollY: Animated.Value; y: number; height: number; radius: number; children: React.ReactNode };

/**
 * A block that gets shorter when it reaches the header. The clip moves on with the
 * page while its content stays under the header, so only the lower part is left.
 */
function Folding({ scrollY, y, height, radius, children }: FoldingProps) {
  const start = y - HEADER_HEIGHT;
  const inputRange = [start, start + height * 0.5, start + height];
  const interpolate = (outputRange: number[]) => scrollY.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  return (
    <View style={{ height, borderRadius: radius, overflow: 'hidden' }}>
      <Animated.View style={{ height, borderRadius: radius, overflow: 'hidden', opacity: interpolate([1, 0.7, 0]), transform: [{ translateY: interpolate([0, height * 0.5, height]) }] }}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Above the header and its fade.
  travellers: { zIndex: 3 },
  avatar: { position: 'absolute', alignSelf: 'center', width: AVATAR.size, height: AVATAR.size },
  shade: { borderRadius: AVATAR.size / 2, backgroundColor: '#000000' },
  line: { position: 'absolute', left: 60, right: 60, textAlign: 'center' },
  name: { height: NAME.height, lineHeight: NAME.height, fontSize: 23, fontWeight: '700' },
  status: { height: STATUS.height, lineHeight: STATUS.height, fontSize: 14.5 },
  buttons: { flexDirection: 'row', gap: 8, marginHorizontal: 12 },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  buttonLabel: { fontSize: 12.5, fontWeight: '600' },
  phone: { flex: 1, justifyContent: 'center' },
  switch: { zIndex: 1, height: SWITCH.height, alignItems: 'center' },
  switchPill: { height: SWITCH.height, borderRadius: SWITCH.height / 2, flexDirection: 'row', padding: 3 },
  segment: { borderRadius: SWITCH.height / 2, paddingHorizontal: 16, justifyContent: 'center' },
  grid: { gap: GAP, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' },
  gridRow: { flexDirection: 'row', gap: GAP },
  stat: { position: 'absolute', bottom: 5, flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 9, paddingHorizontal: 6, height: 18, backgroundColor: 'rgba(0,0,0,0.45)' },
  statText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '600' },
  empty: { alignItems: 'center', gap: 10, paddingTop: 50 },
  add: { position: 'absolute', alignSelf: 'center', height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 18, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.25)' },
  addText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
