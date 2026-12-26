/**
 * The circular day/night animation.
 *
 * React Native cannot draw two themes at the same time, so the old or new screen
 * is captured as a picture and shown inside a disc that grows or shrinks:
 *  - to dark:  the dark picture grows from the button over the light one
 *  - to light: the dark picture shrinks into the button and uncovers the light app
 */
import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { PlainGlassContext } from '../components/Glass';
import { useApp } from '../state/AppContext';
import type { Mode } from './theme';

type Point = { x: number; y: number };
type SwitchTheme = (mode: Mode, from?: Point) => void;

const Context = createContext<SwitchTheme>(() => {});
export const useSwitchTheme = () => useContext(Context);

type Overlay = { origin: Point; radius: number; base?: string; disc?: string };

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const HALO = 1.4;

export function ThemeTransition({ children }: { children: React.ReactNode }) {
  const { mode: currentMode, dispatch } = useApp();
  const { width, height } = useSafeAreaFrame();
  const content = useRef<React.ComponentRef<typeof View>>(null);
  const busy = useRef(false);
  const scale = useRef(new Animated.Value(1)).current;
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [plainGlass, setPlainGlass] = useState(false);

  const switchTheme = useCallback<SwitchTheme>(async (mode, from) => {
    if (busy.current || mode === currentMode) return;
    busy.current = true;
    const origin = from ?? { x: width - 30, y: 60 };
    // The disc must reach the farthest corner of the screen.
    const radius = Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y)) + 2;
    const capture = () => captureRef(content, { format: 'jpg', quality: 0.92, result: 'tmpfile' });
    const animate = (toValue: number) =>
      new Promise<void>((done) =>
        Animated.timing(scale, { toValue, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => done()));
    let changed = false;
    const change = () => { changed = true; dispatch({ type: 'setMode', mode }); };

    try {
      // The blur cannot be photographed, so the glass is a plain color for the picture.
      setPlainGlass(true);
      await wait(50);
      const before = await capture();
      if (mode === 'dark') {
        scale.setValue(0.001);
        setOverlay({ origin, radius, base: before });
        await wait(80); // the light picture is on screen now
        change();
        await wait(80); // the app behind it has become dark
        const after = await capture();
        setOverlay({ origin, radius, base: before, disc: after });
        setPlainGlass(false);
        await wait(80);
        await animate(1);
      } else {
        scale.setValue(1);
        setOverlay({ origin, radius, disc: before });
        setPlainGlass(false);
        await wait(80);
        change();
        await wait(80);
        await animate(0.001);
      }
    } catch {
      // Capturing is not supported everywhere: change the theme without animation.
      if (!changed) change();
    }
    setOverlay(null);
    setPlainGlass(false);
    busy.current = false;
  }, [currentMode, dispatch, height, scale, width]);

  const screen = { width, height };
  return (
    <Context.Provider value={switchTheme}>
      <View ref={content} collapsable={false} style={styles.fill}>
        <PlainGlassContext.Provider value={plainGlass}>{children}</PlainGlassContext.Provider>
      </View>
      {overlay && (
        <View style={StyleSheet.absoluteFill} testID="theme-overlay">
          {overlay.base && <Image source={{ uri: overlay.base }} fadeDuration={0} style={screen} />}
          {overlay.disc && (
            <>
              <Animated.Image
                source={require('../../assets/theme-halo.png')} fadeDuration={0}
                style={{
                  position: 'absolute', width: overlay.radius * 2 * HALO, height: overlay.radius * 2 * HALO,
                  left: overlay.origin.x - overlay.radius * HALO, top: overlay.origin.y - overlay.radius * HALO, transform: [{ scale }],
                }}
              />
              <Animated.View
                style={{
                  position: 'absolute', overflow: 'hidden', width: overlay.radius * 2, height: overlay.radius * 2, borderRadius: overlay.radius,
                  left: overlay.origin.x - overlay.radius, top: overlay.origin.y - overlay.radius, transform: [{ scale }],
                }}
              >
                {/* The opposite scale keeps the picture still while its round window changes size. */}
                <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: Animated.divide(1, scale) }] }]}>
                  <Image
                    source={{ uri: overlay.disc }} fadeDuration={0}
                    style={[screen, { position: 'absolute', left: overlay.radius - overlay.origin.x, top: overlay.radius - overlay.origin.y }]}
                  />
                </Animated.View>
              </Animated.View>
            </>
          )}
        </View>
      )}
    </Context.Provider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
