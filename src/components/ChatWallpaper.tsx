import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../state/AppContext';
import { Icon, IconName } from './Icon';

const doodles: IconName[] = [
  'coffee-outline', 'star-outline', 'music-note-outline', 'camera-outline', 'leaf', 'rocket-outline', 'heart-outline',
  'book-open-outline', 'umbrella-outline', 'cat', 'bike', 'weather-sunny', 'gift-outline', 'flower-outline',
];
const CELL = 62;

/** Gradient plus a faint doodle pattern behind every conversation. */
export const ChatWallpaper = memo(function ChatWallpaper({ height }: { height?: number }) {
  const theme = useTheme();
  const window = useSafeAreaFrame();
  const columns = Math.ceil(window.width / CELL) + 1;
  const rows = Math.ceil((height ?? window.height) / CELL) + 1;
  return (
    <View style={[StyleSheet.absoluteFill, styles.clip]} pointerEvents="none" importantForAccessibility="no-hide-descendants" aria-hidden>
      <LinearGradient colors={theme.wallpaper} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={{ opacity: theme.dark ? 0.045 : 0.1 }}>
        {Array.from({ length: rows * columns }, (_, i) => {
          const row = Math.floor(i / columns);
          const column = i % columns;
          return (
            <Icon
              key={i} name={doodles[(row * 5 + column * 3) % doodles.length]} size={27} color={theme.wallpaperPattern}
              style={{
                position: 'absolute', top: row * CELL + (column % 2) * 26 - 6, left: column * CELL - (row % 2) * 24,
                transform: [{ rotate: `${((row * 37 + column * 53) % 60) - 30}deg` }],
              }}
            />
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
