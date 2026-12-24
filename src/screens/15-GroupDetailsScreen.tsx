import React, { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { LineInput, PhotoPlaceholder, PrimaryButton } from '../components/form';
import { PersonRow, Section } from '../components/rows';
import { getContact, useApp } from '../state/AppContext';
import { plural } from '../utils/format';
import { useKeyboardVisible } from '../utils/useKeyboardVisible';
import type { ScreenProps } from '../navigation/types';

export function GroupDetailsScreen({ navigation, route }: ScreenProps<'GroupDetails'>) {
  const { memberIds } = route.params;
  const { theme, createGroup } = useApp();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const [name, setName] = useState('');
  const trimmed = name.trim();

  const create = () => {
    if (!trimmed) return;
    const chatId = createGroup(trimmed, memberIds);
    // Drop the creation steps: Back from the new group opens the chat list.
    navigation.reset({ index: 1, routes: [{ name: 'Main' }, { name: 'GroupChat', params: { chatId } }] });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <AppHeader title="New Group" background={theme.backdrop} />
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <Section>
          <View style={styles.nameRow}>
            <PhotoPlaceholder name={name} label="Group photo placeholder" />
            <LineInput label="Enter group name" value={name} onChangeText={setName} maxLength={40} autoFocus onSubmitEditing={create} style={styles.input} />
          </View>
        </Section>
        <Section title={`${plural(memberIds.length, 'member')} selected`}>
          {memberIds.map((id) => <PersonRow key={id} contact={getContact(id)} />)}
        </Section>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: (keyboardVisible ? 0 : insets.bottom) + 10 }]}>
        <PrimaryButton label="Create" onPress={create} disabled={!trimmed} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 },
  input: { flex: 1 },
  bottom: { paddingHorizontal: 16, paddingTop: 10 },
});
