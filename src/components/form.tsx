/** Small form pieces used by sign-in, New Group and New Channel. */
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../state/AppContext';
import { peerColor } from '../theme/theme';
import { initials } from '../utils/format';
import { Icon } from './Icon';
import { useNotice } from './Notice';

export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }}
      android_ripple={{ color: 'rgba(255,255,255,0.25)' }} style={[styles.primary, { backgroundColor: theme.accent, opacity: disabled ? 0.45 : 1 }]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

/** Underlined field in the accent color. */
export function LineInput({ label, style, ...props }: TextInputProps & { label: string }) {
  const theme = useTheme();
  return (
    <TextInput
      accessibilityLabel={label} placeholder={label} placeholderTextColor={theme.muted} cursorColor={theme.accent}
      style={[styles.line, { color: theme.text, borderBottomColor: theme.accent }, style]} {...props}
    />
  );
}

/** Camera circle that turns into initials while the user types a name. */
export function PhotoPlaceholder({ name, label }: { name: string; label: string }) {
  const theme = useTheme();
  const notice = useNotice();
  const empty = !name.trim();
  return (
    <Pressable onPress={notice} accessibilityRole="button" accessibilityLabel={label}>
      <LinearGradient colors={empty ? [theme.accent, theme.accent] : peerColor(name).avatar} style={styles.photo}>
        {empty ? <Icon name="camera-plus" size={28} color="#FFFFFF" /> : <Text style={styles.photoText}>{initials(name)}</Text>}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  primaryText: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '600' },
  line: { fontSize: 17.5, paddingVertical: 9, paddingHorizontal: 0, borderBottomWidth: 2, outlineWidth: 0, outlineStyle: 'solid' },
  photo: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center' },
  photoText: { color: '#FFFFFF', fontSize: 24, fontWeight: '600' },
});
