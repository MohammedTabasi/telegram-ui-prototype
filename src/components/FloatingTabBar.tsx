import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { currentUser, ME } from '../data/sampleData';
import { useApp, useTheme } from '../state/AppContext';
import { Avatar } from './Avatar';
import { Glass } from './Glass';
import { Icon, IconName, Ionicon } from './Icon';

export const tabs = ['Chats', 'Contacts', 'Settings', 'Profile'] as const;
export type Tab = (typeof tabs)[number];

const icons: Record<'Contacts' | 'Settings', { outlined: IconName; filled: IconName }> = {
  Contacts: { outlined: 'account-circle-outline', filled: 'account-circle' },
  Settings: { outlined: 'cog-outline', filled: 'cog' },
};

function TabIcon({ tab, filled, color }: { tab: Exclude<Tab, 'Profile'>; filled: boolean; color: string }) {
  // Mirrored: Telegram has the large bubble on the left.
  if (tab === 'Chats') return <Ionicon name={filled ? 'chatbubbles' : 'chatbubbles-outline'} size={25} color={color} style={styles.mirrored} />;
  return <Icon name={filled ? icons[tab].filled : icons[tab].outlined} size={25} color={color} />;
}

/** Space a scrolling page must leave free at the bottom. */
export const TAB_BAR_SPACE = 84;

/** Dims the end of a page. Rows stay visible, at about a third, down to the edge of the screen. */
export function BottomFade({ color }: { color: string }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      pointerEvents="none" colors={[`${color}00`, `${color}A6`]} locations={[0, 0.6]}
      style={[styles.fade, { height: insets.bottom + 84 }]}
    />
  );
}

type Shown = Animated.AnimatedInterpolation<number>;
type ItemProps = { tab: Tab; selected: boolean; on: Shown; unread: number; onPress: () => void };

/** One tab. The selected look lies over the normal one. `on` is 1 while its page is on screen, so it fades with the finger. */
function TabItem({ tab, selected, on, unread, onPress }: ItemProps) {
  const theme = useTheme();
  const off = on.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityLabel={`${tab} tab`} accessibilityState={{ selected }} style={styles.tab}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.selected, { backgroundColor: theme.selected, opacity: on }]} />
      <View>
        {tab === 'Profile' ? <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={25} /> : (
          <>
            <Animated.View style={{ opacity: off }}><TabIcon tab={tab} filled={false} color={theme.text} /></Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: on }]}><TabIcon tab={tab} filled color={theme.accent} /></Animated.View>
          </>
        )}
        {unread > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.accent, borderColor: theme.raised }]}>
            <Text allowFontScaling={false} style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </View>
      <View>
        <Animated.Text allowFontScaling={false} style={[styles.label, { color: theme.text, opacity: off }]}>{tab}</Animated.Text>
        <Animated.Text aria-hidden importantForAccessibility="no" allowFontScaling={false} style={[styles.label, styles.labelOn, { color: theme.accent, opacity: on }]}>{tab}</Animated.Text>
      </View>
    </Pressable>
  );
}

/** The floating glass menu. */
export function FloatingTabBar({ active, shown, onChange }: { active: Tab; shown: (tab: Tab) => Shown; onChange: (tab: Tab) => void }) {
  const { chats } = useApp();
  const insets = useSafeAreaInsets();
  const unread = chats.filter((c) => c.unread > 0).length;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: insets.bottom + 12 }]}>
      <Glass style={styles.bar}>
        {tabs.map((tab) => (
          <TabItem key={tab} tab={tab} selected={tab === active} on={shown(tab)} unread={tab === 'Chats' ? unread : 0} onPress={() => onChange(tab)} />
        ))}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: { flexDirection: 'row', width: 344, maxWidth: '94%', height: 60, borderRadius: 30, padding: 3, boxShadow: '0 2px 14px rgba(0,0,0,0.14)' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  selected: { borderRadius: 27 },
  mirrored: { transform: [{ scaleX: -1 }] },
  label: { fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  labelOn: { ...StyleSheet.absoluteFill },
  badge: { position: 'absolute', left: 14, top: -6, minWidth: 20, height: 18, borderRadius: 9, borderWidth: 1.5, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '700' },
});
