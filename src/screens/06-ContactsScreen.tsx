import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { Icon } from '../components/Icon';
import { PersonRow } from '../components/rows';
import { contacts } from '../data/sampleData';
import { useTheme } from '../state/AppContext';

export const sortedContacts = [...contacts].sort((a, b) => a.name.localeCompare(b.name));

export function ContactsScreen() {
  const navigation = useNavigation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AppHeader title="Contacts" left={<View style={{ width: 8 }} />} />
      <FlatList
        data={sortedContacts} keyExtractor={(c) => c.id} contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}
        ListHeaderComponent={
          <Pressable
            onPress={() => navigation.navigate('GlobalSearch')} accessibilityRole="search" accessibilityLabel="Search Contacts"
            style={[styles.search, { backgroundColor: theme.field }]}
          >
            <Icon name="magnify" size={23} color={theme.muted} />
            <Text style={{ color: theme.muted, fontSize: 16 }}>Search Contacts</Text>
          </Pressable>
        }
        renderItem={({ item, index }) => {
          const letter = item.name[0];
          const first = sortedContacts[index - 1]?.name[0] !== letter;
          return (
            <PersonRow contact={item} letter={first ? letter : ''} onPress={() => navigation.navigate('PrivateChat', { chatId: item.id })} />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { height: 42, marginHorizontal: 12, marginBottom: 8, borderRadius: 21, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 16 },
});
