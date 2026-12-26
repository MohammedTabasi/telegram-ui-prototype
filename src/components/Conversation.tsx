import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HEADER_HEIGHT } from './AppHeader';
import { getContact, getShared, useApp, useMessages } from '../state/AppContext';
import { ME, SERVICE } from '../data/sampleData';
import type { Message } from '../data/types';
import { peerColor } from '../theme/theme';
import { formatDay, isSameDay } from '../utils/format';
import { Avatar } from './Avatar';
import { ChatWallpaper } from './ChatWallpaper';
import { Composer } from './Composer';
import { GlassScene } from './Glass';
import { MessageBubble } from './MessageBubble';

export function ServicePill({ children }: { children: string }) {
  const { theme } = useApp();
  return (
    <View style={[styles.pill, { backgroundColor: theme.servicePill }]}>
      <Text style={styles.pillText}>{children}</Text>
    </View>
  );
}

type SceneProps = {
  header: React.ReactNode;
  /** Message field or mute button. */
  footer: React.ReactNode;
  /** The message list. It gets the space to leave free under the header and the footer. */
  children: (space: { paddingTop: number; paddingBottom: number }) => React.ReactNode;
};

/** Messages scroll over the wallpaper, under a glass header and footer. Also used by the channel feed. */
export function ChatScene({ header, footer, children }: SceneProps) {
  const { theme } = useApp();
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(insets.bottom + 60);
  // The lists are inverted, so their top padding is the space at the bottom of the screen.
  const space = { paddingTop: footerHeight + 4, paddingBottom: insets.top + HEADER_HEIGHT + 6 };
  return (
    <GlassScene
      color={theme.wallpaper[1]}
      content={
        <>
          <ChatWallpaper />
          <KeyboardAvoidingView behavior="padding" style={styles.fill}>{children(space)}</KeyboardAvoidingView>
        </>
      }
    >
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.footer]}>
        <View pointerEvents="box-none" onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}>{footer}</View>
      </KeyboardAvoidingView>
      {header}
    </GlassScene>
  );
}

type Props = { chatId: string; header: React.ReactNode; isGroup?: boolean; highlightId?: string };

/** Message list + composer, shared by the private chat and the group chat. */
export function Conversation({ chatId, header, isGroup = false, highlightId }: Props) {
  const { theme, sendMessage, dispatch } = useApp();
  const navigation = useNavigation();
  const messages = useMessages(chatId);
  const list = useRef<FlatList<Message>>(null);
  // An inverted list starts at the bottom, so index 0 must be the newest message.
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);

  useEffect(() => { dispatch({ type: 'openChat', chatId }); }, [chatId, dispatch]);

  // Opened from a search result: bring that message into view.
  useEffect(() => {
    const index = newestFirst.findIndex((m) => m.id === highlightId);
    if (index < 1) return;
    const timer = setTimeout(() => list.current?.scrollToIndex({ index, viewPosition: 0.5, animated: true }), 350);
    return () => clearTimeout(timer);
    // Only when the target changes, not after every new message.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightId]);

  const openImage = (message: Message) => {
    const index = getShared(chatId).media.findIndex((m) => m.source === message.image);
    if (index >= 0) navigation.navigate('MediaViewer', { chatId, index });
  };

  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const older = newestFirst[index + 1];
    const newer = newestFirst[index - 1];
    const newDay = !older || !isSameDay(older.time, item.time);
    const separator = newDay && <ServicePill>{formatDay(item.time)}</ServicePill>;

    // Each item needs one root View: an inverted list reverses the direct children
    // of a cell, so a fragment would put the date under its message.
    if (item.senderId === SERVICE) return <View>{separator}<ServicePill>{item.text}</ServicePill></View>;

    const outgoing = item.senderId === ME;
    const firstInRun = newDay || older?.senderId !== item.senderId;
    const lastInRun = !newer || newer.senderId !== item.senderId || !isSameDay(newer.time, item.time);
    const sender = isGroup && !outgoing ? getContact(item.senderId) : undefined;

    return (
      <View>
        {separator}
        <View
          style={[
            styles.row, { justifyContent: outgoing ? 'flex-end' : 'flex-start', marginTop: firstInRun ? 8 : 2 },
            item.id === highlightId && { backgroundColor: `${theme.accent}38` },
          ]}
        >
          {isGroup && !outgoing && (
            <View style={styles.avatar}>
              {lastInRun && sender && <Avatar id={sender.id} name={sender.name} photo={sender.photo} size={38} />}
            </View>
          )}
          <MessageBubble
            text={item.text} time={item.time} outgoing={outgoing} read={item.read} image={item.image}
            senderName={firstInRun ? sender?.name : undefined} senderColor={sender && peerColor(sender.id).name}
            firstInRun={firstInRun} lastInRun={lastInRun} onPressImage={() => openImage(item)}
          />
        </View>
      </View>
    );
  };

  return (
    <ChatScene header={header} footer={<Composer key={chatId} onSend={(text) => sendMessage(chatId, text)} />}>
      {(space) => (messages.length === 0 ? (
        <View style={styles.empty}>
          <View style={[styles.emptyCard, { backgroundColor: theme.servicePill }]}>
            <Text style={styles.emptyTitle}>No messages here yet…</Text>
            <Text style={styles.emptyText}>Send a message to start the conversation.</Text>
          </View>
        </View>
      ) : (
        <FlatList
          ref={list} data={newestFirst} inverted keyExtractor={(m) => m.id} renderItem={renderItem}
          contentContainerStyle={space} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
          onScrollToIndexFailed={({ averageItemLength, index }) =>
            list.current?.scrollToOffset({ offset: averageItemLength * index, animated: true })}
        />
      ))}
    </ChatScene>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  footer: { justifyContent: 'flex-end' },
  row: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 1 },
  avatar: { width: 38, marginLeft: -5, marginRight: 11 },
  pill: { alignSelf: 'center', borderRadius: 14, paddingHorizontal: 11, paddingVertical: 4, marginTop: 10, marginBottom: 4, maxWidth: '85%' },
  pillText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '600', textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { borderRadius: 16, padding: 18, maxWidth: 260, gap: 6 },
  emptyTitle: { color: '#FFFFFF', fontWeight: '600', fontSize: 16, textAlign: 'center' },
  emptyText: { color: '#FFFFFF', fontSize: 14.5, textAlign: 'center' },
});
