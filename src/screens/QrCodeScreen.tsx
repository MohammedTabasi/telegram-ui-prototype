import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, BackHandler, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { SystemBars } from '../components/SystemBars';
import { currentUser } from '../data/sampleData';
import type { ScreenProps } from '../navigation/types';

/** Decoration in the style of a QR code. It holds no data and cannot be scanned. */
const cells = [
  '............#............',
  '........##.##.###........',
  '.........##..##.#........',
  '........##.#.###.........',
  '.........###.##..........',
  '........##..##...........',
  '..........##.##..........',
  '........#.#.#............',
  '#.####.###.#######..#####',
  '####...##.......#.#..###.',
  '##.#.#.##........#.......',
  '##.#.#..#.........###..#.',
  '##..#.#.#........#####.##',
  '##.#.###........###..#..#',
  '.####..##................',
  '...######........#....##.',
  '.########.#..#.##.#..####',
  '........###...##....#####',
  '........#.#..####..##.##.',
  '..........##..#.#...#...#',
  '..........#..###.####..##',
  '............#.#..####.#.#',
  '..........##.#...###.###.',
  '........###....###..#..##',
  '........##.#.##...#.##.##',
];
const SIZE = cells.length;

/** One line through every pair of neighbors, and a dot for a single cell. Round ends join them. */
const pattern = cells.flatMap((row, y) => Array.from(row, (cell, x) => {
  if (cell !== '#') return '';
  const right = row[x + 1] === '#' ? 'h1' : '';
  const down = cells[y + 1]?.[x] === '#' ? 'v1' : '';
  const start = `M${x + 0.5} ${y + 0.5}`;
  return `${start}${right || 'h0.01'}${down && start + down}`;
})).join('');

/** The username card, opened from Settings and Profile. Not one of the 20 required screens. */
export function QrCodeScreen({ navigation }: ScreenProps<'QrCode'>) {
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const shown = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  useEffect(() => {
    Animated.timing(shown, { toValue: 1, duration: 250, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [shown]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(shown, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => navigation.goBack());
  }, [navigation, shown]);

  // Android Back plays the same closing animation.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => subscription.remove();
  }, [close]);

  return (
    <Animated.View style={[styles.page, { opacity: shown, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] }]}>
      <SystemBars dark color="#0D0D0E" />
      <LinearGradient colors={['#0D0D0E', '#1E1E20', '#0D0D0E']} style={StyleSheet.absoluteFill} />
      <View style={[styles.row, { top: insets.top + 6 }]}>
        <Tool icon="close" label="Close" onPress={close} />
        <Pressable onPress={notice} accessibilityRole="button" style={[styles.tool, styles.scan]}>
          <Icon name="qrcode-scan" size={18} color="#FFFFFF" />
          <Text style={styles.scanText}>Scan QR</Text>
        </Pressable>
      </View>

      <View style={styles.card} accessible accessibilityLabel={`QR code of @${currentUser.username}`}>
        <View>
          <Svg width={200} height={200} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <Path d={pattern} stroke="#000000" strokeWidth={0.92} strokeLinecap="round" fill="none" />
            {[[0, 0], [SIZE - 7, 0], [0, SIZE - 7]].map(([x, y]) => (
              <React.Fragment key={`${x}-${y}`}>
                <Rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.9} stroke="#000000" strokeWidth={1} fill="none" />
                <Rect x={x + 2} y={y + 2} width={3} height={3} rx={1} fill="#000000" />
              </React.Fragment>
            ))}
          </Svg>
          <View style={styles.logoPlace}>
            {/* The plane in the logo is transparent, so the white circle shows through it. */}
            <View style={styles.logoBack}><Image source={require('../../assets/logo-qr.png')} style={styles.logo} /></View>
          </View>
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.username}>@{currentUser.username}</Text>
      </View>

      <View style={[styles.row, { bottom: insets.bottom + 18 }]}>
        <Tool icon="share-outline" label="Share" onPress={notice} />
        <View style={[styles.tool, styles.group]}>
          {([['brush-outline', 'Change style'], ['emoticon-outline', 'Add emoji'], ['gift-outline', 'Send a gift']] as [IconName, string][]).map(([icon, label]) => (
            <Pressable key={icon} onPress={notice} accessibilityRole="button" accessibilityLabel={label} style={styles.inGroup}>
              <Icon name={icon} size={22} color="#FFFFFF" />
            </Pressable>
          ))}
        </View>
        <Tool icon="download-outline" label="Save" onPress={notice} />
      </View>
    </Animated.View>
  );
}

/** Round button. This page is dark in both themes, so it has its own colors. */
function Tool({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.tool}>
      <Icon name={icon} size={23} color="#FFFFFF" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0D0D0E' },
  row: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  tool: {
    width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#29292B', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
  },
  scan: { width: 'auto', flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
  scanText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  group: { width: 'auto', flexDirection: 'row', paddingHorizontal: 4 },
  inGroup: { width: 46, height: 44, alignItems: 'center', justifyContent: 'center' },
  card: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 34, paddingHorizontal: 44, paddingTop: 42, paddingBottom: 24, gap: 16 },
  logoPlace: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  logoBack: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 46, height: 46 },
  username: { color: '#000000', fontSize: 23, fontWeight: '800', maxWidth: 210 },
});
