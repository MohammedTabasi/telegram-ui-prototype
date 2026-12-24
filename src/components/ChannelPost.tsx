import React from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useApp } from '../state/AppContext';
import type { Message } from '../data/types';
import { formatTime, formatViews } from '../utils/format';
import { Icon } from './Icon';

type Props = { post: Message; channelName: string; highlighted?: boolean };

/** A broadcast post: wide bubble, optional image, reactions, views and time. */
export function ChannelPost({ post, channelName, highlighted }: Props) {
  const { theme, textSize, dispatch } = useApp();
  const window = useWindowDimensions();
  const width = Math.min(window.width * 0.88, 420);
  return (
    <View style={[styles.row, highlighted && { backgroundColor: `${theme.accent}38` }]}>
      <View style={[styles.post, { width, backgroundColor: theme.bubbleIn }]}>
        <Text style={[styles.channel, { color: theme.accent }]}>{channelName}</Text>
        {post.image && <Image source={post.image} style={{ width, height: width * 0.8 }} accessibilityLabel="Post image" />}
        <Text style={[styles.text, { color: theme.text, fontSize: textSize, lineHeight: textSize * 1.35 }]}>{post.text}</Text>
        <View style={styles.footer}>
          <View style={styles.reactions}>
            {post.reactions?.map((r) => (
              <Pressable
                key={r.emoji} onPress={() => dispatch({ type: 'toggleReaction', messageId: post.id, emoji: r.emoji })} hitSlop={4}
                accessibilityRole="button" accessibilityLabel={`React ${r.emoji}`} accessibilityState={{ selected: r.mine }}
                style={[styles.reaction, { backgroundColor: r.mine ? theme.accent : `${theme.accent}22` }]}
              >
                <Text style={styles.emoji}>{r.emoji}</Text>
                {r.count > 0 && <Text style={[styles.count, { color: r.mine ? '#FFFFFF' : theme.accent }]}>{r.count}</Text>}
              </Pressable>
            ))}
          </View>
          <View style={styles.meta}>
            <Icon name="eye" size={15} color={theme.bubbleInMeta} />
            <Text style={[styles.metaText, { color: theme.bubbleInMeta }]}>{formatViews(post.views ?? 0)}  {formatTime(post.time)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 8, paddingVertical: 4 },
  post: { borderRadius: 14, borderBottomLeftRadius: 4, overflow: 'hidden', boxShadow: '0 1px 1px rgba(0,0,0,0.12)' },
  channel: { fontSize: 15, fontWeight: '600', paddingHorizontal: 12, paddingTop: 8, paddingBottom: 5 },
  text: { paddingHorizontal: 12, paddingTop: 4 },
  footer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 10, paddingTop: 9, paddingBottom: 8, gap: 8 },
  reactions: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  reaction: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 30, borderRadius: 15, paddingHorizontal: 9 },
  emoji: { fontSize: 15 },
  count: { fontSize: 14, fontWeight: '600' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12.5 },
});
