import { images } from './images';
import type { Chat } from './types';

/** Chat folders shown above the list. `match` decides which chats belong. */
export const folders: { name: string; match: (chat: Chat) => boolean }[] = [
  { name: 'All', match: () => true },
  { name: 'University', match: (c) => ['project-team', 'campus-news', 'lina', 'yara'].includes(c.id) },
  { name: 'Personal', match: (c) => c.type === 'private' },
  { name: 'Groups', match: (c) => c.type === 'group' },
  { name: 'Channels', match: (c) => c.type === 'channel' },
];

const HOUR = 3_600_000;
const now = Date.now();

/** Stories above the chat list. Each one has 1 to 3 parts. */
export const stories = [
  {
    chatId: 'dana',
    parts: [
      { id: 'dana-1', photo: images.beach, time: now - 3.2 * HOUR },
      { id: 'dana-2', photo: images.sunset, time: now - 2.4 * HOUR },
      { id: 'dana-3', photo: images.desert, time: now - 2.1 * HOUR },
    ],
  },
  {
    chatId: 'campus-news',
    parts: [
      { id: 'campus-1', photo: images.campus, time: now - 5.5 * HOUR },
      { id: 'campus-2', photo: images.desk, time: now - 5.3 * HOUR },
    ],
  },
  { chatId: 'karim', parts: [{ id: 'karim-1', photo: images.mountains, time: now - 7.6 * HOUR }] },
  {
    chatId: 'hana',
    parts: [
      { id: 'hana-1', photo: images.coffee, time: now - 14.7 * HOUR },
      { id: 'hana-2', photo: images.city, time: now - 1.3 * HOUR },
    ],
  },
];

/** Parts that were watched before the app was opened, so the first list shows both kinds of ring. */
export const initialSeenParts = ['hana-1'];
