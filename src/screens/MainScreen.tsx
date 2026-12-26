import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { BottomFade, FloatingTabBar, Tab, tabs } from '../components/FloatingTabBar';
import { GlassScene } from '../components/Glass';
import { useTheme } from '../state/AppContext';
import { SLIDE_TIME } from '../utils/slider';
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
  const position = new Animated.Value(0);
  const pageWidth = new Animated.Value(width);
  const page = (place: number) => {
    const value = new Animated.Value(place);
    return { place, value, translateX: Animated.multiply(Animated.subtract(value, position), pageWidth) };
  };
  const pages: Record<Tab, ReturnType<typeof page>> = { Chats: page(0), Contacts: page(AWAY), Settings: page(AWAY), Profile: page(AWAY) };
  const put = (tab: Tab, place: number) => {
    pages[tab].place = place;
    pages[tab].value.setValue(place);
  };
  return { position, pageWidth, pages, put, target: 0 };
}

/** Home of the signed-in app: four pages under the floating bottom bar. */
export function MainScreen() {
  const theme = useTheme();
  const focused = useIsFocused();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('Chats');
  // A page is created on the first visit and then kept, so it remembers its scroll position.
  const [visited, setVisited] = useState<Tab[]>(['Chats']);
  const [, setSettled] = useState(0);
  const [strip] = useState(() => createStrip(width));
  /** The position on screen, also in the middle of a slide. */
  const now = useRef(0);

  useEffect(() => {
    const id = strip.position.addListener(({ value }) => { now.current = value; });
    return () => strip.position.removeListener(id);
  }, [strip]);
  useEffect(() => { strip.pageWidth.setValue(width); }, [strip, width]);

  const open = useCallback((next: Tab) => {
    if (next === tab) return;
    const visible = tabs.filter((t) => Math.abs(strip.pages[t].place - now.current) < 0.999);
    if (!visible.includes(next)) {
      const places = visible.map((t) => strip.pages[t].place);
      const toRight = tabs.indexOf(next) > tabs.indexOf(tab);
      strip.put(next, toRight ? Math.max(...places) + 1 : Math.min(...places) - 1);
    }
    tabs.forEach((t) => { if (t !== next && !visible.includes(t)) strip.put(t, AWAY); });
    strip.target = strip.pages[next].place;
    setVisited((list) => (list.includes(next) ? list : [...list, next]));
    setTab(next);
  }, [strip, tab]);

  // Starts after the new page has been drawn, so its first frame is part of the slide.
  useEffect(() => {
    Animated.timing(strip.position, { toValue: strip.target, duration: SLIDE_TIME, easing: Easing.out(Easing.cubic), useNativeDriver: true })
      .start(({ finished }) => {
        if (!finished) return;
        now.current = strip.target;
        tabs.forEach((t) => { if (t !== tab) strip.put(t, AWAY); });
        // Tells React the final place of the pages, so taps land in the right spot.
        setSettled((n) => n + 1);
      });
  }, [strip, tab]);

  // Android Back returns to Chats before it leaves the app.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!focused || tab === 'Chats') return false;
      open('Chats');
      return true;
    });
    return () => subscription.remove();
  }, [focused, open, tab]);

  const pages: Record<Tab, () => React.ReactNode> = {
    Chats: () => <ChatListScreen onOpenContacts={() => open('Contacts')} />,
    Contacts: () => <ContactsScreen />,
    Settings: () => <SettingsScreen onOpenProfile={() => open('Profile')} />,
    Profile: () => <MyProfileScreen active={tab === 'Profile'} onOpenSettings={() => open('Settings')} />,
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
            {pages[t]()}
          </Animated.View>
        ))}
      >
        {/* Not part of the content above: the glass of the menu must show the rows without the fade. */}
        {tabs.filter((t) => visited.includes(t)).map((t) => (
          <Animated.View key={t} pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateX: strip.pages[t].translateX }] }]}>
            <BottomFade color={t === 'Chats' ? theme.background : theme.backdrop} />
          </Animated.View>
        ))}
        <FloatingTabBar active={tab} onChange={open} />
      </GlassScene>
    </View>
  );
}
