import type { Chat } from './types';

/** Chat folders shown above the list. `match` decides which chats belong. */
export const folders: { name: string; match: (chat: Chat) => boolean }[] = [
  { name: 'All', match: () => true },
  { name: 'University', match: (c) => ['project-team', 'campus-news', 'lina', 'yara'].includes(c.id) },
  { name: 'Personal', match: (c) => c.type === 'private' },
  { name: 'Groups', match: (c) => c.type === 'group' },
  { name: 'Channels', match: (c) => c.type === 'channel' },
];

/** Contacts with a story, and the sample photo it shows. */
export const stories = [
  { contactId: 'dana', photo: require('../../assets/media/beach.jpg') },
  { contactId: 'karim', photo: require('../../assets/media/mountains.jpg') },
  { contactId: 'hana', photo: require('../../assets/media/coffee.jpg') },
];
