import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../state/AppContext';
import { formatTime } from '../utils/format';
import { Icon } from './Icon';

type Props = {
  text: string;
  time: number;
  /** true = sent by me: right side, tinted bubble, with check marks. */
  outgoing: boolean;
  read?: boolean;
  image?: ImageSourcePropType;
  /** Group chats show the sender above the first bubble of a run. */
  senderName?: string;
  senderColor?: string;
  /** Position inside a run of messages from the same sender. */
  firstInRun?: boolean;
  lastInRun?: boolean;
  onPressImage?: () => void;
};

/**
 * One chat message. Used by the private chat, the group chat and the preview in
 * Chat Appearance, so a theme or text-size change reaches all of them at once.
 */
export function MessageBubble({
  text, time, outgoing, read, image, senderName, senderColor, firstInRun = true, lastInRun = true, onPressImage,
}: Props) {
  const { theme, textSize } = useApp();
  const { width } = useWindowDimensions();
  const background = outgoing ? theme.bubbleOut : theme.bubbleIn;
  const metaColor = outgoing ? theme.bubbleOutMeta : theme.bubbleInMeta;
  const imageWidth = Math.min(width * 0.68, 300);

  // The time sits in the bottom corner on top of the text box. These invisible
  // non-breaking spaces reserve room for it at the end of the last line. The
  // zero-width space (\u200B) lets the reserved room, and not the last word, move
  // to a new line when the last line is already full.
  const spacer = '\u200B' + '\u00A0'.repeat(Math.ceil(((outgoing ? 76 : 56) / textSize) * 4));

  // Corners that touch a neighbor in the same run are tighter.
  const near = outgoing ? 'Right' : 'Left';
  const corners = {
    [`borderTop${near}Radius`]: firstInRun ? RADIUS : 6,
    [`borderBottom${near}Radius`]: lastInRun ? 0 : 6,
  };

  return (
    <View style={[styles.bubble, { backgroundColor: background, maxWidth: width * 0.8 }, corners]}>
      {!!senderName && (
        <Text numberOfLines={1} style={[styles.sender, { color: senderColor, fontSize: textSize - 1.5 }]}>{senderName}</Text>
      )}
      {image && (
        <Pressable onPress={onPressImage} disabled={!onPressImage} accessibilityRole="imagebutton" accessibilityLabel="Open photo">
          <Image source={image} style={[styles.image, { width: imageWidth, height: imageWidth }]} />
        </Pressable>
      )}
      <View style={[styles.textBox, image !== undefined && { width: imageWidth }]}>
        <Text style={{ color: theme.text, fontSize: textSize, lineHeight: textSize * 1.32 }}>
          {text}
          <Text>{spacer}</Text>
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.time, { color: metaColor }]}>{formatTime(time)}</Text>
          {outgoing && (
            <View accessible accessibilityLabel={read ? 'Read' : 'Sent'}>
              <Icon name={read ? 'check-all' : 'check'} size={16} color={metaColor} />
            </View>
          )}
        </View>
      </View>
      {lastInRun && (
        <Svg width={8} height={16} style={[styles.tail, outgoing ? { right: -7 } : { left: -7, transform: [{ scaleX: -1 }] }]}>
          <Path d="M0 0 C1 8 4 13 8 16 L0 16 Z" fill={background} />
        </Svg>
      )}
    </View>
  );
}

const RADIUS = 18;

const styles = StyleSheet.create({
  bubble: { borderRadius: RADIUS, padding: 3, boxShadow: '0 1px 1px rgba(0,0,0,0.12)' },
  sender: { fontWeight: '600', paddingHorizontal: 8, paddingTop: 4 },
  image: { borderRadius: 15 },
  textBox: { paddingHorizontal: 8, paddingTop: 3, paddingBottom: 4 },
  meta: { position: 'absolute', right: 6, bottom: 3, flexDirection: 'row', alignItems: 'center', gap: 2 },
  time: { fontSize: 11.5 },
  tail: { position: 'absolute', bottom: 0 },
});
