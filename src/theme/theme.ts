export type Mode = 'light' | 'dark';
export type AccentId = 'blue' | 'teal' | 'green' | 'orange' | 'pink' | 'purple';

type Accent = {
  /** Links, buttons, badges and icons. */
  main: string;
  /** App name on white. */
  brand: string;
  /** Outgoing bubble in the light and dark themes. */
  bubbleLight: string;
  bubbleDark: string;
  /** Four wallpaper colors for the light theme. */
  wallpaper: [string, string, string];
};

export const accents: Record<AccentId, Accent> = {
  blue: { main: '#2199F0', brand: '#1F86D2', bubbleLight: '#EFFFDE', bubbleDark: '#3E6A97', wallpaper: ['#DBDDBB', '#A9CBA4', '#88B884'] },
  teal: { main: '#1BA39C', brand: '#2F8F8B', bubbleLight: '#DDF7F3', bubbleDark: '#24716D', wallpaper: ['#D3E8DF', '#A5D2CB', '#7DB9B4'] },
  green: { main: '#3FA34D', brand: '#4A8F58', bubbleLight: '#E2F8D8', bubbleDark: '#35713F', wallpaper: ['#E3EAC2', '#B7D59A', '#8DBB7C'] },
  orange: { main: '#E8832A', brand: '#C77436', bubbleLight: '#FFF0DA', bubbleDark: '#8F5423', wallpaper: ['#F7E3C0', '#F0C899', '#DFA877'] },
  pink: { main: '#E0568F', brand: '#B8587F', bubbleLight: '#FFE6EF', bubbleDark: '#8C3C5F', wallpaper: ['#F8DDE3', '#EDBBCB', '#D79BB4'] },
  purple: { main: '#8A63D2', brand: '#7560A8', bubbleLight: '#EFE6FF', bubbleDark: '#5B4390', wallpaper: ['#E4DCF3', '#C7B8E6', '#A493CE'] },
};

export function buildTheme(mode: Mode, accentId: AccentId) {
  const accent = accents[accentId];
  const dark = mode === 'dark';
  return {
    dark,
    accent: accent.main,
    /** App name and selected folder: a slightly deeper accent on white. */
    brand: dark ? '#FFFFFF' : accent.brand,
    background: dark ? '#171619' : '#FFFFFF',
    /** Page color behind rounded cards. */
    backdrop: dark ? '#000000' : '#F2F2F5',
    /** Rounded settings blocks. */
    card: dark ? '#171619' : '#FFFFFF',
    /** Menus and bars that lie over a page. */
    raised: dark ? '#212023' : '#FFFFFF',
    /**
     * Floating glass controls. expo-blur adds a tint of its own (31% on Android), so
     * together they cover about 55% of what is behind the glass. The last one is used
     * where there is no blur.
     */
    glass: dark ? 'rgba(58,57,60,0.35)' : 'rgba(255,255,255,0.34)',
    glassDeep: dark ? 'rgba(36,35,39,0.35)' : 'rgba(255,255,255,0.34)',
    glassSolid: dark ? 'rgba(36,35,38,0.95)' : 'rgba(255,255,255,0.95)',
    /** Hairline around the glass. Light falls on it from above. */
    glassEdge: dark
      ? { borderColor: 'rgba(255,255,255,0.09)', borderTopColor: 'rgba(255,255,255,0.20)', borderBottomColor: 'rgba(255,255,255,0.05)' }
      : { borderColor: 'rgba(0,0,0,0.07)', borderTopColor: 'rgba(255,255,255,0.90)', borderBottomColor: 'rgba(0,0,0,0.10)' },
    /** Search field and other filled inputs. */
    field: dark ? '#262528' : '#F4F3F6',
    /** Selected tab, folder and unread pin. */
    selected: `${accent.main}${dark ? '30' : '1C'}`,
    text: dark ? '#F7F7F7' : '#1C1C1E',
    muted: dark ? '#8C8C8C' : '#8A8A90',
    divider: dark ? '#2D2C2F' : '#E8E8EC',
    pressed: dark ? '#2C2B2E' : '#EFEFF2',
    icon: dark ? '#A5A5A5' : '#7D7F86',
    danger: dark ? '#EC5B5B' : '#D9403F',
    /** Ring part of a story that was seen. */
    storySeen: dark ? '#4A4A4C' : '#C7C8CD',
    badge: accent.main,
    badgeMuted: dark ? '#444444' : '#B8BBC4',
    bubbleIn: dark ? '#232225' : '#FFFFFF',
    bubbleOut: dark ? accent.bubbleDark : accent.bubbleLight,
    bubbleInMeta: dark ? '#8C8C8C' : '#8E979F',
    bubbleOutMeta: dark ? '#C2D3E3' : accentId === 'blue' ? '#4FA24B' : accent.brand,
    wallpaper: dark ? (['#0F0F10', '#131416', '#0F0F10'] as const) : accent.wallpaper,
    wallpaperPattern: dark ? '#FFFFFF' : '#2F5D3A',
    servicePill: dark ? 'rgba(42,42,42,0.92)' : 'rgba(60,90,70,0.42)',
  };
}
export type Theme = ReturnType<typeof buildTheme>;

/** Name and avatar colors. The same id always gets the same color. */
export const peerColors = [
  { name: '#CC5049', avatar: ['#FF885E', '#FF516A'] },
  { name: '#D67722', avatar: ['#FFCD6A', '#FFA85C'] },
  { name: '#955CDB', avatar: ['#B694F9', '#8468F2'] },
  { name: '#40A920', avatar: ['#A0DE7E', '#54CB68'] },
  { name: '#309EBA', avatar: ['#53EDD6', '#28C9B7'] },
  { name: '#368AD1', avatar: ['#72D5FD', '#2A9EF1'] },
  { name: '#C7508B', avatar: ['#E0A2F3', '#D669ED'] },
] as const;

export function peerColor(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return peerColors[hash % peerColors.length];
}
