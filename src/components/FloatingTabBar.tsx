import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { currentUser, ME } from '../data/sampleData';
import { useApp, useTheme } from '../state/AppContext';
import { Avatar } from './Avatar';
import { Glass } from './Glass';
import { Icon, IconName } from './Icon';

export const tabs = ['Chats', 'Contacts', 'Settings', 'Profile'] as const;
export type Tab = (typeof tabs)[number];

/** Time a page takes to slide in, and the menu to change color. */
export const SLIDE_TIME = 250;

const icons: Record<Exclude<Tab, 'Profile'>, { outlined: IconName; filled: IconName }> = {
  Chats: { outlined: 'forum-outline', filled: 'forum' },
  Contacts: { outlined: 'account-circle-outline', filled: 'account-circle' },
  Settings: { outlined: 'cog-outline', filled: 'cog' },
};

/** Space a scrolling page must leave free at the bottom. */
export const TAB_BAR_SPACE = 84;

/** Dims the end of a page. Rows stay visible, at about a third, down to the edge of the screen. */
export function BottomFade({ color }: { color: string }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      pointerEvents="none" colors={[`${color}00`, `${color}A6`]} locations={[0, 0.6]}
      style={[styles.fade, { height: insets.bottom + 84 }]}
    />
  );
}

/** One tab. The selected look lies over the normal one and fades in and out. */
function TabItem({ tab, selected, unread, onPress }: { tab: Tab; selected: boolean; unread: number; onPress: () => void }) {
  const theme = useTheme();
  const on = useRef(new Animated.Value(selected ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(on, { toValue: selected ? 1 : 0, duration: SLIDE_TIME, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [on, selected]);
  const off = on.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityLabel={`${tab} tab`} accessibilityState={{ selected }} style={styles.tab}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.selected, { backgroundColor: theme.selected, opacity: on }]} />
      <View>
        {tab === 'Profile' ? <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={25} /> : (
          <>
            <Animated.View style={{ opacity: off }}><Icon name={icons[tab].outlined} size={25} color={theme.text} /></Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: on }]}><Icon name={icons[tab].filled} size={25} color={theme.accent} /></Animated.View>
          </>
        )}
        {unread > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.accent, borderColor: theme.card }]}>
            <Text allowFontScaling={false} style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </View>
      <View>
        <Animated.Text allowFontScaling={false} style={[styles.label, { color: theme.text, opacity: off }]}>{tab}</Animated.Text>
        <Animated.Text aria-hidden importantForAccessibility="no" allowFontScaling={false} style={[styles.label, styles.labelOn, { color: theme.accent, opacity: on }]}>{tab}</Animated.Text>
      </View>
    </Pressable>
  );
}

/** The floating glass menu. */
export function FloatingTabBar({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  const { chats } = useApp();
  const insets = useSafeAreaInsets();
  const unread = chats.filter((c) => c.unread > 0).length;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: insets.bottom + 12 }]}>
      <Glass style={styles.bar}>
        {tabs.map((tab) => (
          <TabItem key={tab} tab={tab} selected={tab === active} unread={tab === 'Chats' ? unread : 0} onPress={() => onChange(tab)} />
        ))}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: { flexDirection: 'row', width: 344, maxWidth: '94%', height: 60, borderRadius: 30, padding: 3, boxShadow: '0 2px 14px rgba(0,0,0,0.14)' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  selected: { borderRadius: 27 },
  label: { fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  labelOn: { ...StyleSheet.absoluteFill },
  badge: { position: 'absolute', left: 14, top: -6, minWidth: 20, height: 18, borderRadius: 9, borderWidth: 1.5, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '700' },
});
