import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileHeader } from '../components/ProfileHeader';
import { ActionRow, PersonRow, Section, ToggleRow } from '../components/rows';
import { currentUser, ME } from '../data/sampleData';
import { getContact, getShared, useApp, useChat } from '../state/AppContext';
import { plural } from '../utils/format';
import type { ScreenProps } from '../navigation/types';

export function GroupInfoScreen({ navigation, route }: ScreenProps<'GroupInfo'>) {
  const { chatId } = route.params;
  const { theme, dispatch } = useApp();
  const insets = useSafeAreaInsets();
  const chat = useChat(chatId);
  if (chat.type !== 'group') return null;

  const { media, files, links } = getShared(chatId);
  const count = plural(chat.memberIds.length + 1, 'member');
  const me = { id: ME, name: currentUser.name, status: 'online', photo: currentUser.photo };
  // Administrator first, then everyone else.
  const members = [me, ...chat.memberIds.map(getContact)].sort((a, b) => Number(b.id === chat.adminId) - Number(a.id === chat.adminId));

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>
      <ProfileHeader
        id={chat.id} name={chat.name} photo={chat.photo} subtitle={count}
        actions={[
          { icon: 'message-text-outline', label: 'Message', name: 'Back to group chat', onPress: () => navigation.popTo('GroupChat', { chatId }) },
          { icon: chat.muted ? 'bell-outline' : 'bell-off-outline', label: chat.muted ? 'Unmute' : 'Mute', name: 'Toggle notifications', onPress: () => dispatch({ type: 'toggleMute', chatId }) },
          { icon: 'image-multiple-outline', label: 'Media', name: 'Open shared media', onPress: () => navigation.navigate('SharedMedia', { chatId }) },
        ]}
      />
        <Section title="Info">
          <ActionRow label={chat.description} detail="Description" />
          <ToggleRow label="Notifications" detail={chat.muted ? 'Off' : 'On'} value={!chat.muted} onChange={() => dispatch({ type: 'toggleMute', chatId })} />
        </Section>
        <Section>
          <ActionRow
            icon="image-multiple-outline" label="Shared Media" value={String(media.length + files.length + links.length)}
            onPress={() => navigation.navigate('SharedMedia', { chatId })}
          />
        </Section>
        <Section title={count}>
          {members.map((member) => (
            <PersonRow
              key={member.id} contact={member} tag={member.id === chat.adminId ? 'admin' : undefined}
              onPress={member.id === ME ? undefined : () => navigation.navigate('ContactProfile', { contactId: member.id })}
            />
          ))}
        </Section>
      </ScrollView>
    </View>
  );
}
