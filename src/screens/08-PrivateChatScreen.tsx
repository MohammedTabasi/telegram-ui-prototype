import React from 'react';
import { View } from 'react-native';
import { AppHeader, HeaderMenu } from '../components/AppHeader';
import { Avatar } from '../components/Avatar';
import { Conversation } from '../components/Conversation';
import { getContact, useApp, useChat } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';

export function PrivateChatScreen({ navigation, route }: ScreenProps<'PrivateChat'>) {
  const { chatId, messageId } = route.params;
  const { theme, dispatch } = useApp();
  const { muted } = useChat(chatId);
  const contact = getContact(chatId);
  const openProfile = () => navigation.navigate('ContactProfile', { contactId: contact.id });

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Conversation
        chatId={chatId} highlightId={messageId}
        header={
          <AppHeader
            floating title={contact.name} subtitle={contact.status} highlightSubtitle={contact.status === 'online'}
            avatar={<Avatar id={contact.id} name={contact.name} photo={contact.photo} size={36} />}
            onPressTitle={openProfile} titleLabel={`${contact.name}, open profile`}
            right={
              <HeaderMenu
                glass
                items={[
                  { icon: 'account-outline', label: 'View profile', onPress: openProfile },
                  { icon: 'image-multiple-outline', label: 'Shared media', onPress: () => navigation.navigate('SharedMedia', { chatId }) },
                  { icon: muted ? 'volume-high' : 'volume-off', label: muted ? 'Unmute' : 'Mute', onPress: () => dispatch({ type: 'toggleMute', chatId }) },
                ]}
              />
            }
          />
        }
      />
    </View>
  );
}
