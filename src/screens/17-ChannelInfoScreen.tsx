import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileHeader } from '../components/ProfileHeader';
import { ActionRow, Section, ToggleRow } from '../components/rows';
import { useApp, useChat } from '../state/AppContext';
import { formatNumber, plural } from '../utils/format';
import type { ScreenProps } from '../navigation/types';

export function ChannelInfoScreen({ navigation, route }: ScreenProps<'ChannelInfo'>) {
  const { chatId } = route.params;
  const { theme, dispatch } = useApp();
  const insets = useSafeAreaInsets();
  const chat = useChat(chatId);
  if (chat.type !== 'channel') return null;
  const openFeed = () => navigation.popTo('ChannelFeed', { chatId });

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>
      <ProfileHeader
        id={chat.id} name={chat.name} verified={!chat.owned} photo={chat.photo} subtitle={plural(chat.subscribers, 'subscriber')}
        actions={[
          { icon: 'message-text-outline', label: 'Open Feed', name: 'Open channel feed', onPress: openFeed },
          { icon: chat.muted ? 'bell-outline' : 'bell-off-outline', label: chat.muted ? 'Unmute' : 'Mute', name: 'Toggle notifications', onPress: () => dispatch({ type: 'toggleMute', chatId }) },
        ]}
      />
        <Section title="Info">
          <ActionRow label={chat.description || 'No description'} detail="Description" />
          <ActionRow label={chat.link} detail="Public link" />
          <ToggleRow label="Notifications" detail={chat.muted ? 'Off' : 'On'} value={!chat.muted} onChange={() => dispatch({ type: 'toggleMute', chatId })} />
        </Section>
        <Section>
          <ActionRow icon="account-multiple-outline" label="Subscribers" value={formatNumber(chat.subscribers)} />
          <ActionRow icon="message-text-outline" label="Back to Channel Feed" color={theme.accent} onPress={openFeed} />
        </Section>
      </ScrollView>
    </View>
  );
}
