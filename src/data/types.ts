import type { ImageSourcePropType } from 'react-native';

export type Contact = {
  id: string;
  name: string;
  username: string;
  phone: string;
  bio: string;
  /** "online" is drawn in the accent color, anything else in gray. */
  status: string;
  /** Rough time since then. Only used to sort by last seen. */
  minutesAway: number;
  photo?: ImageSourcePropType;
};

export type Reaction = { emoji: string; count: number; mine: boolean };

export type Message = {
  id: string;
  chatId: string;
  /** A contact id, ME for the current user, or SERVICE for a gray system line. */
  senderId: string;
  text: string;
  /** Milliseconds since 1970, like Date.now(). */
  time: number;
  image?: ImageSourcePropType;
  /** Only used by outgoing messages: one check = sent, two checks = read. */
  read?: boolean;
  /** Only used by channel posts. */
  views?: number;
  reactions?: Reaction[];
};

type ChatBase = { id: string; pinned: boolean; muted: boolean; unread: number };

export type PrivateChat = ChatBase & { type: 'private'; contactId: string };

export type GroupChat = ChatBase & {
  type: 'group';
  name: string;
  description: string;
  photo?: ImageSourcePropType;
  memberIds: string[];
  adminId: string;
};

export type ChannelChat = ChatBase & {
  type: 'channel';
  name: string;
  description: string;
  link: string;
  subscribers: number;
  photo?: ImageSourcePropType;
  /** True for channels created in the app: the owner can post. */
  owned: boolean;
};

export type Chat = PrivateChat | GroupChat | ChannelChat;

export type MediaItem = {
  id: string;
  source: ImageSourcePropType;
  senderId: string;
  time: number;
  caption?: string;
};
export type FileItem = { id: string; name: string; size: string; time: number };
export type LinkItem = { id: string; title: string; description: string; url: string };
export type SharedContent = { media: MediaItem[]; files: FileItem[]; links: LinkItem[] };
