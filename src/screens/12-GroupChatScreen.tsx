import React from 'react';
import { View } from 'react-native';
import { AppHeader, HeaderMenu } from '../components/AppHeader';
import { Avatar } from '../components/Avatar';
import { Conversation } from '../components/Conversation';
import { useApp, useChat } from '../state/AppContext';
import { plural } from '../utils/format';
import type { ScreenProps } from '../navigation/types';

export function GroupChatScreen({ navigation, route }: ScreenProps<'GroupChat'>) {
  const { chatId, messageId } = route.params;
  const { theme, dispatch } = useApp();
  const chat = useChat(chatId);
  if (chat.type !== 'group') return null;
  const openInfo = () => navigation.navigate('GroupInfo', { chatId });

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Conversation
        chatId={chatId} isGroup highlightId={messageId}
        header={
          <AppHeader
            floating title={chat.name} subtitle={plural(chat.memberIds.length + 1, 'member')}
            avatar={<Avatar id={chat.id} name={chat.name} photo={chat.photo} size={36} />}
            onPressTitle={openInfo} titleLabel={`${chat.name}, open group information`}
            right={
              <HeaderMenu
                glass
                items={[
                  { icon: 'information-outline', label: 'Group info', onPress: openInfo },
                  { icon: 'image-multiple-outline', label: 'Shared media', onPress: () => navigation.navigate('SharedMedia', { chatId }) },
                  { icon: chat.muted ? 'volume-high' : 'volume-off', label: chat.muted ? 'Unmute' : 'Mute', onPress: () => dispatch({ type: 'toggleMute', chatId }) },
                ]}
              />
            }
          />
        }
      />
    </View>
  );
}
