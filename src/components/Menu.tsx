import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../state/AppContext';
import { Icon, IconName } from './Icon';

export type MenuItem = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Draws a thick separator above this item. */
  separated?: boolean;
};

type OpenMenu = {
  items: MenuItem[];
  /** Distance of the three-dot button from the right edge of the screen. */
  right: number;
};

/** Size of the three-dot button, which is also the size of the closed menu. */
export const MENU_BUTTON = 46;

const MenuContext = createContext<(menu: OpenMenu) => void>(() => {});

/** Opens a three-dot menu above the whole app. */
export const useMenu = () => useContext(MenuContext);

/**
 * Draws the open menu over the app. It is not a <Modal>: that is a second Android window,
 * and its strip behind the system buttons is light in Expo Go.
 *
 * It belongs outside ThemeTransition, so it is never part of the theme picture, and outside
 * GestureHandlerRootView, so a swipe over the open menu does not move the page behind it.
 */
export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const openMenu = useCallback((next: OpenMenu) => {
    // An open keyboard would take the first press of Android Back.
    Keyboard.dismiss();
    setMenu(next);
  }, []);
  return (
    <MenuContext.Provider value={openMenu}>
      <View collapsable={false} style={styles.app} importantForAccessibility={menu ? 'no-hide-descendants' : 'auto'}>{children}</View>
      {menu && <Menu {...menu} onClosed={() => setMenu(null)} />}
    </MenuContext.Provider>
  );
}

/**
 * The menu starts as the button itself and grows to the left and down.
 *
 * Only transforms can be animated smoothly, so the card is never resized. Three
 * rounded clips move over it (sideways, up, and both), which keeps every corner of
 * the visible part round. Each layer undoes the movement of the one around it.
 */
function Menu({ items, right, onClosed }: OpenMenu & { onClosed: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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
      onClosed();
      then?.();
    });
  };

  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { closeRef.current(); return true; });
    return () => subscription.remove();
  }, []);

  const from = (distance: number) => grow.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  const across = (size?.width ?? MENU_BUTTON) - MENU_BUTTON;
  const down = (size?.height ?? MENU_BUTTON) - MENU_BUTTON;
  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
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
                  <Animated.View pointerEvents="none" style={[styles.menuDots, { opacity: grow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] }) }]}>
                    <Icon name="dots-vertical" size={24} color={theme.text} />
                  </Animated.View>
                </Animated.View>
              </Animated.View>
            </Animated.View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  menu: { position: 'absolute' },
  menuShadow: { borderRadius: 22, boxShadow: '0 4px 18px rgba(0,0,0,0.24)' },
  menuClip: { borderRadius: 22, overflow: 'hidden' },
  menuCard: { minWidth: 208 },
  menuDots: { position: 'absolute', top: 0, right: 0, width: MENU_BUTTON, height: MENU_BUTTON, alignItems: 'center', justifyContent: 'center' },
  menuGap: { height: 7 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 20, height: 50, paddingLeft: 20, paddingRight: 24 },
  menuText: { fontSize: 16.5 },
});
