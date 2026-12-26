import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, GestureResponderEvent, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../state/AppContext';
import { Glass } from './Glass';
import { Icon, IconName } from './Icon';
import { ModalArea } from './SystemBars';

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
      style={styles.button} android_ripple={{ color: theme.pressed, borderless: true, radius: 22 }}
    >
      {glass && <Glass style={styles.glass} />}
      <Icon name={icon} size={24} color={color ?? theme.text} />
    </Pressable>
  );
}

/** One glass pill around several header buttons. */
export function HeaderPill({ children }: { children: React.ReactNode }) {
  return <Glass style={styles.pill}>{children}</Glass>;
}

type Opacity = number | Animated.AnimatedInterpolation<number>;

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
  /**
   * Pages of the bottom menu: a centered title over the page, whose rows fade out
   * under it. The value is the strength of the fade, for pages that start without it.
   */
  fade?: boolean | Opacity;
  titleOpacity?: Opacity;
  /** Page color, when the screen uses the gray backdrop. */
  background?: string;
};

export const HEADER_HEIGHT = 58;

/** Top bar of every signed-in screen except the chat list, which has its own. */
export function AppHeader({
  title, subtitle, highlightSubtitle, avatar, onPressTitle, titleLabel, left, right, children, floating, fade, titleOpacity = 1, background,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  if (fade !== undefined) {
    const color = background ?? theme.background;
    return (
      <View pointerEvents="box-none" style={[styles.floating, { paddingTop: insets.top }]}>
        <Animated.View pointerEvents="none" style={[styles.fade, { opacity: typeof fade === 'boolean' ? Number(fade) : fade }]}>
          <LinearGradient colors={[`${color}F2`, `${color}C8`, `${color}00`]} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <View pointerEvents="none" style={[styles.centered, { top: insets.top }]}>
          <Animated.Text accessibilityRole="header" numberOfLines={1} style={[styles.title, { color: theme.text, opacity: titleOpacity }]}>{title}</Animated.Text>
        </View>
        <View style={[styles.bar, styles.barFloating, styles.sides]} pointerEvents="box-none">
          {left ?? <View />}
          {right}
        </View>
      </View>
    );
  }
  return (
    <View
      pointerEvents="box-none"
      style={[{ paddingTop: insets.top }, floating ? styles.floating : { backgroundColor: background ?? theme.background }]}
    >
      <View style={[styles.bar, floating && styles.barFloating]} pointerEvents="box-none">
        {left ?? <HeaderButton glass={floating} icon="arrow-left" label="Go back" onPress={() => navigation.goBack()} />}
        {children ?? (
          <Pressable
            onPress={onPressTitle} disabled={!onPressTitle}
            style={[styles.titleArea, floating && styles.titlePill]}
            accessibilityRole={onPressTitle ? 'button' : 'header'} accessibilityLabel={titleLabel}
          >
            {floating && <Glass style={styles.glass} />}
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

const BUTTON = 46;

type MenuProps = {
  items: MenuItem[];
  glass?: boolean;
  /** Distance of the button from the right edge of the screen. The menu grows from there. */
  right?: number;
};

/**
 * The three-dot menu. It starts as the button itself and grows to the left and down.
 *
 * Only transforms can be animated smoothly, so the card is never resized. Three
 * rounded clips move over it (sideways, up, and both), which keeps every corner of
 * the visible part round. Each layer undoes the movement of the one around it.
 */
export function HeaderMenu({ items, glass, right = glass ? 10 : 6 }: MenuProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const grow = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  // The size of the card is known after its first, invisible layout.
  useEffect(() => {
    if (!size) return;
    Animated.timing(grow, { toValue: 1, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [grow, size]);

  const close = (then?: () => void) => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(grow, { toValue: 0, duration: 130, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => {
      closing.current = false;
      setOpen(false);
      setSize(null);
      then?.();
    });
  };

  const from = (distance: number) => grow.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  const across = (size?.width ?? BUTTON) - BUTTON;
  const down = (size?.height ?? BUTTON) - BUTTON;
  return (
    <>
      <HeaderButton glass={glass} icon="dots-vertical" label="More options" onPress={() => setOpen(true)} />
      <Modal visible={open} transparent animationType="none" onRequestClose={() => close()} statusBarTranslucent navigationBarTranslucent>
        <ModalArea>
          {(insets) => (
            <>
              <Pressable style={StyleSheet.absoluteFill} onPress={() => close()} accessibilityLabel="Close menu" />
              <View style={[styles.menu, { top: insets.top + 6, right, opacity: size ? 1 : 0 }]}>
                {/* The shadow has the full size, so it waits until the card nearly fills it. */}
                <Animated.View style={[StyleSheet.absoluteFill, styles.menuShadow, { opacity: grow.interpolate({ inputRange: [0, 0.88, 1], outputRange: [0, 0, 1] }) }]} />
                <View style={styles.menuClip}>
                  <Animated.View style={[styles.menuClip, { transform: [{ translateX: from(across) }] }]}>
                    <Animated.View style={[styles.menuClip, { transform: [{ translateX: from(-across) }, { translateY: from(-down) }] }]}>
                      <Animated.View style={[styles.menuClip, { backgroundColor: theme.raised, transform: [{ translateX: from(across) }] }]}>
                        <Animated.View
                          onLayout={(e) => { const { width, height } = e.nativeEvent.layout; if (!size) setSize({ width, height }); }}
                          style={[styles.menuCard, { transform: [{ translateX: from(-across) }, { translateY: from(down) }] }]}
                        >
                          <Animated.View style={{ opacity: grow.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.1, 1] }) }}>
                            {items.map((item) => (
                              <React.Fragment key={item.label}>
                                {item.separated && <View style={[styles.menuGap, { backgroundColor: theme.dark ? theme.background : theme.backdrop }]} />}
                                <Pressable
                                  style={styles.menuItem} accessibilityRole="menuitem" android_ripple={{ color: theme.pressed }}
                                  onPress={() => close(item.onPress)}
                                >
                                  <Icon name={item.icon} size={24} color={theme.text} />
                                  <Text style={[styles.menuText, { color: theme.text }]}>{item.label}</Text>
                                </Pressable>
                              </React.Fragment>
                            ))}
                          </Animated.View>
                          <Animated.View pointerEvents="none" style={[styles.button, styles.menuDots, { opacity: grow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] }) }]}>
                            <Icon name="dots-vertical" size={24} color={theme.text} />
                          </Animated.View>
                        </Animated.View>
                      </Animated.View>
                    </Animated.View>
                  </Animated.View>
                </View>
              </View>
            </>
          )}
        </ModalArea>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: { height: HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 },
  barFloating: { paddingHorizontal: 10, gap: 8 },
  floating: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 },
  fade: { ...StyleSheet.absoluteFill, bottom: -12 },
  centered: { position: 'absolute', left: 0, right: 0, height: HEADER_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  sides: { justifyContent: 'space-between' },
  pill: { height: 46, borderRadius: 23, flexDirection: 'row', alignItems: 'center' },
  button: { width: BUTTON, height: BUTTON, alignItems: 'center', justifyContent: 'center' },
  glass: { ...StyleSheet.absoluteFill, borderRadius: 23 },
  titleArea: { flex: 1, height: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 6 },
  titlePill: { height: 46, paddingLeft: 5, paddingRight: 17 },
  texts: { flex: 1 },
  title: { fontSize: 20, fontWeight: '600' },
  titleSmall: { fontSize: 16.5 },
  subtitle: { fontSize: 13, marginTop: 1 },
  menu: { position: 'absolute' },
  menuShadow: { borderRadius: 22, boxShadow: '0 4px 18px rgba(0,0,0,0.24)' },
  menuClip: { borderRadius: 22, overflow: 'hidden' },
  menuCard: { minWidth: 208 },
  menuDots: { position: 'absolute', top: 0, right: 0 },
  menuGap: { height: 7 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 20, height: 50, paddingLeft: 20, paddingRight: 24 },
  menuText: { fontSize: 16.5 },
});
