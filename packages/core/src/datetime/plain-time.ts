/**
 * Times of day as plain ISO text (`HH:mm` or `HH:mm:ss`): no date, no time
 * zone, and a forgiving, locale-aware reading of what people type.
 */
import type { HourCycle } from './format-options.js';
import { dayPeriods } from './format-names.js';
import { matchMeridiem } from './format-parse.js';

const ISO_TIME = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/** Seconds since midnight of an ISO time, or undefined when the text is not one. */
export function parseIsoTime(text: unknown): number | undefined {
  const match = typeof text === 'string' ? ISO_TIME.exec(text) : null;
  if (!match) return undefined;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3] ?? 0);
}

/** The ISO text of seconds since midnight, wrapping around the day. */
export function toIsoTime(seconds: number, withSeconds = false): string {
  const total = ((Math.trunc(seconds) % 86_400) + 86_400) % 86_400;
  const pad = (value: number): string => String(value).padStart(2, '0');
  const text = `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}`;
  return withSeconds ? `${text}:${pad(total % 60)}` : text;
}

/** Whether a locale writes times on a 12 or a 24 hour clock. */
export function localeHourCycle(locale: string): HourCycle {
  const resolved = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions();
  return resolved.hourCycle === 'h11' || resolved.hourCycle === 'h12' ? 'h12' : 'h23';
}

export interface TimeTextOptions {
  locale: string;
  hourCycle?: HourCycle | undefined;
  showSeconds?: boolean | undefined;
}

/** Formats an ISO time for reading, on the 12 or 24 hour clock of the options. */
export function formatIsoTime(iso: string, options: TimeTextOptions): string {
  const seconds = parseIsoTime(iso) ?? 0;
  return new Intl.DateTimeFormat(options.locale, {
    hour: '2-digit',
    minute: '2-digit',
    ...(options.showSeconds ? { second: '2-digit' as const } : {}),
    hourCycle: options.hourCycle ?? localeHourCycle(options.locale),
    numberingSystem: 'latn',
    timeZone: 'UTC',
  } as Intl.DateTimeFormatOptions).format(seconds * 1000);
}

/** The hour, minute and second written as digits, with or without separators. */
function clockFields(text: string): number[] | undefined {
  const parts = text.match(/\d+/g);
  if (!parts || parts.length > 3) return undefined;
  if (parts.length > 1) {
    if (parts.some((part) => part.length > 2)) return undefined;
    return parts.map(Number);
  }
  const digits = parts[0]!;
  if (digits.length > 6) return undefined;
  if (digits.length <= 2) return [Number(digits)];
  const hourSize = digits.length % 2 ? 1 : 2;
  const rest = digits.slice(hourSize).match(/\d{2}/g)!;
  return [Number(digits.slice(0, hourSize)), ...rest.map(Number)];
}

/** The day period a word names, in English or in the locale, ignoring dots and spaces. */
function meridiemOfWord(word: string, locale: string): 'am' | 'pm' | undefined {
  const bare = (text: string): string => text.replace(/[^\p{L}]/gu, '');
  const { am, pm } = dayPeriods(locale);
  return (
    matchMeridiem(word, 'en') ??
    matchMeridiem(word, locale, { meridiemLabels: { am: bare(am), pm: bare(pm) } })
  );
}

/**
 * Reads what a person typed as seconds since midnight: `9`, `930`, `9:30`,
 * `21h30`, `9p`, `9:30 a. m.`. Gives undefined when the text is not one time.
 */
export function parseTypedTime(text: string, locale: string): number | undefined {
  const source = text
    .normalize('NFKC')
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.codePointAt(0)! % 16))
    .toLowerCase()
    .replace(/(\d)\s*h(?=\s*\d|\s*$)/g, '$1:')
    .trim();
  const word = (source.match(/\p{L}+/gu) ?? []).join('');
  const meridiem = word ? meridiemOfWord(word, locale) : undefined;
  if (word && !meridiem) return undefined;
  const fields = clockFields(source);
  if (!fields) return undefined;
  const [hour = 0, minute = 0, second = 0] = fields;
  if (minute > 59 || second > 59 || hour > 23) return undefined;
  if (meridiem && (hour < 1 || hour > 12)) return undefined;
  const hour24 = meridiem ? (hour % 12) + (meridiem === 'pm' ? 12 : 0) : hour;
  return hour24 * 3600 + minute * 60 + second;
}

/** True when a time is inside the limits; `min` after `max` means across midnight. */
export function isTimeInRange(seconds: number, min?: number, max?: number): boolean {
  if (min !== undefined && max !== undefined && min > max)
    return seconds >= min || seconds <= max;
  return (min === undefined || seconds >= min) && (max === undefined || seconds <= max);
}

/** The times of a list: every `step` seconds from `min` (or midnight), inside the limits. */
export function timeSlots(step: number, min?: number, max?: number): number[] {
  const size = Math.max(1, Math.trunc(step));
  const base = min ?? 0;
  const slots: number[] = [];
  for (let at = base % size; at < 86_400; at += size)
    if (isTimeInRange(at, min, max)) slots.push(at);
  return slots;
}
