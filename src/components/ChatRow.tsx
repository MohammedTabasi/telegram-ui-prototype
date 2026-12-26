import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { chatIdentity, getContact, senderName, useTheme } from '../state/AppContext';
import { ME, SERVICE } from '../data/sampleData';
import type { Chat, Message } from '../data/types';
import { chatRoute } from '../navigation/types';
import { formatListDate, plural } from '../utils/format';
import { Avatar } from './Avatar';
import { Icon } from './Icon';

type Props = {
  chat: Chat;
  message?: Message;
  /** Search results show the matching message and jump to it. */
  searchResult?: boolean;
};

/** Shown when a search matches the name of a chat and not a message. */
function chatStatus(chat: Chat) {
  if (chat.type === 'private') return getContact(chat.contactId).status;
  if (chat.type === 'group') return plural(chat.memberIds.length + 1, 'member');
  return plural(chat.subscribers, 'subscriber');
}

/** One conversation in the chat list or in the search results. */
export const ChatRow = memo(function ChatRow({ chat, message, searchResult = false }: Props) {
  const theme = useTheme();
  const navigation = useNavigation();
  const { name, photo } = chatIdentity(chat);
  const online = chat.type === 'private' && getContact(chat.contactId).status === 'online';
  const mine = message?.senderId === ME;
  const service = message?.senderId === SERVICE;
  const verified = chat.type === 'channel' && !chat.owned;
  const pinned = chat.pinned && !searchResult;
  const highlight = chat.unread > 0 && !chat.muted;
  const prefix = chat.type === 'group' && message && !service ? `${senderName(message.senderId).split(' ')[0]}: ` : '';

  const open = () =>
    navigation.navigate(chatRoute[chat.type], { chatId: chat.id, messageId: searchResult ? message?.id : undefined });

  return (
    <Pressable
      onPress={open} accessibilityRole="button" accessibilityLabel={`Open chat ${name}`} android_ripple={{ color: theme.pressed }} style={styles.row}
    >
      <View>
        <Avatar id={chat.id} name={name} photo={photo} size={55} />
        {online && <View style={[styles.online, { borderColor: theme.background }]} />}
      </View>
      <View style={styles.body}>
        <View style={styles.line}>
          <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>{name}</Text>
          {verified && <Icon name="check-decagram" size={17} color={theme.accent} />}
          {chat.muted && <View accessible accessibilityLabel="Muted"><Icon name="volume-off" size={16} color={theme.badgeMuted} /></View>}
          <View style={styles.flex} />
          {mine && chat.type !== 'channel' && <Icon name={message.read ? 'check-all' : 'check'} size={17} color={theme.accent} />}
          {message && (pinned ? (
            // Pinned chats carry the pin and the date together in a small pill.
            <View accessible accessibilityLabel="Pinned" style={[styles.pinned, { backgroundColor: highlight ? theme.selected : theme.field }]}>
              <Icon name="pin" size={14} color={highlight ? theme.accent : theme.muted} style={styles.pin} />
              <Text style={[styles.date, { color: highlight ? theme.accent : theme.muted }]}>{formatListDate(message.time)}</Text>
            </View>
          ) : <Text style={[styles.date, { color: theme.muted }]}>{formatListDate(message.time)}</Text>)}
        </View>
        <View style={styles.line}>
          {message?.image && <Image source={message.image} style={styles.thumb} />}
          <Text numberOfLines={1} style={[styles.preview, { color: service ? theme.accent : theme.muted }]}>
            {!!prefix && <Text style={{ color: theme.text }}>{prefix}</Text>}
            {message?.text ?? chatStatus(chat)}
          </Text>
          {!searchResult && chat.unread > 0 && (
            <View accessible accessibilityLabel={`${chat.unread} unread`} style={[styles.badge, { backgroundColor: chat.muted ? theme.badgeMuted : theme.badge }]}>
              <Text allowFontScaling={false} style={styles.badgeText}>{chat.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 14, gap: 13, height: 74 },
  online: { position: 'absolute', right: 1, bottom: 1, width: 14, height: 14, borderRadius: 7, borderWidth: 2, backgroundColor: '#4DCD5E' },
  body: { flex: 1, gap: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 23 },
  name: { fontSize: 16.5, fontWeight: '600', flexShrink: 1 },
  date: { fontSize: 13, fontWeight: '500' },
  pinned: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 20, borderRadius: 10, paddingHorizontal: 7, marginRight: -4 },
  pin: { transform: [{ rotate: '45deg' }] },
  thumb: { width: 19, height: 19, borderRadius: 4 },
  preview: { flex: 1, fontSize: 15.5 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 7, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
});
