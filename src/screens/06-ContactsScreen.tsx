import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader, HEADER_HEIGHT, HeaderButton, HeaderPill } from '../components/AppHeader';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { GlassScene } from '../components/Glass';
import { useNotice } from '../components/Notice';
import { ActionRow, Fab, PersonRow, Section } from '../components/rows';
import { contacts } from '../data/sampleData';
import { useTheme } from '../state/AppContext';

export const sortedContacts = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
const byLastSeen = [...sortedContacts].sort((a, b) => a.minutesAway - b.minutesAway);

export function ContactsScreen() {
  const navigation = useNavigation();
  const theme = useTheme();
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const [byName, setByName] = useState(true);

  const content = (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + HEADER_HEIGHT + 8, paddingBottom: insets.bottom + TAB_BAR_SPACE + 8 }}>
      <Section>
        <ActionRow icon="account-plus" tile="#2199F0" label="Invite Friends" onPress={notice} />
        <ActionRow icon="phone" tile="#3DBB4B" label="Recent Calls" onPress={notice} />
      </Section>
      <Section title={byName ? 'Sorted by name' : 'Sorted by last seen time'}>
        {(byName ? sortedContacts : byLastSeen).map((contact) => (
          <PersonRow key={contact.id} contact={contact} onPress={() => navigation.navigate('PrivateChat', { chatId: contact.id })} />
        ))}
      </Section>
    </ScrollView>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <GlassScene color={theme.backdrop} content={content}>
        <AppHeader
          fade title="Contacts" background={theme.backdrop}
          right={
            <HeaderPill>
              <HeaderButton icon="magnify" label="Search contacts" onPress={() => navigation.navigate('GlobalSearch')} />
              <HeaderButton
                icon={byName ? 'sort-alphabetical-ascending' : 'sort-clock-descending-outline'}
                label={byName ? 'Sort by last seen time' : 'Sort by name'} onPress={() => setByName((v) => !v)}
              />
            </HeaderPill>
          }
        />
        <Fab icon="account-plus" label="Add contact" onPress={notice} style={{ position: 'absolute', right: 20, bottom: insets.bottom + TAB_BAR_SPACE - 4 }} />
      </GlassScene>
    </View>
  );
}
