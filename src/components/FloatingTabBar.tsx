import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { currentUser, ME } from '../data/sampleData';
import { useApp } from '../state/AppContext';
import { Avatar } from './Avatar';
import { Icon, IconName } from './Icon';

export const tabs = ['Chats', 'Contacts', 'Settings', 'Profile'] as const;
export type Tab = (typeof tabs)[number];

const icons: Record<Exclude<Tab, 'Profile'>, IconName> = { Chats: 'forum', Contacts: 'account-circle-outline', Settings: 'cog-outline' };

/** Space a scrolling page must leave free at the bottom. */
export const TAB_BAR_SPACE = 84;

/** The floating bottom bar. The list stays visible, faded, behind it. */
export function FloatingTabBar({ active, onChange, background }: { active: Tab; onChange: (tab: Tab) => void; background: string }) {
  const { theme, chats } = useApp();
  const insets = useSafeAreaInsets();
  const unread = chats.filter((c) => c.unread > 0).length;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: insets.bottom + 12 }]}>
      <LinearGradient
        pointerEvents="none" style={StyleSheet.absoluteFill} locations={[0, 0.65]}
        colors={[`${background}00`, `${background}E0`]}
      />
      <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: theme.glass, borderColor: theme.glassBorder }]}>
        {tabs.map((tab) => {
          const selected = tab === active;
          const color = selected ? theme.accent : theme.text;
          return (
            <Pressable
              key={tab} onPress={() => onChange(tab)} accessibilityRole="tab" accessibilityLabel={`${tab} tab`}
              accessibilityState={{ selected }} style={[styles.tab, selected && { backgroundColor: theme.selected }]}
            >
              <View>
                {tab === 'Profile'
                  ? <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={25} />
                  : <Icon name={icons[tab]} size={25} color={color} />}
                {tab === 'Chats' && unread > 0 && (
                  <View style={[styles.badge, { backgroundColor: theme.accent, borderColor: theme.card }]}>
                    <Text allowFontScaling={false} style={styles.badgeText}>{unread}</Text>
                  </View>
                )}
              </View>
              <Text allowFontScaling={false} style={[styles.label, { color }]}>{tab}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 26, alignItems: 'center' },
  bar: { flexDirection: 'row', width: 344, maxWidth: '94%', height: 60, borderRadius: 30, borderWidth: 1, padding: 3, boxShadow: '0 2px 14px rgba(0,0,0,0.14)' },
  tab: { flex: 1, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 12.5, fontWeight: '600' },
  badge: { position: 'absolute', left: 14, top: -6, minWidth: 20, height: 18, borderRadius: 9, borderWidth: 1.5, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '700' },
});
