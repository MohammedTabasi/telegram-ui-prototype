const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n: number) => String(n).padStart(2, '0');
const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);
const daysSince = (time: number) => Math.round((startOfDay(Date.now()) - startOfDay(time)) / 86_400_000);

export const isSameDay = (a: number, b: number) => startOfDay(a) === startOfDay(b);

/** 2:05 PM */
export function formatTime(time: number) {
  const d = new Date(time);
  return `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
}

/** Chat list column: time today, weekday this week, otherwise a date. */
export function formatListDate(time: number) {
  const days = daysSince(time);
  if (days <= 0) return formatTime(time);
  const d = new Date(time);
  if (days < 7) return DAYS[d.getDay()];
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${pad(d.getDate())}`;
}

/** Date separator inside a conversation. */
export function formatDay(time: number) {
  const days = daysSince(time);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  const d = new Date(time);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** Yesterday at 18:02 */
export const formatFull = (time: number) => `${formatDay(time)} at ${formatTime(time)}`;

/** 12480 -> "12 480", the way Telegram groups digits. */
export const formatNumber = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** 10250 -> "10.3K" */
export const formatViews = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}K` : String(n));

export const plural = (n: number, word: string) => `${formatNumber(n)} ${word}${n === 1 ? '' : 's'}`;

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((w) => Array.from(w)[0]).join('').toUpperCase() || '?';
}
