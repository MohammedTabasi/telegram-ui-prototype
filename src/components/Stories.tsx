import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { stories } from '../data/folders';
import { currentUser, ME } from '../data/sampleData';
import { getContact, useTheme } from '../state/AppContext';
import { Avatar } from './Avatar';
import { HeaderButton } from './AppHeader';
import { Icon } from './Icon';
import { useNotice } from './Notice';

const RING = ['#5BE36B', '#3FC9D6'] as const;

/** Green ring around the avatar of someone with a new story. */
function StoryRing({ contactId, size, gapColor }: { contactId: string; size: number; gapColor: string }) {
  const contact = getContact(contactId);
  return (
    <LinearGradient colors={RING} style={[styles.center, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[styles.center, { backgroundColor: gapColor, width: size - 4, height: size - 4, borderRadius: size / 2 }]}>
        <Avatar id={contact.id} name={contact.name} photo={contact.photo} size={size - 9} />
      </View>
    </LinearGradient>
  );
}

/** Maps the opening of the header (0 = folded, 1 = stories open) to a style value. */
export type Opening = (points: [progress: number, value: number][]) => Animated.AnimatedInterpolation<number>;

const ITEM = 70;
const STEP = ITEM + 4;
const LEFT = 8;
const RING_SIZE = 59;
/** Size and place of the small avatar next to the title. */
export const SMALL_RING = 36;
const SMALL_LEFT = 13;

type StoriesProps = {
  opening: Opening;
  /** True while the row is open far enough to be used. */
  open: boolean;
  onOpen: () => void;
  /** Bottom edge and height of the title bar. */
  top: number;
  bar: number;
};

/**
 * The stories above the chat list. The first story is one avatar that travels:
 * it sits small next to the title and moves into its place in the row.
 */
export function StoriesRow({ opening, open, onOpen, top, bar }: StoriesProps) {
  const theme = useTheme();
  const notice = useNotice();
  const [viewer, setViewer] = useState<number | null>(null);
  const small = SMALL_RING / RING_SIZE;
  const toSmallX = SMALL_LEFT + SMALL_RING / 2 - (LEFT + STEP + ITEM / 2);
  const toSmallY = -(bar + RING_SIZE) / 2;
  const label = [styles.name, { color: theme.text, opacity: opening([[0.72, 0], [1, 1]]) }];
  const place = (index: number) => ({ top, left: LEFT + STEP * index });
  /** The other stories come out from behind the travelling avatar. */
  const appear = (from: number) => ({
    opacity: opening([[0.5, 0], [0.7, 1]]),
    transform: [
      { translateX: opening([[0.45, from], [0.85, 0]]) },
      { translateY: opening([[0.45, -36], [1, 0]]) },
      { scale: opening([[0.45, 0.7], [1, 1]]) },
    ],
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.item, place(0), appear(16)]} pointerEvents={open ? 'auto' : 'none'}>
        <Pressable onPress={notice} style={[styles.center, styles.mine]} accessibilityRole="button" accessibilityLabel="Add to My Story">
          <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={50} />
          <Animated.View style={[styles.plus, { backgroundColor: theme.accent, borderColor: theme.background, transform: [{ scale: opening([[0.65, 0], [1, 1]]) }] }]}>
            <Icon name="plus" size={14} color="#FFFFFF" />
          </Animated.View>
        </Pressable>
        <Animated.Text numberOfLines={1} style={label}>My Story</Animated.Text>
      </Animated.View>

      {stories.map((story, index) => {
        const name = getContact(story.contactId).name;
        const travels = index === 0;
        const motion = travels
          ? {
              transform: [
                { translateX: opening([[0, toSmallX], [0.36, toSmallX * 0.96], [0.5, toSmallX * 0.88], [0.65, toSmallX * 0.42], [0.8, toSmallX * 0.1], [1, 0]]) },
                { translateY: opening([[0, toSmallY], [0.36, toSmallY * 0.82], [0.5, toSmallY * 0.7], [0.65, toSmallY * 0.35], [1, 0]]) },
              ],
            }
          : appear(toSmallX * 0.88 - STEP * index);
        return (
          // The travelling avatar stays above its neighbors.
          <Animated.View
            key={story.contactId} style={[styles.item, place(index + 1), motion, travels && styles.above]}
            pointerEvents={travels ? 'box-none' : open ? 'auto' : 'none'}
          >
            <Animated.View style={travels && { transform: [{ scale: opening([[0, small], [0.5, small * 1.08], [0.65, 0.8], [1, 1]]) }] }}>
              <Pressable
                onPress={open ? () => setViewer(index) : onOpen} accessibilityRole="button"
                accessibilityLabel={open ? `Story of ${name}` : 'Show stories'}
              >
                <StoryRing contactId={story.contactId} size={RING_SIZE} gapColor={theme.background} />
              </Pressable>
            </Animated.View>
            <Animated.Text numberOfLines={1} style={label}>{name.split(' ')[0]}</Animated.Text>
          </Animated.View>
        );
      })}
      {viewer !== null && <StoryViewer key={viewer} index={viewer} onChange={setViewer} />}
    </View>
  );
}

/** Full-screen story with a progress bar. Tap the right side for the next one. */
function StoryViewer({ index, onChange }: { index: number; onChange: (index: number | null) => void }) {
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;
  const story = stories[index];
  const contact = getContact(story.contactId);
  const next = () => onChange(index + 1 < stories.length ? index + 1 : null);

  useEffect(() => {
    const run = Animated.timing(progress, { toValue: 1, duration: 4500, easing: Easing.linear, useNativeDriver: false });
    run.start(({ finished }) => { if (finished) next(); });
    return () => run.stop();
    // The viewer is remounted for every story, so this runs once per story.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal visible animationType="fade" onRequestClose={() => onChange(null)} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.viewer}>
        <Image source={story.photo} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <View style={styles.zones}>
          <Pressable style={styles.zone} onPress={() => onChange(Math.max(0, index - 1))} accessibilityLabel="Previous story" />
          <Pressable style={styles.zone} onPress={next} accessibilityLabel="Next story" />
        </View>
        <LinearGradient colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0)']} style={[styles.viewerTop, { paddingTop: insets.top + 8 }]}>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
          </View>
          <View style={styles.viewerBar}>
            <Avatar id={contact.id} name={contact.name} photo={contact.photo} size={36} />
            <Text style={styles.viewerName}>{contact.name}</Text>
            <HeaderButton icon="close" label="Close story" color="#FFFFFF" onPress={() => onChange(null)} />
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  item: { position: 'absolute', width: ITEM, alignItems: 'center', gap: 5 },
  above: { zIndex: 1 },
  mine: { width: RING_SIZE, height: RING_SIZE },
  plus: { position: 'absolute', right: 0, bottom: 2, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 12, fontWeight: '500' },
  viewer: { flex: 1, backgroundColor: '#000000' },
  zones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  zone: { flex: 1 },
  viewerTop: { paddingHorizontal: 10, paddingBottom: 30 },
  track: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  fill: { height: 3, backgroundColor: '#FFFFFF' },
  viewerBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  viewerName: { flex: 1, color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
