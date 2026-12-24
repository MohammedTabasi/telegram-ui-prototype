import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { BottomFade, FloatingTabBar, Tab, tabs } from '../components/FloatingTabBar';
import { GlassScene } from '../components/Glass';
import { useTheme } from '../state/AppContext';
import { ChatListScreen } from './04-ChatListScreen';
import { ContactsScreen } from './06-ContactsScreen';
import { SettingsScreen } from './19-SettingsScreen';
import { MyProfileScreen } from './MyProfileScreen';

/** Home of the signed-in app: four pages under the floating bottom bar. */
export function MainScreen() {
  const theme = useTheme();
  const focused = useIsFocused();
  const [tab, setTab] = useState<Tab>('Chats');
  // A page is created on the first visit and then kept, so it remembers its scroll position.
  const [visited, setVisited] = useState<Tab[]>(['Chats']);

  const open = (next: Tab) => {
    setVisited((list) => (list.includes(next) ? list : [...list, next]));
    setTab(next);
  };

  // Android Back returns to Chats before it leaves the app.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!focused || tab === 'Chats') return false;
      setTab('Chats');
      return true;
    });
    return () => subscription.remove();
  }, [focused, tab]);

  const pages: Record<Tab, () => React.ReactNode> = {
    Chats: () => <ChatListScreen onOpenContacts={() => open('Contacts')} />,
    Contacts: () => <ContactsScreen />,
    Settings: () => <SettingsScreen />,
    Profile: () => <MyProfileScreen onOpenSettings={() => open('Settings')} />,
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <GlassScene
        content={tabs.filter((t) => visited.includes(t)).map((t) => (
          <View
            key={t} style={[StyleSheet.absoluteFill, t !== tab && styles.hidden]} pointerEvents={t === tab ? 'auto' : 'none'}
            importantForAccessibility={t === tab ? 'auto' : 'no-hide-descendants'} aria-hidden={t !== tab}
          >
            {pages[t]()}
            <BottomFade color={t === 'Settings' || t === 'Profile' ? theme.backdrop : theme.background} />
          </View>
        ))}
      >
        <FloatingTabBar active={tab} onChange={open} />
      </GlassScene>
    </View>
  );
}

const styles = StyleSheet.create({
  // Not display: 'none', which would reset the scroll position of the page.
  hidden: { opacity: 0, zIndex: -1 },
});
