import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutRectangle, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { folders } from '../data/folders';
import { useApp, useTheme } from '../state/AppContext';
import { Glass } from './Glass';

type Props = {
  /** Place of the folder on screen. Between two whole numbers during a swipe. */
  position: Animated.Value;
  folder: number;
  onSelect: (folder: number) => void;
};

/** The glass bar with the chat folders. Its pill follows the lists below. */
export function FolderBar({ position, folder, onSelect }: Props) {
  const { theme, chats } = useApp();
  const bar = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [barWidth, setBarWidth] = useState(0);
  const [places, setPlaces] = useState<(LayoutRectangle | undefined)[]>([]);
  const selected = places[folder];

  // Keeps the selected folder in the middle, as far as the bar can scroll.
  useEffect(() => {
    if (selected && barWidth) bar.current?.scrollTo({ x: Math.max(0, selected.x + (selected.width - barWidth) / 2), animated: true });
  }, [barWidth, selected]);

  return (
    <Glass style={styles.bar}>
      <ScrollView
        ref={bar} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        <Pill position={position} places={places} />
        {folders.map((f, i) => (
          <FolderTab
            key={f.name} name={f.name} unread={chats.filter((c) => f.match(c) && c.unread > 0).length} selected={i === folder} onPress={() => onSelect(i)}
            on={position.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [0, 1, 0], extrapolate: 'clamp' })}
            onPlace={(place) => setPlaces((list) => { const next = [...list]; next[i] = place; return next; })}
            color={theme.muted} countColor={theme.badgeMuted}
          />
        ))}
      </ScrollView>
    </Glass>
  );
}

/**
 * The selected background. Only its transforms are animated, so it cannot change its width.
 * Instead two long rounded shapes overlap: the outer one ends where the pill ends, the
 * inner one starts where the pill starts, and only the part inside both is visible.
 */
function Pill({ position, places }: { position: Animated.Value; places: (LayoutRectangle | undefined)[] }) {
  const theme = useTheme();
  const known = folders.map((_, i) => places[i]);
  if (!known.every((place) => place !== undefined)) return null;
  const length = Math.max(...known.map((place) => place.width)) + 40;
  const follow = (value: (place: LayoutRectangle) => number) =>
    position.interpolate({ inputRange: known.map((_, i) => i), outputRange: known.map(value), extrapolate: 'clamp' });
  return (
    <Animated.View pointerEvents="none" style={[styles.pill, styles.clip, { width: length, transform: [{ translateX: follow((p) => p.x + p.width - length) }] }]}>
      <Animated.View testID="folder-pill" style={[styles.pillPart, { width: length, backgroundColor: theme.selected, transform: [{ translateX: follow((p) => length - p.width) }] }]} />
    </Animated.View>
  );
}

type TabProps = {
  name: string;
  unread: number;
  selected: boolean;
  onPress: () => void;
  /** 1 while this folder is on screen, 0 while it is not. */
  on: Animated.AnimatedInterpolation<number>;
  onPlace: (place: LayoutRectangle) => void;
  color: string;
  countColor: string;
};

/** The accent colored copy lies over the gray one and fades in. */
function FolderTab({ name, unread, selected, onPress, on, onPlace, color, countColor }: TabProps) {
  const theme = useTheme();
  const look = (textColor: string, badgeColor: string) => (
    <>
      <Text style={[styles.name, { color: textColor }]}>{name}</Text>
      {unread > 0 && (
        <View style={[styles.count, { backgroundColor: badgeColor }]}><Text allowFontScaling={false} style={styles.countText}>{unread}</Text></View>
      )}
    </>
  );
  return (
    <Pressable
      onPress={onPress} onLayout={(e) => onPlace(e.nativeEvent.layout)}
      accessibilityRole="tab" accessibilityLabel={`${name} folder`} accessibilityState={{ selected }} aria-selected={selected}
    >
      <Animated.View style={[styles.tab, { opacity: on.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>{look(color, countColor)}</Animated.View>
      <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.tab, StyleSheet.absoluteFill, { opacity: on }]}>
        {look(theme.accent, theme.accent)}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { height: 42, marginHorizontal: 12, borderRadius: 21, overflow: 'hidden' },
  row: { padding: 4, gap: 2 },
  pill: { position: 'absolute', top: 4, left: 0, height: 32, borderRadius: 16 },
  clip: { overflow: 'hidden' },
  pillPart: { height: 32, borderRadius: 16 },
  tab: { height: 32, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13 },
  name: { fontSize: 15, fontWeight: '600' },
  count: { minWidth: 20, height: 19, borderRadius: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  countText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },
});
