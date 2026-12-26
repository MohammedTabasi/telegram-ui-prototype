import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderButton, HeaderMenu } from '../components/AppHeader';
import { ChatRow } from '../components/ChatRow';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { Glass, GlassScene } from '../components/Glass';
import { Icon } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { Fab } from '../components/rows';
import { Opening, SMALL_RING, StoriesRow } from '../components/Stories';
import { folders } from '../data/folders';
import type { Chat, Message } from '../data/types';
import { useApp } from '../state/AppContext';
import { useSwitchTheme } from '../theme/ThemeTransition';

/**
 * The header folds in two steps while the list scrolls:
 *   0 ............ STORIES ............ STORIES + SEARCH
 *   stories open   normal (start)       search is an icon in the top bar
 * Every moving piece reads the same scrollY, so the header follows the finger.
 */
const BAR = 58;
const STORIES = 90;
const SEARCH = 54;
const FOLDERS = 50;
const BIRTHDAY = 62;

type Row = { chat: Chat; message: Message };

export function ChatListScreen({ onOpenContacts }: { onOpenContacts: () => void }) {
  const { theme, chats, messages } = useApp();
  const navigation = useNavigation();
  const switchTheme = useSwitchTheme();
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [folder, setFolder] = useState(0);
  const [birthday, setBirthday] = useState(true);
  const [folded, setFolded] = useState(false);
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [buttonsShown, setButtonsShown] = useState(true);
  const list = useRef<FlatList<Row>>(null);
  const dragged = useRef(false);
  const scrollY = useRef(new Animated.Value(STORIES)).current;
  const buttons = useRef(new Animated.Value(1)).current;
  /** Where the current scroll direction began. */
  const turn = useRef(STORIES);

  // Start with the stories hidden. This is repeated on focus, because a list that is
  // created behind another screen (after New Group) can ignore its first position.
  const hideStories = useCallback(() => {
    if (!dragged.current) list.current?.scrollToOffset({ offset: STORIES, animated: false });
  }, []);
  useFocusEffect(useCallback(() => {
    const timer = setTimeout(hideStories, 30);
    return () => clearTimeout(timer);
  }, [hideStories]));

  // Pair every chat with its newest message: pinned chats first, then by time.
  const rows = useMemo(() => {
    const latest = new Map<string, Message>();
    for (const m of messages) {
      const known = latest.get(m.chatId);
      if (!known || m.time >= known.time) latest.set(m.chatId, m);
    }
    return chats
      .filter((chat) => latest.has(chat.id) && folders[folder].match(chat))
      .map((chat) => ({ chat, message: latest.get(chat.id)! }))
      .sort((a, b) => Number(b.chat.pinned) - Number(a.chat.pinned) || b.message.time - a.message.time);
  }, [chats, messages, folder]);

  const top = insets.top + BAR;
  const limit = STORIES + SEARCH;
  const headerHeight = top + limit + FOLDERS + (birthday ? BIRTHDAY : 0);
  const between = (inputRange: number[], outputRange: number[]) => scrollY.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  // Pulling down opens the stories, so the scroll position runs the other way.
  const opening: Opening = (points) => {
    const reversed = [...points].reverse();
    return between(reversed.map(([progress]) => STORIES * (1 - progress)), reversed.map(([, value]) => value));
  };

  // The buttons leave while the list moves down and return when it moves back up.
  const showButtons = (shown: boolean) => {
    setButtonsShown(shown);
    Animated.timing(buttons, { toValue: shown ? 1 : 0, duration: 200, useNativeDriver: true }).start();
  };
  const onScroll = (y: number) => {
    setFolded(y > limit - 16);
    setStoriesOpen(y < STORIES * 0.4);
    turn.current = buttonsShown ? Math.min(turn.current, y) : Math.max(turn.current, y);
    const leave = buttonsShown && y > limit && y - turn.current > 14;
    const comeBack = !buttonsShown && (y <= limit || turn.current - y > 14);
    if (!leave && !comeBack) return;
    turn.current = y;
    showButtons(comeBack);
  };

  const openSearch = () => navigation.navigate('GlobalSearch');

  const content = (
    <Animated.FlatList
      ref={list} data={rows} keyExtractor={(row) => row.chat.id} renderItem={({ item }) => <ChatRow chat={item.chat} message={item.message} />}
      // Long enough to fold the header even when a folder holds one chat.
      contentContainerStyle={{ paddingTop: headerHeight + 4, paddingBottom: insets.bottom + TAB_BAR_SPACE + 20, minHeight: window.height + limit }}
      contentOffset={{ x: 0, y: STORIES }} showsVerticalScrollIndicator={false}
      onLayout={hideStories} onScrollBeginDrag={() => { dragged.current = true; }}
      snapToOffsets={[0, STORIES, limit]} snapToEnd={false} decelerationRate="normal" scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
        listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => onScroll(e.nativeEvent.contentOffset.y),
      })}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <GlassScene color={theme.background} content={content}>
        {/* Moving part of the header: search, folders, birthday tip. */}
        <Animated.View pointerEvents="box-none" style={[styles.header, { height: headerHeight, paddingTop: top + STORIES, transform: [{ translateY: between([0, limit], [0, -limit]) }] }]}>
          {/* Solid behind the title, then the rows fade in down to the lower edge of the folders. */}
          <View pointerEvents="none" style={[styles.back, { height: top + limit, backgroundColor: theme.background }]} />
          <LinearGradient
            pointerEvents="none" colors={[theme.background, `${theme.background}00`]}
            style={[styles.back, { top: top + limit, height: FOLDERS - 8 }]}
          />
          <Animated.View style={{ height: SEARCH, opacity: between([STORIES, limit - 12], [1, 0]) }}>
            <Pressable onPress={openSearch} accessibilityRole="search" accessibilityLabel="Search Chats" style={[styles.search, { backgroundColor: theme.field }]}>
              <Icon name="magnify" size={23} color={theme.muted} />
              <Text style={[styles.searchText, { color: theme.muted }]}>Search Chats</Text>
            </Pressable>
          </Animated.View>
          <View style={{ height: FOLDERS }}>
            <Glass style={styles.folders}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.folderRow}>
                {folders.map((f, i) => {
                  const active = i === folder;
                  const unread = chats.filter((c) => f.match(c) && c.unread > 0).length;
                  return (
                    <Pressable
                      key={f.name} onPress={() => setFolder(i)} accessibilityRole="tab" accessibilityLabel={`${f.name} folder`} accessibilityState={{ selected: active }}
                      style={[styles.folder, active && { backgroundColor: theme.selected }]}
                    >
                      <Text style={[styles.folderText, { color: active ? theme.accent : theme.muted }]}>{f.name}</Text>
                      {unread > 0 && (
                        <View style={[styles.count, { backgroundColor: active ? theme.accent : theme.badgeMuted }]}>
                          <Text allowFontScaling={false} style={styles.countText}>{unread}</Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </Glass>
          </View>
          {birthday && (
            <Glass style={styles.birthday}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.birthdayTitle, { color: theme.text }]}>Add your birthday! 🎂</Text>
                <Text style={{ color: theme.muted, fontSize: 13.5 }}>Let your contacts know when to celebrate.</Text>
              </View>
              <HeaderButton icon="close" label="Hide birthday tip" color={theme.muted} onPress={() => setBirthday(false)} />
            </Glass>
          )}
        </Animated.View>

        {/* Fixed title bar. The search field slides under it. */}
        <View style={[styles.back, { height: top, backgroundColor: theme.background }]} />
        {/* One title moves down with the avatar and fades out, a second one grows at the top left. */}
        <Animated.Text
          aria-hidden={storiesOpen} importantForAccessibility={storiesOpen ? 'no' : 'auto'}
          style={[styles.title, {
            top: insets.top, left: 13 + SMALL_RING + 10, color: theme.brand, opacity: opening([[0, 1], [0.3, 0.7], [0.5, 0.45], [0.68, 0]]),
            transform: [{ translateX: opening([[0, 0], [0.5, 20], [0.7, 62]]) }, { translateY: opening([[0, 0], [0.7, 42]]) }],
          }]}
        >
          Telegram
        </Animated.Text>
        <Animated.Text
          aria-hidden={!storiesOpen} importantForAccessibility={storiesOpen ? 'auto' : 'no'}
          style={[styles.title, {
            top: insets.top, left: 18, color: theme.brand, opacity: opening([[0.42, 0], [0.7, 1]]),
            transform: [{ translateY: opening([[0.42, -13], [1, 0]]) }, { scale: opening([[0.42, 0.5], [1, 1]]) }],
          }]}
        >
          Telegram
        </Animated.Text>
        <StoriesRow
          opening={opening} open={storiesOpen} top={top} bar={BAR}
          onOpen={() => list.current?.scrollToOffset({ offset: 0, animated: true })}
        />
        <View style={[styles.tools, { top: insets.top }]} pointerEvents="box-none">
          <Animated.View
            pointerEvents={folded ? 'auto' : 'none'}
            style={{ opacity: between([limit - 30, limit], [0, 1]), transform: [{ scale: between([limit - 30, limit], [0.5, 1]) }] }}
          >
            <HeaderButton icon="magnify" label="Search" onPress={openSearch} />
          </Animated.View>
          <HeaderMenu
            items={[
              {
                icon: theme.dark ? 'white-balance-sunny' : 'weather-night', label: theme.dark ? 'Day Mode' : 'Night Mode',
                // Runs after the menu has closed. The circle starts at the three-dot button.
                onPress: () => switchTheme(theme.dark ? 'light' : 'dark', { x: window.width - 29, y: insets.top + BAR / 2 }),
              },
              { icon: 'account-outline', label: 'Contacts', onPress: onOpenContacts, separated: true },
              { icon: 'account-multiple-outline', label: 'New Group', onPress: () => navigation.navigate('SelectMembers'), separated: true },
              { icon: 'bullhorn-outline', label: 'New Channel', onPress: () => navigation.navigate('NewChannel') },
            ]}
          />
        </View>

        <Animated.View
          pointerEvents={buttonsShown ? 'box-none' : 'none'} importantForAccessibility={buttonsShown ? 'auto' : 'no-hide-descendants'} aria-hidden={!buttonsShown}
          style={[styles.buttons, {
            bottom: insets.bottom + TAB_BAR_SPACE - 4, opacity: buttons,
            transform: [{ translateY: buttons.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }],
          }]}
        >
          <Pressable onPress={notice} accessibilityRole="button" accessibilityLabel="Add a story" hitSlop={5} style={styles.camera}>
            <Glass deep style={styles.cameraGlass} />
            <Icon name="camera-outline" size={21} color={theme.text} />
          </Pressable>
          <Fab icon="chat-plus" label="New message" onPress={() => navigation.navigate('NewMessage')} />
        </Animated.View>
      </GlassScene>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
  back: { position: 'absolute', top: 0, left: 0, right: 0 },
  title: { position: 'absolute', height: BAR, lineHeight: BAR, fontSize: 22, fontWeight: '700', transformOrigin: 'left' },
  tools: { position: 'absolute', right: 6, height: BAR, flexDirection: 'row', alignItems: 'center' },
  search: { height: 42, marginHorizontal: 12, borderRadius: 21, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 16 },
  searchText: { fontSize: 16 },
  folders: { height: 42, marginHorizontal: 12, borderRadius: 21, overflow: 'hidden' },
  folderRow: { padding: 4, gap: 2 },
  folder: { height: 32, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13 },
  folderText: { fontSize: 15, fontWeight: '600' },
  count: { minWidth: 20, height: 19, borderRadius: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  countText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },
  birthday: { height: 54, marginHorizontal: 12, borderRadius: 25, flexDirection: 'row', alignItems: 'center', paddingLeft: 18 },
  birthdayTitle: { fontSize: 15, fontWeight: '600', marginBottom: 1 },
  buttons: { position: 'absolute', right: 20, alignItems: 'center', gap: 10 },
  camera: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  cameraGlass: { ...StyleSheet.absoluteFill, borderRadius: 19 },
});
