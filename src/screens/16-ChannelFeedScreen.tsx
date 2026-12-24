import React, { useEffect, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader, HeaderMenu } from '../components/AppHeader';
import { Avatar } from '../components/Avatar';
import { ChannelPost } from '../components/ChannelPost';
import { Composer } from '../components/Composer';
import { ChatScene, ServicePill } from '../components/Conversation';
import { Glass } from '../components/Glass';
import { SERVICE } from '../data/sampleData';
import { useApp, useChat, useMessages } from '../state/AppContext';
import { formatDay, isSameDay, plural } from '../utils/format';
import type { ScreenProps } from '../navigation/types';

export function ChannelFeedScreen({ navigation, route }: ScreenProps<'ChannelFeed'>) {
  const { chatId, messageId } = route.params;
  const { theme, dispatch, sendMessage } = useApp();
  const insets = useSafeAreaInsets();
  const chat = useChat(chatId);
  const posts = useMessages(chatId);
  const newestFirst = useMemo(() => [...posts].reverse(), [posts]);
  useEffect(() => { dispatch({ type: 'openChat', chatId }); }, [chatId, dispatch]);
  if (chat.type !== 'channel') return null;

  const openInfo = () => navigation.navigate('ChannelInfo', { chatId });
  const toggleMute = () => dispatch({ type: 'toggleMute', chatId });

  const header = (
    <AppHeader
      floating title={chat.name} subtitle={plural(chat.subscribers, 'subscriber')}
      avatar={<Avatar id={chat.id} name={chat.name} photo={chat.photo} size={36} />}
      onPressTitle={openInfo} titleLabel={`${chat.name}, open channel information`}
      right={
        <HeaderMenu
          glass
          items={[
            { icon: 'information-outline', label: 'Channel info', onPress: openInfo },
            { icon: chat.muted ? 'volume-high' : 'volume-off', label: chat.muted ? 'Unmute' : 'Mute', onPress: toggleMute },
          ]}
        />
      }
    />
  );
  const footer = chat.owned ? (
    <Composer placeholder="Broadcast" onSend={(text) => sendMessage(chatId, text)} />
  ) : (
    <View style={{ paddingHorizontal: 12, paddingTop: 4, paddingBottom: insets.bottom + 8 }}>
      <Pressable onPress={toggleMute} accessibilityRole="button" android_ripple={{ color: theme.pressed }} style={styles.muteBar}>
        <Glass style={styles.muteGlass} />
        <Text style={[styles.muteText, { color: theme.accent }]}>{chat.muted ? 'Unmute' : 'Mute'}</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ChatScene header={header} footer={footer}>
        {(space) => (
          <FlatList
            data={newestFirst} inverted keyExtractor={(p) => p.id} contentContainerStyle={space} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
            renderItem={({ item, index }) => {
              const older = newestFirst[index + 1];
              return (
                <View>
                  {(!older || !isSameDay(older.time, item.time)) && <ServicePill>{formatDay(item.time)}</ServicePill>}
                  {item.senderId === SERVICE
                    ? <ServicePill>{item.text}</ServicePill>
                    : <ChannelPost post={item} channelName={chat.name} highlighted={item.id === messageId} />}
                </View>
              );
            }}
          />
        )}
      </ChatScene>
    </View>
  );
}

const styles = StyleSheet.create({
  muteBar: { height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  muteGlass: { ...StyleSheet.absoluteFill, borderRadius: 23 },
  muteText: { fontSize: 15, fontWeight: '600' },
});
