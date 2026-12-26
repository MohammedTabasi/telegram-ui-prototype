import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Every route and the params it needs. Screens receive ids, never whole objects. */
export type RootStackParamList = {
  Welcome: undefined;
  PhoneNumber: undefined;
  VerificationCode: { phone: string };
  /** Chat list, contacts, settings and own profile, under the bottom bar. */
  Main: undefined;
  GlobalSearch: undefined;
  NewMessage: undefined;
  PrivateChat: { chatId: string; messageId?: string };
  ContactProfile: { contactId: string };
  SharedMedia: { chatId: string };
  MediaViewer: { chatId: string; index: number };
  GroupChat: { chatId: string; messageId?: string };
  GroupInfo: { chatId: string };
  SelectMembers: undefined;
  GroupDetails: { memberIds: string[] };
  ChannelFeed: { chatId: string; messageId?: string };
  ChannelInfo: { chatId: string };
  NewChannel: undefined;
  ChatAppearance: undefined;
  /** Opened from the QR button in Settings and Profile. */
  QrCode: undefined;
  /** `top`: upper edge of the rings in the chat list. The story grows out of one of them. */
  Story: { index: number; top: number };
};

export type ScreenProps<Name extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, Name>;

/** Which screen shows which type of chat. */
export const chatRoute = { private: 'PrivateChat', group: 'GroupChat', channel: 'ChannelFeed' } as const;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
