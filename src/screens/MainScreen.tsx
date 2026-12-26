import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { GestureDetector } from 'react-native-gesture-handler';
import { BottomFade, FloatingTabBar, Tab, tabs } from '../components/FloatingTabBar';
import { GlassScene } from '../components/Glass';
import { useTheme } from '../state/AppContext';
import { createSlider, useSwipe } from '../utils/slider';
import { ChatListScreen } from './04-ChatListScreen';
import { ContactsScreen } from './06-ContactsScreen';
import { SettingsScreen } from './19-SettingsScreen';
import { MyProfileScreen } from './MyProfileScreen';

/** Place of a page that is not on screen. */
const AWAY = 1000;

/**
 * The pages lie next to each other on a strip, one page per place, and the strip
 * slides. A new page is always put beside the pages that are visible right now, so
 * tapping a third tab during a slide continues from there, without a jump or a gap.
 */
function createStrip(width: number) {
  const slider = createSlider();
  const pageWidth = new Animated.Value(width);
  const page = (place: number) => {
    const value = new Animated.Value(place);
    const distance = Animated.subtract(value, slider.position);
    return {
      place, value,
      translateX: Animated.multiply(distance, pageWidth),
      /** 1 while the page fills the screen, 0 while it is away. The menu fades with it. */
      shown: distance.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0], extrapolate: 'clamp' }),
    };
  };
  const pages: Record<Tab, ReturnType<typeof page>> = { Chats: page(0), Contacts: page(AWAY), Settings: page(AWAY), Profile: page(AWAY) };
  const put = (tab: Tab, place: number) => {
    pages[tab].place = place;
    pages[tab].value.setValue(place);
  };
  const visible = () => tabs.filter((t) => Math.abs(pages[t].place - slider.now()) < 0.999);
  return { slider, pageWidth, pages, put, visible };
}

/** Moves the main pages with the finger. The chat list uses it after its last folder. */
export type TabSwipe = {
  /** True while the pages are still sliding. */
  moving: () => boolean;
  start: () => void;
  move: (pages: number) => void;
  end: (speed: number) => void;
};

/** A swipe can start anywhere on this page. */
function SwipePage({ width, swipe, children }: { width: number; swipe: TabSwipe; children: React.ReactNode }) {
  const gesture = useSwipe(width, swipe);
  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View style={StyleSheet.absoluteFill}>{children}</View>
    </GestureDetector>
  );
}

// The pages are not drawn again when only the selected tab changes.
const Chats = memo(ChatListScreen);
const Contacts = memo(ContactsScreen);
const Settings = memo(SettingsScreen);
const Profile = memo(MyProfileScreen);

