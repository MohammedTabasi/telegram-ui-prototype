import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderButton, HeaderMenu } from '../components/AppHeader';
import { ChatRow } from '../components/ChatRow';
import { CameraIcon, NewMessageIcon } from '../components/DrawnIcons';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { FolderBar } from '../components/FolderBar';
import { Glass, GlassScene } from '../components/Glass';
import { Icon } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { Fab } from '../components/rows';
import { Opening, SMALL_RING, StoriesRow } from '../components/Stories';
import { folders } from '../data/folders';
import type { Chat, Message } from '../data/types';
import { useApp } from '../state/AppContext';
import { useSwitchTheme } from '../theme/ThemeTransition';
import { createSlider, useSwipe } from '../utils/slider';
import type { TabSwipe } from './MainScreen';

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

/** What is remembered for each folder: the scroll position, and the last one that is possible. */
type List = { scrollY: Animated.Value; y: number; end: number; view: FlatList<Row> | null };

type Props = { onOpenContacts: () => void; tabSwipe: TabSwipe };

export function ChatListScreen({ onOpenContacts, tabSwipe }: Props) {
  const { theme, chats, messages } = useApp();
  const navigation = useNavigation();
  const switchTheme = useSwitchTheme();
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const window = useSafeAreaFrame();
  const [slider] = useState(createSlider);
  const [lists] = useState(() => folders.map((): List => ({ scrollY: new Animated.Value(STORIES), y: STORIES, end: 0, view: null })));
  /**
   * `shift`: a folder that is scrolled down can appear while the header is open. The
   * header then folds after `shift` more pixels, so the list can stay where it was.
   */
  const [{ folder, shift }, setView] = useState({ folder: 0, shift: 0 });
  // The other lists are created when the first one is on screen.
  const [ready, setReady] = useState(false);
  const [birthday, setBirthday] = useState(true);
  const [folded, setFolded] = useState(false);
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [buttonsShown, setButtonsShown] = useState(true);
  const dragged = useRef(false);
  const buttons = useRef(new Animated.Value(1)).current;
  /** Where the current scroll direction began. */
  const turn = useRef(STORIES);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(timer);
  }, []);

  // Start with the stories hidden. This is repeated on focus, because a list that is
  // created behind another screen (after New Group) can ignore its first position.
  useFocusEffect(useCallback(() => {
    const timer = setTimeout(() => {
      if (!dragged.current) lists.forEach((list) => list.view?.scrollToOffset({ offset: STORIES, animated: false }));
    }, 30);
    return () => clearTimeout(timer);
  }, [lists]));

  // Pair every chat with its newest message: pinned chats first, then by time.
  const rows = useMemo(() => {
    const latest = new Map<string, Message>();
    for (const m of messages) {
      const known = latest.get(m.chatId);
      if (!known || m.time >= known.time) latest.set(m.chatId, m);
    }
    const all = chats
      .filter((chat) => latest.has(chat.id))
      .map((chat): Row => ({ chat, message: latest.get(chat.id)! }))
      .sort((a, b) => Number(b.chat.pinned) - Number(a.chat.pinned) || b.message.time - a.message.time);
    return folders.map((f) => all.filter((row) => f.match(row.chat)));
  }, [chats, messages]);

  const top = insets.top + BAR;
  const limit = STORIES + SEARCH;
  const headerHeight = top + limit + FOLDERS + (birthday ? BIRTHDAY : 0);
  /** Scroll position as the header sees it, from 0 to `limit`. */
  const headerAt = (y: number) => (y < STORIES + shift ? Math.min(y, STORIES) : Math.min(y - shift, limit));
  const { scrollY } = lists[folder];
  const headerY = scrollY.interpolate(shift > 0
    ? { inputRange: [0, STORIES, STORIES + shift, limit + shift], outputRange: [0, STORIES, STORIES, limit], extrapolate: 'clamp' }
    : { inputRange: [0, limit], outputRange: [0, limit], extrapolate: 'clamp' });
  const between = (inputRange: number[], outputRange: number[]) => headerY.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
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
  const onScroll = (index: number, y: number) => {
    // A new list can report 0 before it has moved to its first position.
    if (y === 0 && !dragged.current) return;
    lists[index].y = y;
    if (index !== folder) return;
    const header = headerAt(y);
    setFolded(header > limit - 16);
    setStoriesOpen(header < STORIES * 0.4);
    if (shift > 0 && (header === limit || y <= STORIES)) setView({ folder, shift: 0 });
    turn.current = buttonsShown ? Math.min(turn.current, y) : Math.max(turn.current, y);
    const leave = buttonsShown && y > limit && y - turn.current > 14;
    const comeBack = !buttonsShown && (y <= limit || turn.current - y > 14);
    if (!leave && !comeBack) return;
    turn.current = y;
    showButtons(comeBack);
  };
  /** The lists snap to the header by themselves, except when it folds further down. */
  const onRest = (index: number, y: number) => {
    const header = headerAt(y);
    if (index !== folder || shift === 0 || header <= STORIES || header >= limit) return;
    lists[index].view?.scrollToOffset({ offset: shift + (header < STORIES + SEARCH / 2 ? STORIES : limit), animated: true });
  };

  /** Puts another folder under the header as it is now, and returns the shift it needs. */
  const match = (index: number) => {
    const list = lists[index];
    const header = headerAt(lists[folder].y);
    let y = list.y;
    if (header === limit) y = Math.max(y, limit);
    // Enough must be left below for the header to fold.
    else if (y > limit) y = Math.min(y, list.end - (limit - header));
    if (header < STORIES || (y <= limit && header < limit)) y = header;
    if (Math.abs(y - list.y) > 0.5) {
      list.y = y;
      list.scrollY.setValue(y);
      list.view?.scrollToOffset({ offset: y, animated: false });
    }
    return y > limit && header < limit ? y - header : 0;
  };
  const matchAll = () => {
    setReady(true);
    folders.forEach((_, i) => { if (i !== folder) match(i); });
  };
  const select = (next: number) => {
    if (next === folder) return;
    setView({ folder: next, shift: match(next) });
    turn.current = lists[next].y;
    if (!buttonsShown) showButtons(true);
  };

  const last = folder === folders.length - 1;
  /** The main pages are still sliding, so the finger moves them and not the folders. */
  const holdsTabs = useRef(false);
  const swipe = useSwipe(window.width, {
    touch: matchAll,
    start: () => {
      holdsTabs.current = tabSwipe.moving();
      if (holdsTabs.current || last) tabSwipe.start();
      slider.grab(Math.max(0, folder - 1), Math.min(folders.length - 1, folder + 1));
    },
    move: (pages) => {
      if (holdsTabs.current) return tabSwipe.move(pages);
      const beyond = slider.drag(pages);
      // After the last folder, Contacts comes in.
      if (last) tabSwipe.move(Math.max(0, beyond));
    },
    end: (speed) => {
      const next = holdsTabs.current ? folder : slider.choose(folder, speed);
      slider.settle(next, holdsTabs.current ? 0 : speed);
      select(next);
      if (holdsTabs.current || last) tabSwipe.end(speed);
    },
  });

  const openSearch = () => navigation.navigate('GlobalSearch');

  // The lists always get the newest version of these functions without being drawn again.
  const live = useRef({ onScroll, onRest });
  live.current = { onScroll, onRest };
  const [events] = useState<ListEvents>(() => ({
    onDrag: () => { dragged.current = true; },
    onScroll: (index, y) => live.current.onScroll(index, y),
    onRest: (index, y) => live.current.onRest(index, y),
  }));

  const content = (
    <GestureDetector gesture={swipe} touchAction="pan-y">
      <View style={StyleSheet.absoluteFill}>
        {folders.map((f, i) => (ready || i === folder) && (
          <Animated.View
            key={f.name} pointerEvents={i === folder ? 'auto' : 'none'} aria-hidden={i !== folder}
            importantForAccessibility={i === folder ? 'auto' : 'no-hide-descendants'}
            style={[StyleSheet.absoluteFill, {
              transform: [{ translateX: slider.position.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [window.width, 0, -window.width] }) }],
            }]}
          >
            <FolderList
              index={i} list={lists[i]} rows={rows[i]} events={events}
              // Long enough to fold the header even when a folder holds one chat.
              top={headerHeight + 4} bottom={insets.bottom + TAB_BAR_SPACE + 20} minHeight={window.height + limit}
            />
          </Animated.View>
        ))}
      </View>
    </GestureDetector>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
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
            <FolderBar position={slider.position} folder={folder} onSelect={(next) => { matchAll(); slider.slideTo(next); select(next); }} />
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
          onOpen={() => { dragged.current = true; lists[folder].view?.scrollToOffset({ offset: 0, animated: true }); }}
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
            {/* In a browser an SVG without a View would be drawn under the glass. */}
            <View><CameraIcon size={22} color={theme.text} /></View>
          </Pressable>
          <Fab icon={<NewMessageIcon size={23} color="#FFFFFF" plusColor={theme.accent} />} label="New message" onPress={() => navigation.navigate('NewMessage')} />
        </Animated.View>
      </GlassScene>
    </View>
  );
}

