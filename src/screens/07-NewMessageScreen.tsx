import React from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { ActionRow, ListLabel, PersonRow } from '../components/rows';
import { useTheme } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';
import { sortedContacts } from './06-ContactsScreen';

export function NewMessageScreen({ navigation }: ScreenProps<'NewMessage'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AppHeader title="New Message" />
      <FlatList
        data={sortedContacts} keyExtractor={(c) => c.id} contentContainerStyle={{ paddingBottom: insets.bottom + 6 }}
        ListHeaderComponent={
          <>
            <ActionRow icon="account-multiple-outline" label="New Group" onPress={() => navigation.navigate('SelectMembers')} />
            <ActionRow icon="bullhorn-outline" label="New Channel" onPress={() => navigation.navigate('NewChannel')} />
            <ListLabel>Contacts</ListLabel>
          </>
        }
        // replace(): Back from the chat should return to the chat list, not to this screen.
        renderItem={({ item }) => <PersonRow contact={item} onPress={() => navigation.replace('PrivateChat', { chatId: item.id })} />}
      />
    </View>
  );
}
