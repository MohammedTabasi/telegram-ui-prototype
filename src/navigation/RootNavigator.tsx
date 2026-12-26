import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { WelcomeScreen } from '../screens/01-WelcomeScreen';
import { PhoneNumberScreen } from '../screens/02-PhoneNumberScreen';
import { VerificationCodeScreen } from '../screens/03-VerificationCodeScreen';
import { MainScreen } from '../screens/MainScreen';
import { GlobalSearchScreen } from '../screens/05-GlobalSearchScreen';
import { NewMessageScreen } from '../screens/07-NewMessageScreen';
import { PrivateChatScreen } from '../screens/08-PrivateChatScreen';
import { ContactProfileScreen } from '../screens/09-ContactProfileScreen';
import { SharedMediaScreen } from '../screens/10-SharedMediaScreen';
import { MediaViewerScreen } from '../screens/11-MediaViewerScreen';
import { GroupChatScreen } from '../screens/12-GroupChatScreen';
import { GroupInfoScreen } from '../screens/13-GroupInfoScreen';
import { SelectMembersScreen } from '../screens/14-SelectMembersScreen';
import { GroupDetailsScreen } from '../screens/15-GroupDetailsScreen';
import { ChannelFeedScreen } from '../screens/16-ChannelFeedScreen';
import { ChannelInfoScreen } from '../screens/17-ChannelInfoScreen';
import { NewChannelScreen } from '../screens/18-NewChannelScreen';
import { ChatAppearanceScreen } from '../screens/20-ChatAppearanceScreen';
import { QrCodeScreen } from '../screens/QrCodeScreen';
import { StoryScreen } from '../screens/StoryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** The app stack. Each screen draws its own top bar. */
export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="PhoneNumber" component={PhoneNumberScreen} />
      <Stack.Screen name="VerificationCode" component={VerificationCodeScreen} />
      {/* Screens 4, 6 and 19 are pages of the bottom bar inside MainScreen. */}
      <Stack.Screen name="Main" component={MainScreen} />
      <Stack.Screen name="GlobalSearch" component={GlobalSearchScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="NewMessage" component={NewMessageScreen} />
      <Stack.Screen name="PrivateChat" component={PrivateChatScreen} />
      <Stack.Screen name="ContactProfile" component={ContactProfileScreen} />
      <Stack.Screen name="SharedMedia" component={SharedMediaScreen} />
      <Stack.Screen name="MediaViewer" component={MediaViewerScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="GroupChat" component={GroupChatScreen} />
      <Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
      <Stack.Screen name="SelectMembers" component={SelectMembersScreen} />
      <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
      <Stack.Screen name="ChannelFeed" component={ChannelFeedScreen} />
      <Stack.Screen name="ChannelInfo" component={ChannelInfoScreen} />
      <Stack.Screen name="NewChannel" component={NewChannelScreen} />
      <Stack.Screen name="ChatAppearance" component={ChatAppearanceScreen} />
      {/* Transparent: these two draw their own opening over the page below. */}
      <Stack.Screen name="QrCode" component={QrCodeScreen} options={{ presentation: 'transparentModal', animation: 'none', gestureEnabled: false }} />
      <Stack.Screen name="Story" component={StoryScreen} options={{ presentation: 'transparentModal', animation: 'none', gestureEnabled: false }} />
    </Stack.Navigator>
  );
}
