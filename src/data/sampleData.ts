/**
 * All local data for the prototype. Every person, group, channel, phone number
 * and link below is fictional.
 */
import { images, people } from './images';
import type { Chat, Contact, Message, SharedContent } from './types';

export const DEMO_CODE = '12345';
export const ME = 'me';
export const SERVICE = 'service';

export const currentUser = {
  name: 'Sami Haddad',
  username: 'sami_haddad',
  bio: 'Mobile Computing student',
  photo: people.me,
};

/** Posts on the own profile. */
export const posts = [
  { id: 'post-1', photo: images.sunset, duration: '0:15', views: 48 },
  { id: 'post-2', photo: images.mountains, duration: '0:47', views: 63 },
  { id: 'post-3', photo: images.city, duration: '0:22', views: 57 },
  { id: 'post-4', photo: images.coffee, duration: '0:09', views: 34 },
  { id: 'post-5', photo: images.forest, duration: '1:04', views: 71 },
  { id: 'post-6', photo: images.beach, duration: '0:31', views: 66 },
  { id: 'post-7', photo: images.desert, duration: '0:18', views: 29 },
  { id: 'post-8', photo: images.campus, duration: '0:26', views: 85 },
  { id: 'post-9', photo: images.aurora, duration: '0:40', views: 92 },
];

/** Time helpers, so the chats always look recent whenever the app is opened. */
const MINUTE = 60_000;
const now = Date.now();
const minutesAgo = (m: number) => now - m * MINUTE;
const daysAgo = (days: number, hour: number, minute: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
};

export const contacts: Contact[] = [
  { id: 'adam', name: 'Adam Saleh', username: 'adam_saleh', phone: '+970 599 000 101', bio: 'Football, code, repeat', status: 'last seen recently', minutesAway: 3000, photo: people.adam },
  { id: 'dana', name: 'Dana Khoury', username: 'dana_k', phone: '+962 7 9000 0102', bio: 'Photographer in training', status: 'last seen 2 hours ago', minutesAway: 120, photo: people.dana },
  { id: 'fares', name: 'Fares Odeh', username: 'fares_odeh', phone: '+970 599 000 103', bio: 'Android developer', status: 'last seen yesterday at 22:14', minutesAway: 900, photo: people.fares },
  { id: 'hana', name: 'Hana Nasser', username: 'hana_n', phone: '+20 100 000 0104', bio: 'Always near a coffee shop', status: 'last seen recently', minutesAway: 3000, photo: people.hana },
  { id: 'karim', name: 'Karim Aziz', username: 'karim_aziz', phone: '+966 50 000 0105', bio: 'Backend and hiking', status: 'online', minutesAway: 0, photo: people.karim },
  { id: 'lina', name: 'Lina Mansour', username: 'lina_mansour', phone: '+970 599 000 106', bio: 'UI designer. Pixels matter.', status: 'online', minutesAway: 0, photo: people.lina },
  { id: 'maya', name: 'Maya Tahan', username: 'maya_t', phone: '+44 7700 900107', bio: 'Reading week, every week', status: 'last seen 5 minutes ago', minutesAway: 5, photo: people.maya },
  { id: 'nour', name: 'Nour Hijazi', username: 'nour_hijazi', phone: '+970 599 000 108', bio: 'Data structures survivor', status: 'online', minutesAway: 0, photo: people.nour },
  { id: 'omar', name: 'Omar Jaber', username: 'omar_jaber', phone: '+971 50 000 0109', bio: 'Available', status: 'last seen within a week', minutesAway: 10000, photo: people.omar },
  { id: 'rana', name: 'Rana Shaheen', username: 'rana_sh', phone: '+970 599 000 110', bio: 'Tea over coffee', status: 'last seen today at 08:40', minutesAway: 300, photo: people.rana },
  { id: 'tariq', name: 'Tariq Zaid', username: 'tariq_zaid', phone: '+90 500 000 01 11', bio: 'Travelling light', status: 'last seen a long time ago', minutesAway: 100000, photo: people.tariq },
  { id: 'yara', name: 'Yara Issa', username: 'yara_issa', phone: '+970 599 000 112', bio: 'Class representative', status: 'online', minutesAway: 0, photo: people.yara },
];

