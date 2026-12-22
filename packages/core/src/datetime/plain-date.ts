/**
 * Calendar dates as plain ISO text (`YYYY-MM-DD`): no time, no time zone, and
 * a forgiving, locale-aware reading of what people type.
 */
import { expandTwoDigitYear } from './format-options.js';
import { monthNames } from './format-names.js';
import { addUnits, dayOfWeek } from './period-calendar.js';
import { DAY_MS } from './period-views.js';

export interface PlainDateParts {
  year: number;
  month: number;
  day: number;
}

export type DateFieldOrder = readonly ('day' | 'month' | 'year')[];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** UTC midnight of a date; also right for years below 100. */
function wallOfParts(year: number, month: number, day: number): number {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, month - 1, day);
  return date.getTime();
}

/** The ISO text of a date, or `''` when the day does not exist. */
export function toIsoDate(year: number, month: number, day: number): string {
  if (year < 1 || year > 9999) return '';
  const date = new Date(wallOfParts(year, month, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return '';
  const pad = (value: number, size: number): string =>
    String(value).padStart(size, '0');
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** The parts of an ISO date, or undefined when the text is not a real date. */
export function parseIsoDate(text: unknown): PlainDateParts | undefined {
  const match = typeof text === 'string' ? ISO_DATE.exec(text) : null;
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  return toIsoDate(year, month, day) ? { year, month, day } : undefined;
}

/** True when the text is a real `YYYY-MM-DD` date. */
export const isIsoDate = (text: unknown): text is string =>
  parseIsoDate(text) !== undefined;

const wallOfIso = (iso: string): number => {
  const { year, month, day } = parseIsoDate(iso)!;
  return wallOfParts(year, month, day);
};

const isoOfWall = (wall: number): string => {
  const date = new Date(wall);
  return toIsoDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};

/**
 * Moves a valid ISO date by days, months or years; a day past the end of the
 * target month is clamped. Gives `''` outside years 1 to 9999.
 */
export function shiftIsoDate(
  iso: string,
  amount: number,
  unit: 'day' | 'week' | 'month' | 'year',
): string {
  return isoOfWall(addUnits(wallOfIso(iso), amount, unit));
}

/** Whole days from one valid ISO date to another. */
export const diffIsoDates = (from: string, to: string): number =>
  Math.round((wallOfIso(to) - wallOfIso(from)) / DAY_MS);

/** Day of the week of a valid ISO date, 0 = Sunday. */
export const weekdayOfIso = (iso: string): number => dayOfWeek(wallOfIso(iso));

/** Today's date where the code runs. */
export const todayIso = (now: Date = new Date()): string =>
  toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());

/** Formats a valid ISO date; always Gregorian, at UTC, so no zone moves the day. */
export function formatIsoDate(
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' },
): string {
  return new Intl.DateTimeFormat(locale, {
    ...options,
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: 'UTC',
  } as Intl.DateTimeFormatOptions).format(wallOfIso(iso));
}

/** The order in which a locale writes a numeric date. */
export function dateFieldOrder(locale: string): DateFieldOrder {
  return new Intl.DateTimeFormat(locale, { calendar: 'gregory', timeZone: 'UTC' } as Intl.DateTimeFormatOptions)
    .formatToParts(Date.UTC(2024, 2, 5))
    .map((part) => part.type)
    .filter((type) => type === 'day' || type === 'month' || type === 'year');
}

const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Arabic-Indic and Persian digits as ASCII, so typed local digits are read. */
const asciiDigits = (text: string): string =>
  text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
    String(digit.codePointAt(0)! % 16),
  );

/** The month (1-12) a word names in the locale or in English, by any clear prefix. */
function monthOfWord(word: string, locale: string): number | undefined {
  if (word.length < 3) return undefined;
  for (const tag of [locale, 'en']) {
    const found = monthNames(tag, 'long').findIndex((name) =>
      fold(name).startsWith(word),
    );
    if (found >= 0) return found + 1;
  }
  return undefined;
}

/** A typed year as four digits: two digits follow the pivot rule, others are refused. */
function fullYear(text: string): number | undefined {
  if (text.length === 4) return Number(text);
  return text.length === 2 ? expandTwoDigitYear(Number(text)) : undefined;
}

/** Splits a run of digits (`05032024`, `0503`) into the fields of the locale. */
function splitDigits(digits: string, order: DateFieldOrder): string[] | undefined {
  if (![4, 6, 8].includes(digits.length)) return undefined;
  if (digits.length === 8 && /^(19|20)\d\d(0[1-9]|1[0-2])/.test(digits) && order[0] === 'year')
    return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)];
  const fields = digits.length === 4 ? order.filter((f) => f !== 'year') : order;
  let at = 0;
  return fields.map((field) => {
    const size = field === 'year' ? digits.length - 4 : 2;
    return digits.slice(at, (at += size));
  });
}

/** Reads numeric fields in the order of the locale; a missing year is this year. */
function dateFromNumbers(
  numbers: readonly string[],
  order: DateFieldOrder,
  thisYear: number,
): string {
  if (numbers.length === 3 && numbers[0]!.length === 4)
    return toIsoDate(Number(numbers[0]), Number(numbers[1]), Number(numbers[2]));
  const fields = numbers.length === 2 ? order.filter((f) => f !== 'year') : order;
  if (numbers.length !== fields.length) return '';
  const read = (field: 'day' | 'month'): number => Number(numbers[fields.indexOf(field)]);
  const year =
    numbers.length === 2 ? thisYear : fullYear(numbers[fields.indexOf('year')]!);
  return year === undefined ? '' : toIsoDate(year, read('month'), read('day'));
}

/** Reads a date with a month name: `5 mar 2024`, `March 5, 24`, `5 de marzo`. */
function dateFromName(
  month: number,
  numbers: readonly string[],
  thisYear: number,
): string {
  if (numbers.length < 1 || numbers.length > 2) return '';
  const [first, second] = numbers as [string, string?];
  const yearFirst = first.length === 4;
  const day = Number(yearFirst ? second : first);
  const yearText = yearFirst ? first : second;
  const year = yearText === undefined ? thisYear : fullYear(yearText);
  return year === undefined ? '' : toIsoDate(year, month, day);
}

/**
 * Reads what a person typed as an ISO date. Accepts ISO text, the numeric order
 * of the locale with any separator or none, month names, and a missing year.
 * Gives `''` when the text is not one real date.
 */
export function parseTypedDate(
  text: string,
  locale: string,
  today: string = todayIso(),
): string {
  const source = fold(asciiDigits(text))
    .replace(/(\d)(st|nd|rd|th)\b/g, '$1')
    .trim();
  const tokens: string[] = source.match(/\d+|\p{L}+/gu) ?? [];
  const thisYear = Number(today.slice(0, 4));
  const order = dateFieldOrder(locale);
  const numbers = tokens.filter((token) => /^\d/.test(token));
  const words = tokens.filter((token) => !/^\d/.test(token) && token !== 'de' && token !== 'del' && token !== 'of');
  if (words.length) {
    const month = words.map((word) => monthOfWord(word, locale)).find(Boolean);
    return month && words.length <= 2 ? dateFromName(month, numbers, thisYear) : '';
  }
  if (numbers.length === 1) {
    const split = splitDigits(numbers[0]!, order);
    return split ? dateFromNumbers(split, order, thisYear) : '';
  }
  return dateFromNumbers(numbers, order, thisYear);
}
