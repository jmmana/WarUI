import { DAY_MS } from './day-rules.js';

export type WarDateTimePickerFormatStyle = 'short' | 'medium' | 'long' | 'full';

export type WarDateTimePickerShorthands = Record<string, (now: Date) => Date>;

export interface WarDateTimePickerHeaderFormats {
  day?: string;
  month?: string;
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const addMonths = (wall: number, amount: number): number => {
  const d = new Date(wall);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + amount);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.getTime();
};

/** `today`, `tomorrow`, `+3d`, `next fri` and registered words, as a wall time. */
export function shorthandWall(
  text: string,
  now: number,
  custom: WarDateTimePickerShorthands = {},
): number | undefined {
  const word = text.trim().toLowerCase();
  const today = now - (((now % DAY_MS) + DAY_MS) % DAY_MS);
  const own = custom[word];
  if (own) return own(new Date(now)).getTime();
  if (word === 'now') return now;
  const days = { today: 0, tomorrow: 1, yesterday: -1 }[word];
  if (days !== undefined) return today + days * DAY_MS;
  const offset = /^([+-])\s*(\d{1,4})\s*([hdwmy])$/.exec(word);
  if (offset) {
    const amount = Number(offset[2]) * (offset[1] === '-' ? -1 : 1);
    const unit = offset[3];
    if (unit === 'h') return now + amount * 3_600_000;
    if (unit === 'd') return today + amount * DAY_MS;
    if (unit === 'w') return today + amount * 7 * DAY_MS;
    return addMonths(today, unit === 'y' ? amount * 12 : amount);
  }
  const phrase = /^(next|last|this)\s+([a-z]{3})[a-z]*$/.exec(word);
  const target = phrase ? WEEKDAYS.indexOf(phrase[2] ?? '') : -1;
  if (target < 0) return undefined;
  const ahead = (target - new Date(today).getUTCDay() + 7) % 7;
  if (phrase?.[1] === 'this') return today + ahead * DAY_MS;
  if (phrase?.[1] === 'next') return today + (ahead || 7) * DAY_MS;
  return today - (7 - ahead || 7) * DAY_MS;
}

export function styledText(
  wall: number,
  style: WarDateTimePickerFormatStyle,
  locale: string | undefined,
  withTime: boolean,
): string {
  return new Intl.DateTimeFormat(locale ?? 'en-US', {
    dateStyle: style,
    ...(withTime ? { timeStyle: 'short' as const } : {}),
    timeZone: 'UTC',
  }).format(wall);
}

/** The offset (`+02:00`) or short name of a zone at an instant. */
export function zoneText(
  instant: number,
  kind: 'offset' | 'name',
  timeZone: string | undefined,
  locale: string | undefined,
): string {
  const part = new Intl.DateTimeFormat(locale ?? 'en-US', {
    ...(timeZone && timeZone !== 'local' ? { timeZone } : {}),
    timeZoneName: kind === 'offset' ? 'longOffset' : 'short',
  })
    .formatToParts(instant)
    .find((p) => p.type === 'timeZoneName')?.value;
  const text = part ?? '';
  return kind === 'offset' ? text.replace('GMT', '') || '+00:00' : text;
}
