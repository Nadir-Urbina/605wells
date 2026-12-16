import { CHURCH } from '@/lib/church';

/** Today's calendar date in the church's time zone, as YYYY-MM-DD. */
function todayInChurchZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CHURCH.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The next `count` Sundays (today counts if it is Sunday), as YYYY-MM-DD strings. */
export function nextSundays(count = 6, now: Date = new Date()): string[] {
  const start = parseIsoDate(todayInChurchZone(now));
  const offset = (7 - start.getUTCDay()) % 7;
  const first = new Date(start.getTime() + offset * 86400000);
  return Array.from({ length: count }, (_, i) => toIsoDate(new Date(first.getTime() + i * 7 * 86400000)));
}

export function isSunday(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && parseIsoDate(iso).getUTCDay() === 0;
}

/** "Sunday, December 20" */
export function formatSunday(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parseIsoDate(iso));
}
