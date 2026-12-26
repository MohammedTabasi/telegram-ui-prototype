import React from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { stories } from '../data/folders';
import { currentUser, ME } from '../data/sampleData';
import { chatIdentity, findChat, useApp } from '../state/AppContext';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { useNotice } from './Notice';
import { RING_SIZE, StoryRing } from './StoryRing';

/** Maps the opening of the header (0 = folded, 1 = stories open) to a style value. */
export type Opening = (points: [progress: number, value: number][]) => Animated.AnimatedInterpolation<number>;

const ITEM = 70;
const LEFT = 8;
/** Distance of two stories. On a narrow phone they move together, so all of them fit. */
const stepOf = (width: number) => Math.min(ITEM + 4, (width - LEFT - ITEM) / stories.length);
/** Center of a ring on the screen while the row is open. */
export const storyCenter = (index: number, width: number, top: number) => ({ x: LEFT + stepOf(width) * (index + 1) + ITEM / 2, y: top + RING_SIZE / 2 });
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
  const { theme, chats } = useApp();
  const navigation = useNavigation();
  const notice = useNotice();
  const step = stepOf(useSafeAreaFrame().width);
  const small = SMALL_RING / RING_SIZE;
  const toSmallX = SMALL_LEFT + SMALL_RING / 2 - (LEFT + step + ITEM / 2);
  const toSmallY = -(bar + RING_SIZE) / 2;
  const label = [styles.name, { color: theme.text, opacity: opening([[0.72, 0], [1, 1]]) }];
  const place = (index: number) => ({ top, left: LEFT + step * index });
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
        const name = chatIdentity(findChat(chats, story.chatId)).name;
        const travels = index === 0;
        const motion = travels
          ? {
              transform: [
                { translateX: opening([[0, toSmallX], [0.36, toSmallX * 0.96], [0.5, toSmallX * 0.88], [0.65, toSmallX * 0.42], [0.8, toSmallX * 0.1], [1, 0]]) },
                { translateY: opening([[0, toSmallY], [0.36, toSmallY * 0.82], [0.5, toSmallY * 0.7], [0.65, toSmallY * 0.35], [1, 0]]) },
              ],
            }
          : appear(toSmallX * 0.88 - step * index);
        return (
          // The travelling avatar stays above its neighbors.
          <Animated.View
            key={story.chatId} style={[styles.item, place(index + 1), motion, travels && styles.above]}
            pointerEvents={travels ? 'box-none' : open ? 'auto' : 'none'}
          >
            <Animated.View style={travels && { transform: [{ scale: opening([[0, small], [0.5, small * 1.08], [0.65, 0.8], [1, 1]]) }] }}>
              <Pressable
                onPress={open ? () => navigation.navigate('Story', { index, top }) : onOpen} accessibilityRole="button"
                accessibilityLabel={open ? `Story of ${name}` : 'Show stories'}
              >
                <StoryRing story={story} />
              </Pressable>
            </Animated.View>
            <Animated.Text numberOfLines={1} style={label}>{name.split(' ')[0]}</Animated.Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  item: { position: 'absolute', width: ITEM, alignItems: 'center', gap: 5 },
  above: { zIndex: 1 },
  mine: { width: RING_SIZE, height: RING_SIZE },
  plus: { position: 'absolute', right: 0, bottom: 2, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 12, fontWeight: '500' },
});
