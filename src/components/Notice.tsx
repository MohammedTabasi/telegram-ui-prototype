import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NoticeContext = createContext<() => void>(() => {});

/** Answers a tap on a control that is outside the scope of the project. */
export const useNotice = () => useContext(NoticeContext);

export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Distance from the bottom, or null while hidden. */
  const [bottom, setBottom] = useState<number | null>(null);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    // Above the open keyboard, or above the bottom menu. The browser has no metrics().
    setBottom((Keyboard.metrics?.()?.height ?? 0) + insets.bottom + 92);
    Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    timer.current = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true })
        .start(({ finished }) => { if (finished) setBottom(null); });
    }, 1800);
  }, [insets.bottom, opacity]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <NoticeContext.Provider value={show}>
      {children}
      {bottom !== null && (
        <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={[styles.notice, { bottom, opacity }]}>
          <Text style={styles.text}>Not part of this prototype</Text>
        </Animated.View>
      )}
    </NoticeContext.Provider>
  );
}

const styles = StyleSheet.create({
  notice: {
    position: 'absolute', alignSelf: 'center', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 11,
    backgroundColor: '#333236', boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  },
  text: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '500' },
});
