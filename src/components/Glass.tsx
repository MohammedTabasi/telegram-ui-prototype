/**
 * Frosted glass, as in the newest Telegram: whatever is behind it shows through
 * as soft, blurred color.
 *
 * Android can only blur a view that is marked as the target, and the glass must
 * not be inside that view. So a screen has two layers: <GlassScene content={...}>
 * holds what gets blurred, and its children float over it.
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

export function GlassScene({ content, children }: { content: React.ReactNode; children: React.ReactNode }) {
  const target = useRef<React.ComponentRef<typeof View>>(null);
  return (
    <View style={styles.fill}>
      {/* Must stay before the glass: a BlurView looks up its target when it is created. */}
      <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>{content}</BlurTargetView>
      <TargetContext.Provider value={target}>{children}</TargetContext.Provider>
    </View>
  );
}

type Props = { style?: StyleProp<ViewStyle>; children?: React.ReactNode };

/** A piece of glass. The corner radius comes from `style`. */
export function Glass({ style, children }: Props) {
  const theme = useTheme();
  const target = useContext(TargetContext);
  const plain = useContext(PlainGlassContext);
  const blur = canBlur && !plain && target !== null;
  const { borderRadius } = StyleSheet.flatten(style) ?? {};
  const layer = [StyleSheet.absoluteFill, { borderRadius }];
  return (
    <View style={[styles.glass, { borderColor: theme.glassBorder }, style]}>
      {blur && (
        <BlurView
          blurTarget={target} blurMethod="dimezisBlurViewSdk31Plus" intensity={45} tint={theme.dark ? 'dark' : 'light'}
          pointerEvents="none" style={layer}
        />
      )}
      <View pointerEvents="none" style={[layer, { backgroundColor: blur ? theme.glass : theme.glassSolid }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  glass: { borderWidth: 1, boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
});
