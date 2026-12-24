import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../state/AppContext';
import { useKeyboardVisible } from '../utils/useKeyboardVisible';
import { Icon } from './Icon';

// A browser text area starts with two lines; Android starts with one.
const webRows = Platform.OS === 'web' ? { rows: 1 } : null;

type Props = { placeholder?: string; onSend: (text: string) => void };

/** Floating message input. The send button appears only when there is text to send. */
export function Composer({ placeholder = 'Message', onSend }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const [draft, setDraft] = useState('');
  const canSend = draft.trim().length > 0;

  const send = () => {
    if (!canSend) return;
    onSend(draft.trim());
    setDraft('');
  };

  return (
    <View style={[styles.bar, { paddingBottom: (keyboardVisible ? 0 : insets.bottom) + 8 }]}>
      <View style={[styles.pill, { backgroundColor: theme.glass, borderColor: theme.glassBorder }]}>
        <Pressable style={styles.icon} onPress={() => setDraft((d) => `${d}🙂`)} accessibilityRole="button" accessibilityLabel="Add emoji">
          <Icon name="emoticon-outline" size={25} color={theme.icon} />
        </Pressable>
        <TextInput
          {...webRows} value={draft} onChangeText={setDraft} multiline placeholder={placeholder} placeholderTextColor={theme.muted}
          accessibilityLabel={placeholder} cursorColor={theme.accent} style={[styles.input, { color: theme.text }]}
        />
        {/* Attachments and voice messages are outside the project scope: icons only. */}
        {!canSend && <View style={styles.icon}><Icon name="paperclip" size={24} color={theme.icon} style={styles.clip} /></View>}
      </View>
      {canSend ? (
        <Pressable style={[styles.round, { backgroundColor: theme.accent, borderColor: theme.accent }]} onPress={send} accessibilityRole="button" accessibilityLabel="Send message">
          <Icon name="arrow-up" size={26} color="#FFFFFF" />
        </Pressable>
      ) : (
        <View style={[styles.round, { backgroundColor: theme.glass, borderColor: theme.glassBorder }]}>
          <Icon name="microphone-outline" size={25} color={theme.icon} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 10, paddingTop: 4, gap: 8 },
  pill: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', borderRadius: 24, borderWidth: 1, boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
  round: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
  icon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minHeight: 46, maxHeight: 130, fontSize: 17, paddingTop: 11, paddingBottom: 11, paddingHorizontal: 0, outlineWidth: 0, outlineStyle: 'solid' },
  clip: { transform: [{ rotate: '-45deg' }] },
});