/** Home of the signed-in app: four pages under the floating bottom bar. */
export function MainScreen() {
  const theme = useTheme();
  const focused = useIsFocused();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('Chats');
  // A page is created shortly before it is needed and then kept, so it remembers its scroll position.
  const [visited, setVisited] = useState<Tab[]>(['Chats']);
  const [, setSettled] = useState(0);
  const [strip] = useState(() => createStrip(width));
  /** The selected tab, for the functions below. They are created only once. */
  const current = useRef<Tab>('Chats');
  /** The place a tapped tab slides to, as soon as its page has been drawn. */
  const target = useRef<number | null>(null);

  useEffect(() => { strip.pageWidth.setValue(width); }, [strip, width]);

  const visit = useCallback((list: Tab[]) => {
    setVisited((old) => (list.every((t) => old.includes(t)) ? old : tabs.filter((t) => old.includes(t) || list.includes(t))));
  }, []);
  /** The strip stands still: only the selected page stays. */
  const rest = useCallback(() => {
    tabs.forEach((t) => { if (t !== current.current) strip.put(t, AWAY); });
    // Tells React the final place of the pages, so taps land in the right spot.
    setSettled((n) => n + 1);
  }, [strip]);
  const select = useCallback((next: Tab) => {
    current.current = next;
    setTab(next);
  }, []);

  const open = useCallback((next: Tab) => {
    if (next === current.current) return;
    const visible = strip.visible();
    if (!visible.includes(next)) {
      const places = visible.map((t) => strip.pages[t].place);
      const toRight = tabs.indexOf(next) > tabs.indexOf(current.current);
      strip.put(next, toRight ? Math.max(...places) + 1 : Math.min(...places) - 1);
    }
    tabs.forEach((t) => { if (t !== next && !visible.includes(t)) strip.put(t, AWAY); });
    target.current = strip.pages[next].place;
    visit([next]);
    select(next);
  }, [select, strip, visit]);

  // Starts after the new page has been drawn, so its first frame is part of the slide.
  useEffect(() => {
    if (target.current === null) return;
    strip.slider.slideTo(target.current, rest);
    target.current = null;
  }, [rest, strip, tab]);

  // The pages beside this one are drawn in a quiet moment, so a swipe can start at once.
  useEffect(() => {
    const timer = setTimeout(() => visit(tabs.filter((_, i) => Math.abs(i - tabs.indexOf(tab)) === 1)), 900);
    return () => clearTimeout(timer);
  }, [tab, visit]);

  const [swipe] = useState<TabSwipe>(() => {
    const { slider, pages } = strip;
    const at = (place: number) => tabs.find((t) => pages[t].place === place);
    return {
      moving: () => Math.abs(slider.now() - pages[current.current].place) > 0.01,
      start: () => {
        const { place } = pages[current.current];
        const visible = strip.visible();
        tabs.forEach((t) => { if (t !== current.current && !visible.includes(t)) strip.put(t, AWAY); });
        // The next tab on each side, unless a page from an unfinished slide is still visible there.
        [-1, 1].forEach((side) => {
          const next = tabs[tabs.indexOf(current.current) + side];
          if (!next || at(place + side) || visible.includes(next)) return;
          strip.put(next, place + side);
          visit([next]);
        });
        slider.grab(at(place - 1) ? place - 1 : place, at(place + 1) ? place + 1 : place);
      },
      move: (distance) => { slider.drag(distance); },
      end: (speed) => {
        const place = slider.choose(pages[current.current].place, speed);
        select(at(place) ?? current.current);
        slider.settle(place, speed, rest);
      },
    };
  });

  // Android Back returns to Chats before it leaves the app.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!focused || tab === 'Chats') return false;
      open('Chats');
      return true;
    });
    return () => subscription.remove();
  }, [focused, open, tab]);

  const openContacts = useCallback(() => open('Contacts'), [open]);
  const openSettings = useCallback(() => open('Settings'), [open]);
  const openProfile = useCallback(() => open('Profile'), [open]);
  const pages: Record<Tab, React.ReactNode> = {
    // Swiping here changes the folder first.
    Chats: <Chats onOpenContacts={openContacts} tabSwipe={swipe} />,
    Contacts: <SwipePage width={width} swipe={swipe}><Contacts /></SwipePage>,
    Settings: <SwipePage width={width} swipe={swipe}><Settings onOpenProfile={openProfile} /></SwipePage>,
    Profile: <SwipePage width={width} swipe={swipe}><Profile shown={strip.pages.Profile.shown} onOpenSettings={openSettings} /></SwipePage>,
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, overflow: 'hidden' }}>
      <GlassScene
        color={theme.background}
        content={tabs.filter((t) => visited.includes(t)).map((t) => (
          <Animated.View
            key={t} style={[StyleSheet.absoluteFill, { transform: [{ translateX: strip.pages[t].translateX }] }]} pointerEvents={t === tab ? 'auto' : 'none'}
            importantForAccessibility={t === tab ? 'auto' : 'no-hide-descendants'} aria-hidden={t !== tab}
          >
            {pages[t]}
          </Animated.View>
        ))}
      >
        {/* Not part of the content above: the glass of the menu must show the rows without the fade. */}
        {tabs.filter((t) => visited.includes(t)).map((t) => (
          <Animated.View key={t} pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateX: strip.pages[t].translateX }] }]}>
            <BottomFade color={t === 'Chats' ? theme.background : theme.backdrop} />
          </Animated.View>
        ))}
        <FloatingTabBar active={tab} shown={(t) => strip.pages[t].shown} onChange={open} />
      </GlassScene>
    </View>
  );
}
