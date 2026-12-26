/**
 * Frosted glass, as in the newest Telegram: whatever is behind it shows through
 * as soft, blurred color.
 *
 * Android can only blur a view that is marked as the target, and the glass must
 * not be inside that view. So a screen has two layers: <GlassScene content={...}>
 * holds what gets blurred, and its children float over it.
 *
 * The picture that is blurred needs a color in every pixel. Android fills empty ones
 * with the background of the window, which made the glass gray, so the page color is
 * always the first thing in it.
 */
import React, { createContext, useContext, useRef } from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurTargetView, BlurView } from 'expo-blur';
import { useTheme } from '../state/AppContext';

/** Below Android 12 the glass is a nearly solid color instead. */
const canBlur = Platform.OS !== 'android' || Number(Platform.Version) >= 31;

type Target = React.RefObject<React.ComponentRef<typeof View> | null>;
const TargetContext = createContext<Target | null>(null);

/** True while the theme animation takes its picture: a picture cannot contain the blur. */
export const PlainGlassContext = createContext(false);

type SceneProps = {
  /** Page color behind the content. */
  color: string;
  content: React.ReactNode;
  children: React.ReactNode;
};

export function GlassScene({ color, content, children }: SceneProps) {
  const target = useRef<React.ComponentRef<typeof View>>(null);
  return (
    <View style={styles.fill}>
      {/* Must stay before the glass: a BlurView looks up its target when it is created. */}
      <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: color }]} />
        {content}
      </BlurTargetView>
      <TargetContext.Provider value={target}>{children}</TargetContext.Provider>
    </View>
  );
}

type Props = {
  style?: StyleProp<ViewStyle>;
  /** A darker piece, for small buttons that must not stand out. */
  deep?: boolean;
  children?: React.ReactNode;
};

/** A piece of glass. The corner radius comes from `style`. */
export function Glass({ style, deep = false, children }: Props) {
  const theme = useTheme();
  const target = useContext(TargetContext);
  const plain = useContext(PlainGlassContext);
  const blur = canBlur && !plain && target !== null;
  const { borderRadius } = StyleSheet.flatten(style) ?? {};
  const layer = [StyleSheet.absoluteFill, { borderRadius }];
  return (
    <View style={[styles.glass, theme.glassEdge, style]}>
      {blur && (
        <BlurView
          blurTarget={target} blurMethod="dimezisBlurViewSdk31Plus" intensity={45} tint={theme.dark ? 'dark' : 'light'}
          pointerEvents="none" style={layer}
        />
      )}
      <View pointerEvents="none" style={[layer, { backgroundColor: !blur ? theme.glassSolid : deep ? theme.glassDeep : theme.glass }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  glass: { borderWidth: StyleSheet.hairlineWidth, boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
});
