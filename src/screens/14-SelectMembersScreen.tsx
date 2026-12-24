import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { Avatar } from '../components/Avatar';
import { PrimaryButton } from '../components/form';
import { Icon } from '../components/Icon';
import { PersonRow } from '../components/rows';
import { getContact, useTheme } from '../state/AppContext';
import { useKeyboardVisible } from '../utils/useKeyboardVisible';
import type { ScreenProps } from '../navigation/types';
import { sortedContacts } from './06-ContactsScreen';

export function SelectMembersScreen({ navigation }: ScreenProps<'SelectMembers'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const matches = sortedContacts.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  const toggle = (id: string) => {
    setSelected((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
    setQuery('');
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: theme.background }}>
      <AppHeader title="New Group" subtitle={`${selected.length} of ${sortedContacts.length} selected`} />
      {selected.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.chipBar} contentContainerStyle={styles.chips}>
          {selected.map((id) => {
            const { name, photo } = getContact(id);
            return (
              <Pressable key={id} onPress={() => toggle(id)} accessibilityRole="button" accessibilityLabel={`Remove ${name}`} style={[styles.chip, { backgroundColor: theme.pressed }]}>
                <Avatar id={id} name={name} photo={photo} size={32} />
                <Text style={[styles.chipText, { color: theme.text }]}>{name.split(' ')[0]}</Text>
                <Icon name="close" size={16} color={theme.muted} />
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <TextInput
        value={query} onChangeText={setQuery} placeholder="Who would you like to add?" placeholderTextColor={theme.muted}
        accessibilityLabel="Search contacts" cursorColor={theme.accent} style={[styles.search, { color: theme.text, borderBottomColor: theme.divider }]}
      />
      <FlatList
        data={matches} keyExtractor={(c) => c.id} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}
        renderItem={({ item }) => <PersonRow contact={item} selected={selected.includes(item.id)} onPress={() => toggle(item.id)} />}
        ListEmptyComponent={<Text style={[styles.none, { color: theme.muted }]}>No contacts found</Text>}
      />
      <View style={[styles.bottom, { paddingBottom: (keyboardVisible ? 0 : insets.bottom) + 10 }]}>
        <PrimaryButton label="Next" disabled={selected.length === 0} onPress={() => navigation.navigate('GroupDetails', { memberIds: selected })} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  chipBar: { flexGrow: 0, flexShrink: 0 },
  chips: { gap: 8, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 32, borderRadius: 16, paddingRight: 9 },
  chipText: { fontSize: 14.5 },
  search: { fontSize: 16.5, height: 52, paddingHorizontal: 18, borderBottomWidth: StyleSheet.hairlineWidth, outlineWidth: 0, outlineStyle: 'solid' },
  list: { paddingVertical: 6 },
  none: { textAlign: 'center', marginTop: 40, fontSize: 16 },
  bottom: { paddingHorizontal: 16, paddingTop: 10 },
});
