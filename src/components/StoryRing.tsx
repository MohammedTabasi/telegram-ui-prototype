import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { chatIdentity, findChat, useApp } from '../state/AppContext';
import { stories } from '../data/folders';
import { Avatar } from './Avatar';

export const RING_SIZE = 59;
export const RING_AVATAR = 50;

const CENTER = RING_SIZE / 2;
const RADIUS = 28;
/** Angle between two arcs. The round ends take a part of it. */
const GAP = 13;

const point = (degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return `${CENTER + RADIUS * Math.cos(angle)} ${CENTER + RADIUS * Math.sin(angle)}`;
};

/** Avatar with one arc per part of the story, clockwise from the top: green while it is new, gray after it was seen. */
export function StoryRing({ story }: { story: (typeof stories)[number] }) {
  const { theme, chats, seenParts } = useApp();
  const { name, photo } = chatIdentity(findChat(chats, story.chatId));
  const step = 360 / story.parts.length;
  return (
    <View style={styles.ring}>
      <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="storyRing" gradientUnits="userSpaceOnUse" x1={8} y1={4} x2={50} y2={56}>
            <Stop offset="0" stopColor="#50E665" />
            <Stop offset="1" stopColor="#46C7E0" />
          </LinearGradient>
        </Defs>
        {story.parts.map((part, i) => {
          const seen = seenParts.includes(part.id);
          const line = { stroke: seen ? theme.storySeen : 'url(#storyRing)', strokeWidth: seen ? 1.5 : 2.5, fill: 'none' };
          if (story.parts.length === 1) return <Circle key={part.id} cx={CENTER} cy={CENTER} r={RADIUS} {...line} />;
          const from = step * i + GAP / 2;
          const to = step * (i + 1) - GAP / 2;
          return <Path key={part.id} d={`M${point(from)}A${RADIUS} ${RADIUS} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}`} strokeLinecap="round" {...line} />;
        })}
      </Svg>
      <Avatar id={story.chatId} name={name} photo={photo} size={RING_AVATAR} />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center' },
});
