import React, { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { LineInput, PhotoPlaceholder, PrimaryButton } from '../components/form';
import { Section } from '../components/rows';
import { useApp } from '../state/AppContext';
import { useKeyboardVisible } from '../utils/useKeyboardVisible';
import type { ScreenProps } from '../navigation/types';

export function NewChannelScreen({ navigation }: ScreenProps<'NewChannel'>) {
  const { theme, createChannel } = useApp();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const trimmed = name.trim();

  const create = () => {
    const chatId = createChannel(trimmed, description.trim());
    navigation.reset({ index: 1, routes: [{ name: 'Main' }, { name: 'ChannelFeed', params: { chatId } }] });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <AppHeader title="New Channel" background={theme.backdrop} />
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <Section footer="People will see this description on the channel information screen.">
          <View style={styles.nameRow}>
            <PhotoPlaceholder name={name} label="Channel image placeholder" />
            <LineInput label="Channel name" value={name} onChangeText={setName} maxLength={40} autoFocus style={styles.input} />
          </View>
          <View style={styles.description}>
            <LineInput label="Description" value={description} onChangeText={setDescription} maxLength={255} multiline />
          </View>
        </Section>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: (keyboardVisible ? 0 : insets.bottom) + 10 }]}>
        <PrimaryButton label="Create Channel" onPress={create} disabled={!trimmed} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 },
  input: { flex: 1 },
  description: { paddingHorizontal: 18, paddingBottom: 20 },
  bottom: { paddingHorizontal: 16, paddingTop: 10 },
});
