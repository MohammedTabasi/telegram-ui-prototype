import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileHeader } from '../components/ProfileHeader';
import { ActionRow, Section, ToggleRow } from '../components/rows';
import { getContact, getShared, useApp, useChat } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';

export function ContactProfileScreen({ navigation, route }: ScreenProps<'ContactProfile'>) {
  const { theme, dispatch } = useApp();
  const insets = useSafeAreaInsets();
  const contact = getContact(route.params.contactId);
  const chatId = contact.id;
  const { muted } = useChat(chatId);
  const { media, files, links } = getShared(chatId);
  // popTo() goes back to the open conversation instead of stacking a second copy.
  const openChat = () => navigation.popTo('PrivateChat', { chatId });

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>
      <ProfileHeader
        id={contact.id} name={contact.name} photo={contact.photo} subtitle={contact.status}
        actions={[
          { icon: 'message-text-outline', label: 'Message', name: 'Send message', onPress: openChat },
          { icon: muted ? 'bell-outline' : 'bell-off-outline', label: muted ? 'Unmute' : 'Mute', name: 'Toggle notifications', onPress: () => dispatch({ type: 'toggleMute', chatId }) },
          { icon: 'image-multiple-outline', label: 'Media', name: 'Open shared media', onPress: () => navigation.navigate('SharedMedia', { chatId }) },
        ]}
      />
        <Section title="Info">
          <ActionRow label={contact.phone} detail="Mobile" />
          <ActionRow label={contact.bio} detail="Bio" />
          <ActionRow label={`@${contact.username}`} detail="Username" />
          <ToggleRow
            label="Notifications" detail={muted ? 'Off' : 'On'} value={!muted}
            onChange={() => dispatch({ type: 'toggleMute', chatId })}
          />
        </Section>
        <Section>
          <ActionRow
            icon="image-multiple-outline" label="Shared Media" value={String(media.length + files.length + links.length)}
            onPress={() => navigation.navigate('SharedMedia', { chatId })}
          />
          <ActionRow icon="message-text-outline" label="Back to Conversation" color={theme.accent} onPress={openChat} />
        </Section>
      </ScrollView>
    </View>
  );
}
