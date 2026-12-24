import React, { useState } from 'react';
import { GestureResponderEvent, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../state/AppContext';
import { Icon, IconName } from './Icon';

type HeaderButtonProps = {
  icon: IconName;
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  color?: string;
  /** Round floating background, used over the chat wallpaper. */
  glass?: boolean;
};

export function HeaderButton({ icon, label, onPress, color, glass }: HeaderButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4}
      style={[styles.button, glass && [styles.glass, { backgroundColor: theme.glass, borderColor: theme.glassBorder }]]}
      android_ripple={{ color: theme.pressed, borderless: true, radius: 22 }}
    >
      <Icon name={icon} size={24} color={color ?? theme.text} />
    </Pressable>
  );
}

type Props = {
  title?: string;
  subtitle?: string;
  /** Draws the subtitle in the accent color, used for "online". */
  highlightSubtitle?: boolean;
  avatar?: React.ReactNode;
  /** Makes the title area a button, e.g. chat header -> profile. */
  onPressTitle?: () => void;
  titleLabel?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  /** Replaces the title, e.g. with a search field. */
  children?: React.ReactNode;
  /** Chats: separate floating pieces over the wallpaper instead of a solid bar. */
  floating?: boolean;
  /** Page color, when the screen uses the gray backdrop. */
  background?: string;
};

export const HEADER_HEIGHT = 58;

/** Top bar of every signed-in screen except the chat list, which has its own. */
export function AppHeader({
  title, subtitle, highlightSubtitle, avatar, onPressTitle, titleLabel, left, right, children, floating, background,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View
      pointerEvents="box-none"
      style={[{ paddingTop: insets.top }, floating ? styles.floating : { backgroundColor: background ?? theme.background }]}
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <View style={[styles.bar, floating && styles.barFloating]} pointerEvents="box-none">
        {left ?? <HeaderButton glass={floating} icon="arrow-left" label="Go back" onPress={() => navigation.goBack()} />}
        {children ?? (
          <Pressable
            onPress={onPressTitle} disabled={!onPressTitle}
            style={[styles.titleArea, floating && [styles.titlePill, { backgroundColor: theme.glass, borderColor: theme.glassBorder }]]}
            accessibilityRole={onPressTitle ? 'button' : 'header'} accessibilityLabel={titleLabel}
          >
            {avatar}
            <View style={styles.texts}>
              <Text numberOfLines={1} style={[styles.title, { color: theme.text }, !!subtitle && styles.titleSmall]}>{title}</Text>
              {!!subtitle && (
                <Text numberOfLines={1} style={[styles.subtitle, { color: highlightSubtitle ? theme.accent : theme.muted }]}>{subtitle}</Text>
              )}
            </View>
          </Pressable>
        )}
        {right}
      </View>
    </View>
  );
}

export type MenuItem = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Draws a thick separator above this item. */
  separated?: boolean;
};

/** The three-dot menu: a rounded card that drops from the button. */
export function HeaderMenu({ items, glass }: { items: MenuItem[]; glass?: boolean }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  return (
    <>
      <HeaderButton glass={glass} icon="dots-vertical" label="More options" onPress={() => setOpen(true)} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent navigationBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Close menu" />
        <View style={[styles.menu, { top: insets.top + 6, backgroundColor: theme.card }]}>
          {items.map((item) => (
            <React.Fragment key={item.label}>
              {item.separated && <View style={[styles.menuGap, { backgroundColor: theme.dark ? '#181818' : '#F2F2F5' }]} />}
              <Pressable
                style={styles.menuItem} accessibilityRole="menuitem" android_ripple={{ color: theme.pressed }}
                onPress={() => { setOpen(false); item.onPress(); }}
              >
                <Icon name={item.icon} size={24} color={theme.text} />
                <Text style={[styles.menuText, { color: theme.text }]}>{item.label}</Text>
              </Pressable>
            </React.Fragment>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: { height: HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 },
  barFloating: { paddingHorizontal: 10, gap: 8 },
  floating: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 },
  button: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  glass: { borderRadius: 23, borderWidth: 1, boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
  titleArea: { flex: 1, height: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 6 },
  titlePill: { height: 46, borderRadius: 23, borderWidth: 1, paddingLeft: 4, paddingRight: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
  texts: { flex: 1 },
  title: { fontSize: 20, fontWeight: '600' },
  titleSmall: { fontSize: 16.5 },
  subtitle: { fontSize: 13, marginTop: 1 },
  menu: { position: 'absolute', right: 8, minWidth: 208, borderRadius: 18, overflow: 'hidden', boxShadow: '0 4px 18px rgba(0,0,0,0.24)' },
  menuGap: { height: 7 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 20, height: 50, paddingLeft: 20, paddingRight: 24 },
  menuText: { fontSize: 16.5 },
});
