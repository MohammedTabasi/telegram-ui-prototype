import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Icon';
import { DEMO_CODE } from '../data/sampleData';
import { useTheme } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';

export function VerificationCodeScreen({ navigation, route }: ScreenProps<'VerificationCode'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [code, setCode] = useState('');
  const complete = code.length === DEMO_CODE.length;
  const wrong = complete && code !== DEMO_CODE;

  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, DEMO_CODE.length);
    setCode(digits);
    // reset() removes the sign-in screens, so Back on the chat list does not return here.
    if (digits === DEMO_CODE) navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top + 6 }]}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Pressable onPress={() => navigation.goBack()} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back">
        <Icon name="arrow-left" size={24} color={theme.icon} />
      </Pressable>
      <View style={[styles.badge, { backgroundColor: `${theme.accent}22` }]}>
        <Icon name="message-lock-outline" size={42} color={theme.accent} />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>Enter code</Text>
      <Text style={[styles.help, { color: theme.muted }]}>
        We sent a code to <Text style={[styles.phone, { color: theme.text }]}>{route.params.phone}</Text>
      </Text>
      <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" style={styles.edit}>
        <Text style={[styles.editText, { color: theme.accent }]}>Edit number</Text>
      </Pressable>

      <Pressable style={styles.boxes} onPress={() => input.current?.focus()}>
        {Array.from(DEMO_CODE, (_, i) => {
          const active = i === Math.min(code.length, DEMO_CODE.length - 1);
          const color = wrong ? theme.danger : active ? theme.accent : theme.dark ? '#3A3A3A' : '#D5DADE';
          return (
            <View key={i} style={[styles.box, { borderColor: color, borderWidth: active || wrong ? 2 : 1 }]}>
              <Text style={[styles.digit, { color: wrong ? theme.danger : theme.text }]}>{code[i] ?? ''}</Text>
            </View>
          );
        })}
        {/* One invisible input covers the boxes, so typing, deleting and pasting all work. */}
        <TextInput
          ref={input} value={code} onChangeText={change} keyboardType="number-pad" autoFocus caretHidden
          accessibilityLabel="Verification code" style={styles.hidden}
        />
      </Pressable>
      <Text style={[styles.message, { color: wrong ? theme.danger : theme.muted }]}>
        {wrong ? 'Wrong code. Delete it and try again.' : `Simulated sign-in: the demo code is ${DEMO_CODE}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 24, alignItems: 'center' },
  back: { width: 46, height: 46, justifyContent: 'center', alignSelf: 'flex-start' },
  badge: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', marginTop: 20, marginBottom: 20 },
  title: { fontSize: 23, fontWeight: '600' },
  help: { fontSize: 15.5, marginTop: 10, textAlign: 'center' },
  phone: { fontWeight: '600' },
  edit: { padding: 10 },
  editText: { fontSize: 15.5, fontWeight: '600' },
  boxes: { flexDirection: 'row', gap: 10, marginTop: 18 },
  box: { width: 46, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 24, fontWeight: '600' },
  hidden: { ...StyleSheet.absoluteFill, opacity: 0.01, fontSize: 1, outlineWidth: 0, outlineStyle: 'solid' },
  message: { marginTop: 22, fontSize: 14.5, textAlign: 'center' },
});