/** The id of a private chat is always the id of the contact. */
export const initialChats: Chat[] = [
  { id: 'lina', type: 'private', contactId: 'lina', pinned: true, muted: false, unread: 0 },
  {
    id: 'project-team', type: 'group', name: 'Mobile Project Team', photo: people.projectTeam,
    description: 'Planning, screenshots and code reviews for the course project.',
    memberIds: ['yara', 'karim', 'lina', 'nour', 'fares'], adminId: 'yara',
    pinned: false, muted: false, unread: 4,
  },
  {
    id: 'campus-news', type: 'channel', name: 'Campus News', photo: people.campusNews,
    description: 'Announcements, events and photos from around the campus.',
    link: 't.me/campus_news_demo', subscribers: 12480, owned: false,
    pinned: false, muted: true, unread: 2,
  },
  { id: 'karim', type: 'private', contactId: 'karim', pinned: false, muted: false, unread: 2 },
  { id: 'dana', type: 'private', contactId: 'dana', pinned: false, muted: true, unread: 0 },
  {
    id: 'weekend-hikers', type: 'group', name: 'Weekend Hikers', photo: people.weekendHikers,
    description: 'Easy trails every other Friday. Bring water.',
    memberIds: ['karim', 'dana', 'tariq', 'rana'], adminId: 'karim',
    pinned: false, muted: true, unread: 0,
  },
  { id: 'yara', type: 'private', contactId: 'yara', pinned: false, muted: false, unread: 0 },
  { id: 'fares', type: 'private', contactId: 'fares', pinned: false, muted: false, unread: 0 },
  { id: 'hana', type: 'private', contactId: 'hana', pinned: false, muted: false, unread: 0 },
];

type Seed = Omit<Message, 'id' | 'chatId'>;
const conversation = (chatId: string, seeds: Seed[]): Message[] =>
  seeds.map((seed, i) => ({ ...seed, id: `${chatId}-${i}`, chatId }));

export const initialMessages: Message[] = [
  ...conversation('lina', [
    { senderId: 'lina', time: daysAgo(1, 18, 2), text: 'Hey! Did you see the new project brief?' },
    { senderId: ME, time: daysAgo(1, 18, 5), text: 'Yes, twenty screens in total', read: true },
    { senderId: ME, time: daysAgo(1, 18, 5) + 20_000, text: 'I started with the chat list and the message bubbles', read: true },
    { senderId: 'lina', time: daysAgo(1, 18, 9), text: 'Good idea, everything else depends on those two' },
    { senderId: 'lina', time: minutesAgo(34), text: 'This is the color mood I had in mind for the wallpaper', image: images.sunset },
    { senderId: ME, time: minutesAgo(31), text: 'Love it 😍', read: true },
    { senderId: 'lina', time: minutesAgo(12), text: 'Can you send me a screenshot when the dark theme is ready?' },
    { senderId: ME, time: minutesAgo(9), text: 'Sure, tonight', read: true },
  ]),
  ...conversation('project-team', [
    { senderId: 'yara', time: daysAgo(1, 20, 10), text: 'Welcome everyone! Let us use this group for the course project.' },
    { senderId: 'karim', time: daysAgo(1, 20, 14), text: 'I can take the navigation part' },
    { senderId: ME, time: daysAgo(1, 20, 16), text: 'I will prepare the shared components', read: true },
    { senderId: 'nour', time: minutesAgo(58), text: 'Quick question: do we keep the messages in local state?' },
    { senderId: 'fares', time: minutesAgo(55), text: 'Yes, no backend is needed for this one' },
    { senderId: 'fares', time: minutesAgo(54), text: 'One reducer for chats and messages is enough' },
    { senderId: 'lina', time: minutesAgo(41), text: 'My desk today', image: images.desk },
    { senderId: 'yara', time: minutesAgo(18), text: 'Looks great! Review meeting tomorrow at 10:00' },
  ]),
  ...conversation('campus-news', [
    { senderId: 'campus-news', time: daysAgo(2, 9, 0), text: 'Library hours are extended during the exam period. The main hall now stays open until 22:00, Saturday to Thursday.', views: 8412, reactions: [{ emoji: '👍', count: 214, mine: false }, { emoji: '❤️', count: 96, mine: false }] },
    { senderId: 'campus-news', time: daysAgo(1, 12, 30), text: 'The main building after its renovation. Tours start on Sunday morning.', image: images.campus, views: 10250, reactions: [{ emoji: '🔥', count: 341, mine: false }, { emoji: '👏', count: 128, mine: false }, { emoji: '❤️', count: 87, mine: false }] },
    { senderId: 'campus-news', time: minutesAgo(26), text: 'Reminder: registration for the programming contest closes tonight. Teams of three, any language.', views: 3127, reactions: [{ emoji: '👍', count: 58, mine: false }, { emoji: '🎉', count: 33, mine: false }] },
  ]),
  ...conversation('karim', [
    { senderId: ME, time: minutesAgo(190), text: 'Are we still going on Friday?', read: true },
    { senderId: 'karim', time: minutesAgo(75), text: 'Yes! Same trail as last time', image: images.mountains },
    { senderId: 'karim', time: minutesAgo(74), text: 'Meet at the station at 7:30' },
  ]),
  ...conversation('dana', [
    { senderId: 'dana', time: daysAgo(1, 16, 20), text: 'The beach photos are ready', image: images.beach },
    { senderId: ME, time: daysAgo(1, 16, 41), text: 'Beautiful light! Which lens did you use?', read: true },
    { senderId: 'dana', time: daysAgo(1, 16, 45), text: 'Just the phone camera 😄' },
  ]),
  ...conversation('weekend-hikers', [
    { senderId: 'karim', time: daysAgo(2, 19, 0), text: 'Forest path on Friday, 8 km and mostly flat' },
    { senderId: 'rana', time: daysAgo(2, 19, 12), text: 'Count me in 🌲' },
    { senderId: 'tariq', time: daysAgo(2, 19, 30), text: 'I will bring tea for everyone' },
  ]),
  ...conversation('yara', [
    { senderId: 'yara', time: daysAgo(3, 11, 5), text: 'The lecture notes are on the course page' },
    { senderId: ME, time: daysAgo(3, 11, 20), text: 'Thank you!', read: true },
  ]),
  ...conversation('fares', [
    { senderId: 'fares', time: daysAgo(4, 21, 3), text: 'Try FlatList instead of ScrollView for long lists' },
    { senderId: ME, time: daysAgo(4, 21, 10), text: 'That fixed the scrolling, thanks', read: false },
  ]),
  ...conversation('hana', [
    { senderId: 'hana', time: daysAgo(9, 10, 15), text: 'Coffee before the exam?', image: images.coffee },
  ]),
];

