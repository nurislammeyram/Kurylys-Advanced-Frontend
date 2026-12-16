/** Dates travel through the app as ISO days ("2026-12-16"), without time or time zone. */
export type IsoDay = string;

const DAY_MS = 86_400_000;

export const toDayNumber = (day: IsoDay) => Math.round(Date.parse(day) / DAY_MS);

export const fromDayNumber = (value: number): IsoDay =>
  new Date(value * DAY_MS).toISOString().slice(0, 10);

export const addDays = (day: IsoDay, amount: number): IsoDay =>
  fromDayNumber(toDayNumber(day) + amount);

/** Number of days in the range, both ends included. */
export const daysInclusive = (start: IsoDay, end: IsoDay) =>
  toDayNumber(end) - toDayNumber(start) + 1;

/** The user's local calendar day. */
export function today(now = new Date()): IsoDay {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
  return (day: IsoDay) => formatter.format(new Date(day));
};

export const formatDay = format({ day: 'numeric', month: 'short' });
export const formatFullDay = format({ day: 'numeric', month: 'short', year: 'numeric' });
export const formatMonth = format({ month: 'long', year: 'numeric' });

export function formatRelative(iso: string, now = Date.now()): string {
  const minutes = Math.round((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}
