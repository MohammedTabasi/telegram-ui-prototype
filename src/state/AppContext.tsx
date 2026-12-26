/**
 * The single source of truth for the app: account, chats, messages and
 * appearance. Screens receive only an id from navigation and look the rest up
 * here, so related screens always show the same contact, group or channel.
 */
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { contacts, currentUser, emptyShared, initialChats, initialMessages, ME, SERVICE, sharedContent } from '../data/sampleData';
import { initialSeenParts } from '../data/folders';
import type { ChannelChat, Chat, Contact, GroupChat, Message } from '../data/types';
import { AccentId, buildTheme, Mode, Theme } from '../theme/theme';

type State = {
  phone: string;
  chats: Chat[];
  messages: Message[];
  mode: Mode;
  accent: AccentId;
  textSize: number;
  /** Ids of the story parts that were watched. */
  seenParts: string[];
  /** Ids of the story parts with a red heart. */
  likedParts: string[];
};

type Action =
  | { type: 'setPhone'; phone: string }
  | { type: 'addChat'; chat: Chat; message: Message }
  | { type: 'addMessage'; message: Message }
  | { type: 'markRead'; messageId: string }
  | { type: 'openChat'; chatId: string }
  | { type: 'toggleMute'; chatId: string }
  | { type: 'toggleReaction'; messageId: string; emoji: string }
  | { type: 'setMode'; mode: Mode }
  | { type: 'setAccent'; accent: AccentId }
  | { type: 'setTextSize'; size: number }
  | { type: 'seePart'; partId: string }
  | { type: 'toggleLike'; partId: string };

const newPrivateChat = (id: string): Chat => ({ id, type: 'private', contactId: id, pinned: false, muted: false, unread: 0 });

/** Contacts without a conversation have no chat yet, so create it when needed. */
const withChat = (chats: Chat[], id: string) =>
  chats.some((c) => c.id === id) ? chats : [...chats, newPrivateChat(id)];

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'setPhone':
      return { ...state, phone: action.phone };
    case 'addChat':
      return { ...state, chats: [...state.chats, action.chat], messages: [...state.messages, action.message] };
    case 'addMessage':
      return { ...state, chats: withChat(state.chats, action.message.chatId), messages: [...state.messages, action.message] };
    case 'markRead':
      return { ...state, messages: state.messages.map((m) => (m.id === action.messageId ? { ...m, read: true } : m)) };
    case 'openChat':
      return { ...state, chats: state.chats.map((c) => (c.id === action.chatId ? { ...c, unread: 0 } : c)) };
    case 'toggleMute':
      return {
        ...state,
        chats: withChat(state.chats, action.chatId).map((c) => (c.id === action.chatId ? { ...c, muted: !c.muted } : c)),
      };
    case 'toggleReaction':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id !== action.messageId
            ? m
            : {
                ...m,
                reactions: m.reactions?.map((r) =>
                  r.emoji === action.emoji ? { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) } : r,
                ),
              },
        ),
      };
    case 'setMode':
      return { ...state, mode: action.mode };
    case 'setAccent':
      return { ...state, accent: action.accent };
    case 'setTextSize':
      return { ...state, textSize: action.size };
    case 'seePart':
      return state.seenParts.includes(action.partId) ? state : { ...state, seenParts: [...state.seenParts, action.partId] };
    case 'toggleLike':
      return {
        ...state,
        likedParts: state.likedParts.includes(action.partId) ? state.likedParts.filter((id) => id !== action.partId) : [...state.likedParts, action.partId],
      };
  }
}

const initialState: State = {
  phone: '+970 599 000 123',
  chats: initialChats,
  messages: initialMessages,
  mode: 'light',
  accent: 'blue',
  textSize: 16,
  seenParts: initialSeenParts,
  likedParts: [],
};

type AppContextValue = State & {
  theme: Theme;
  dispatch: React.Dispatch<Action>;
  sendMessage: (chatId: string, text: string) => void;
  createGroup: (name: string, memberIds: string[]) => string;
  createChannel: (name: string, description: string) => string;
};

const AppContext = createContext<AppContextValue | null>(null);

let counter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now()}-${counter++}`;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const theme = useMemo(() => buildTheme(state.mode, state.accent), [state.mode, state.accent]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const value = useMemo<AppContextValue>(() => {
    const service = (chatId: string, text: string): Message => ({
      id: newId('msg'), chatId, senderId: SERVICE, text, time: Date.now(),
    });
    return {
      ...state,
      theme,
      dispatch,
      sendMessage(chatId, text) {
        const chat = state.chats.find((c) => c.id === chatId);
        const message: Message = { id: newId('msg'), chatId, senderId: ME, text, time: Date.now(), read: false };
        if (chat?.type === 'channel') {
          message.views = 1;
          message.reactions = [{ emoji: '👍', count: 0, mine: false }, { emoji: '❤️', count: 0, mine: false }];
        }
        dispatch({ type: 'addMessage', message });
        // Simulate the other side reading it: one check becomes two.
        timers.current.push(setTimeout(() => dispatch({ type: 'markRead', messageId: message.id }), 1500));
      },
      createGroup(name, memberIds) {
        const id = newId('group');
        const chat: GroupChat = {
          id, type: 'group', name, memberIds, adminId: ME, pinned: false, muted: false, unread: 0,
          description: `Group created by ${currentUser.name}.`,
        };
        dispatch({ type: 'addChat', chat, message: service(id, `You created the group «${name}»`) });
        return id;
      },
      createChannel(name, description) {
        const id = newId('channel');
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'my_channel';
        const chat: ChannelChat = {
          id, type: 'channel', name, description, link: `t.me/${slug}_demo`, subscribers: 1, owned: true,
          pinned: false, muted: false, unread: 0,
        };
        dispatch({ type: 'addChat', chat, message: service(id, 'Channel created') });
        return id;
      },
    };
  }, [state, theme]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}

export const useTheme = () => useApp().theme;

// ---------------------------------------------------------------- lookups

export function getContact(id: string): Contact {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) throw new Error(`Unknown contact: ${id}`);
  return contact;
}

/** Display name of any sender, including the current user. */
export const senderName = (id: string) => (id === ME ? 'You' : contacts.find((c) => c.id === id)?.name ?? '');

/** Finds a chat. A contact without history gets an empty private chat. */
export const findChat = (chats: Chat[], chatId: string): Chat => chats.find((c) => c.id === chatId) ?? newPrivateChat(chatId);

export const useChat = (chatId: string) => findChat(useApp().chats, chatId);

export function useMessages(chatId: string) {
  const { messages } = useApp();
  return useMemo(() => messages.filter((m) => m.chatId === chatId), [messages, chatId]);
}

export const getShared = (chatId: string) => sharedContent[chatId] ?? emptyShared;

/** Name and photo for any type of chat. */
export function chatIdentity(chat: Chat) {
  if (chat.type === 'private') {
    const { name, photo } = getContact(chat.contactId);
    return { name, photo };
  }
  return { name: chat.name, photo: chat.photo };
}