export const sharedContent: Record<string, SharedContent> = {
  lina: {
    media: [
      { id: 'l1', source: images.sunset, senderId: 'lina', time: minutesAgo(34), caption: 'This is the color mood I had in mind for the wallpaper' },
      { id: 'l2', source: images.aurora, senderId: 'lina', time: daysAgo(3, 22, 40), caption: 'Dark theme inspiration' },
      { id: 'l3', source: images.desk, senderId: ME, time: daysAgo(4, 15, 12) },
      { id: 'l4', source: images.coffee, senderId: 'lina', time: daysAgo(6, 9, 5), caption: 'Morning fuel' },
      { id: 'l5', source: images.city, senderId: ME, time: daysAgo(8, 20, 48), caption: 'View from the roof' },
      { id: 'l6', source: images.desert, senderId: 'lina', time: daysAgo(12, 17, 22) },
      { id: 'l7', source: images.forest, senderId: 'lina', time: daysAgo(15, 13, 1), caption: 'Green palette' },
    ],
    files: [
      { id: 'f1', name: 'Project Brief.pdf', size: '248 KB', time: daysAgo(1, 18, 1) },
      { id: 'f2', name: 'Color Palette.fig', size: '1.2 MB', time: daysAgo(4, 15, 0) },
      { id: 'f3', name: 'Icons.zip', size: '3.6 MB', time: daysAgo(7, 11, 30) },
    ],
    links: [
      { id: 'k1', title: 'React Native', description: 'Core components, APIs and guides.', url: 'reactnative.dev' },
      { id: 'k2', title: 'Expo Documentation', description: 'Create and run apps on a phone or emulator.', url: 'docs.expo.dev' },
    ],
  },
  'project-team': {
    media: [
      { id: 'p1', source: images.desk, senderId: 'lina', time: minutesAgo(41), caption: 'My desk today' },
      { id: 'p2', source: images.campus, senderId: 'yara', time: daysAgo(2, 10, 0), caption: 'We meet here' },
      { id: 'p3', source: images.coffee, senderId: 'nour', time: daysAgo(3, 9, 15) },
      { id: 'p4', source: images.city, senderId: 'fares', time: daysAgo(5, 23, 10), caption: 'Late night debugging' },
    ],
    files: [
      { id: 'pf1', name: 'Task List.xlsx', size: '34 KB', time: daysAgo(1, 20, 30) },
      { id: 'pf2', name: 'Navigation Map.pdf', size: '410 KB', time: daysAgo(2, 14, 0) },
    ],
    links: [{ id: 'pk1', title: 'React Navigation', description: 'Routing and navigation for React Native apps.', url: 'reactnavigation.org' }],
  },
  karim: {
    media: [
      { id: 'q1', source: images.mountains, senderId: 'karim', time: minutesAgo(75), caption: 'Yes! Same trail as last time' },
      { id: 'q2', source: images.forest, senderId: 'karim', time: daysAgo(14, 9, 40), caption: 'First stop' },
      { id: 'q3', source: images.desert, senderId: ME, time: daysAgo(30, 16, 5) },
    ],
    files: [{ id: 'qf1', name: 'Trail Map.gpx', size: '86 KB', time: daysAgo(14, 8, 0) }],
    links: [],
  },
  dana: {
    media: [
      { id: 'd1', source: images.beach, senderId: 'dana', time: daysAgo(1, 16, 20), caption: 'The beach photos are ready' },
      { id: 'd2', source: images.sunset, senderId: 'dana', time: daysAgo(1, 16, 21) },
    ],
    files: [],
    links: [],
  },
  'weekend-hikers': {
    media: [
      { id: 'w1', source: images.forest, senderId: 'karim', time: daysAgo(16, 9, 41), caption: 'Meeting point' },
      { id: 'w2', source: images.mountains, senderId: 'rana', time: daysAgo(16, 12, 5) },
    ],
    files: [],
    links: [],
  },
  hana: { media: [{ id: 'h1', source: images.coffee, senderId: 'hana', time: daysAgo(9, 10, 15), caption: 'Coffee before the exam?' }], files: [], links: [] },
};

export const emptyShared: SharedContent = { media: [], files: [], links: [] };