type ListEvents = {
  onDrag: () => void;
  onScroll: (index: number, y: number) => void;
  /** The list stands still after a touch. */
  onRest: (index: number, y: number) => void;
};
type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;
type ListProps = { index: number; list: List; rows: Row[]; events: ListEvents; top: number; bottom: number; minHeight: number };

/** The chats of one folder. */
const FolderList = memo(function FolderList({ index, list, rows, events, top, bottom, minHeight }: ListProps) {
  const place = () => list.view?.scrollToOffset({ offset: list.y, animated: false });
  const onScroll = useMemo(() => Animated.event([{ nativeEvent: { contentOffset: { y: list.scrollY } } }], {
    useNativeDriver: true,
    listener: ({ nativeEvent: e }: ScrollEvent) => {
      list.end = e.contentSize.height - e.layoutMeasurement.height;
      events.onScroll(index, e.contentOffset.y);
    },
  }), [events, index, list]);
  return (
    <>
      {/*
        Keeps scrollY in use while this list exists. The header only reads the scrollY of
        the open folder. A value that nothing reads loses its native node, but onScroll
        would still write to the old one, and the header would stand still on return.
      */}
      <Animated.View pointerEvents="none" collapsable={false} style={[styles.keeper, { transform: [{ translateY: list.scrollY }] }]} />
      <Animated.FlatList
        ref={(view: FlatList<Row> | null) => { list.view = view; }}
        data={rows} keyExtractor={(row) => row.chat.id} renderItem={({ item }) => <ChatRow chat={item.chat} message={item.message} />}
        contentContainerStyle={{ paddingTop: top, paddingBottom: bottom, minHeight }}
        contentOffset={{ x: 0, y: STORIES }} showsVerticalScrollIndicator={false}
        onLayout={place} onScrollBeginDrag={events.onDrag} onScroll={onScroll} scrollEventThrottle={16}
        snapToOffsets={[0, STORIES, STORIES + SEARCH]} snapToEnd={false} decelerationRate="normal"
        onScrollEndDrag={(e: ScrollEvent) => { if (!e.nativeEvent.velocity?.y) events.onRest(index, e.nativeEvent.contentOffset.y); }}
        onMomentumScrollEnd={(e: ScrollEvent) => events.onRest(index, e.nativeEvent.contentOffset.y)}
      />
    </>
  );
});

const styles = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
  keeper: { position: 'absolute', width: 0, height: 0, opacity: 0 },
  back: { position: 'absolute', top: 0, left: 0, right: 0 },
  title: { position: 'absolute', height: BAR, lineHeight: BAR, fontSize: 22, fontWeight: '700', transformOrigin: 'left' },
  tools: { position: 'absolute', right: 6, height: BAR, flexDirection: 'row', alignItems: 'center' },
  search: { height: 42, marginHorizontal: 12, borderRadius: 21, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 16 },
  searchText: { fontSize: 16 },
  birthday: { height: 54, marginHorizontal: 12, borderRadius: 25, flexDirection: 'row', alignItems: 'center', paddingLeft: 18 },
  birthdayTitle: { fontSize: 15, fontWeight: '600', marginBottom: 1 },
  buttons: { position: 'absolute', right: 20, alignItems: 'center', gap: 10 },
  camera: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  cameraGlass: { ...StyleSheet.absoluteFill, borderRadius: 19 },
});
