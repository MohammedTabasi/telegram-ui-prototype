import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader, HeaderButton } from '../components/AppHeader';
import { ChatRow } from '../components/ChatRow';
import { Icon } from '../components/Icon';
import { ListLabel } from '../components/rows';
import { contacts, SERVICE } from '../data/sampleData';
import type { Chat, Message } from '../data/types';
import { chatIdentity, useApp } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';

type Result = { key: string; chat: Chat; message?: Message };

export function GlobalSearchScreen(_: ScreenProps<'GlobalSearch'>) {
  const { theme, chats, messages } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();

  // Runs on every keystroke. The sample data is small, so no delay is needed.
  const sections = useMemo(() => {
    if (!text) return [];
    // Include contacts without a conversation, so every person can be found.
    const everyChat: Chat[] = [
      ...chats,
      ...contacts
        .filter((c) => !chats.some((chat) => chat.id === c.id))
        .map((c) => ({ id: c.id, type: 'private', contactId: c.id, pinned: false, muted: false, unread: 0 }) as const),
    ];
    const chatResults: Result[] = everyChat
      .filter((chat) => chatIdentity(chat).name.toLowerCase().includes(text))
      .map((chat) => ({ key: `chat-${chat.id}`, chat }));
    const messageResults: Result[] = messages
      .filter((m) => m.senderId !== SERVICE && m.text.toLowerCase().includes(text))
      .sort((a, b) => b.time - a.time)
      .map((message) => ({ key: message.id, message, chat: chats.find((c) => c.id === message.chatId)! }));
    return [{ title: 'Chats', data: chatResults }, { title: 'Messages', data: messageResults }].filter((s) => s.data.length > 0);
  }, [text, chats, messages]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AppHeader>
        <View style={[styles.field, { backgroundColor: theme.field }]}>
          <TextInput
          value={query} onChangeText={setQuery} autoFocus placeholder="Search" placeholderTextColor={theme.muted}
            accessibilityLabel="Search chats and messages" cursorColor={theme.accent} returnKeyType="search" style={[styles.input, { color: theme.text }]}
          />
          {!!query && <HeaderButton icon="close" label="Clear search" color={theme.muted} onPress={() => setQuery('')} />}
        </View>
      </AppHeader>
      <SectionList
        sections={sections} keyExtractor={(item) => item.key} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}
        renderSectionHeader={({ section }) => <ListLabel>{section.title}</ListLabel>}
        renderItem={({ item }) => <ChatRow chat={item.chat} message={item.message} searchResult />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name={text ? 'magnify-close' : 'magnify'} size={60} color={theme.badgeMuted} />
            <Text style={[styles.emptyText, { color: theme.muted }]}>
              {text ? `No results for “${query.trim()}”` : 'Search for people, groups, channels or messages'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, height: 42, borderRadius: 21, flexDirection: 'row', alignItems: 'center', marginRight: 6 },
  input: { flex: 1, height: '100%', fontSize: 16.5, paddingLeft: 18, outlineWidth: 0, outlineStyle: 'solid' },
  content: { flexGrow: 1 },
  empty: { alignItems: 'center', paddingTop: 110, paddingHorizontal: 50, gap: 14 },
  emptyText: { fontSize: 16, lineHeight: 23, textAlign: 'center' },
});
