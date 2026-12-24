import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { peerColor } from '../theme/theme';
import { initials } from '../utils/format';

type Props = {
  /** Decides the color, so the same person keeps it on every screen. */
  id: string;
  name: string;
  photo?: ImageSourcePropType;
  size?: number;
};

/** Round photo, or colored initials when there is no photo. */
export function Avatar({ id, name, photo, size = 54 }: Props) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (photo) return <Image source={photo} style={round} />;
  return (
    <LinearGradient colors={peerColor(id).avatar} style={[round, styles.center]}>
      <Text allowFontScaling={false} style={[styles.letters, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  letters: { color: '#FFFFFF', fontWeight: '600' },
});
