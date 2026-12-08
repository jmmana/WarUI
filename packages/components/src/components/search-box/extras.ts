/** Pure helpers of WarSearchBox: dates, formats, scanning and pseudo-locale. */

/** Time source of a search box; replace it to test with a fixed or fake clock. */
export interface WarSearchBoxClock {
  now(): number;
  setTimeout(run: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}

export const systemClock: WarSearchBoxClock = {
  now: () => Date.now(),
  setTimeout: (run, ms) => setTimeout(run, ms),
  clearTimeout: (handle) =>
    clearTimeout(handle as ReturnType<typeof setTimeout>),
};

export interface WarSearchBoxDateRange {
  /** First day, `YYYY-MM-DD`. */
  from: string;
  /** Last day, `YYYY-MM-DD`. */
  to: string;
}

export type DatePreset = 'today' | 'yesterday' | 'last-week' | 'last-month';

export const datePresets: readonly DatePreset[] = [
  'today',
  'yesterday',
  'last-week',
  'last-month',
];

const relative: Record<DatePreset, [number, Intl.RelativeTimeFormatUnit]> = {
  today: [0, 'day'],
  yesterday: [-1, 'day'],
  'last-week': [-1, 'week'],
  'last-month': [-1, 'month'],
};

function formatter(locale: string): Intl.RelativeTimeFormat {
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  } catch {
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  }
}

/** The localised words for a preset, such as "yesterday" or "la semana pasada". */
export function presetLabel(preset: DatePreset, locale: string): string {
  return formatter(locale).format(...relative[preset]);
}

const iso = (date: Date): string => date.toISOString().slice(0, 10);

/** Days covered by a preset, counted in UTC from `now`. */
export function presetRange(
  preset: DatePreset,
  now: number,
): WarSearchBoxDateRange {
  const today = new Date(now);
  const at = (days: number): Date =>
    new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() + days,
      ),
    );
  if (preset === 'today') return { from: iso(at(0)), to: iso(at(0)) };
  if (preset === 'yesterday') return { from: iso(at(-1)), to: iso(at(-1)) };
  // Weeks start on Monday.
  const weekday = (at(0).getUTCDay() + 6) % 7;
  if (preset === 'last-week')
    return { from: iso(at(-weekday - 7)), to: iso(at(-weekday - 1)) };
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  return {
    from: iso(new Date(Date.UTC(year, month - 1, 1))),
    to: iso(new Date(Date.UTC(year, month, 0))),
  };
}

/** Finds date words of the locale (and English) in a query. */
export function parseDateWords(
  query: string,
  locale: string,
  now: number,
): WarSearchBoxDateRange | undefined {
  const text = query.toLocaleLowerCase(locale || undefined);
  for (const preset of datePresets) {
    const words = [presetLabel(preset, locale), presetLabel(preset, 'en')];
    if (
      words.some((word) =>
        text.includes(word.toLocaleLowerCase(locale || 'en')),
      )
    )
      return presetRange(preset, now);
  }
  return undefined;
}

export type WarSearchBoxDateFormat =
  'short' | 'medium' | 'long' | 'full' | 'relative';
export type WarSearchBoxUnitSystem = '' | 'metric' | 'imperial';

export interface MetaFormat {
  locale: string;
  dateFormat: WarSearchBoxDateFormat;
  calendar: string;
  timeZone: string;
  currency: string;
  unit: string;
  unitSystem: WarSearchBoxUnitSystem;
  now: number;
}

const conversions: Record<string, [string, string, number]> = {
  kilometer: ['imperial', 'mile', 0.621371],
  mile: ['metric', 'kilometer', 1.609344],
  kilogram: ['imperial', 'pound', 2.204623],
  pound: ['metric', 'kilogram', 0.453592],
};

/** Formats the date of a suggestion; invalid input gives an empty string. */
export function formatSuggestionDate(
  value: string | number | Date,
  options: MetaFormat,
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    if (options.dateFormat === 'relative')
      return formatter(options.locale).format(
        Math.round((date.getTime() - options.now) / 86_400_000),
        'day',
      );
    return new Intl.DateTimeFormat(options.locale, {
      dateStyle: options.dateFormat,
      ...(options.calendar && { calendar: options.calendar }),
      ...(options.timeZone && { timeZone: options.timeZone }),
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** Formats the amount of a suggestion as money, a unit or a plain number. */
export function formatSuggestionAmount(
  value: number,
  options: MetaFormat,
): string {
  if (!Number.isFinite(value)) return '';
  let amount = value;
  let unit = options.unit;
  const conversion = conversions[unit];
  if (conversion && conversion[0] === options.unitSystem) {
    unit = conversion[1];
    amount *= conversion[2];
  }
  try {
    const style: Intl.NumberFormatOptions = options.currency
      ? { style: 'currency', currency: options.currency }
      : unit
        ? { style: 'unit', unit, maximumFractionDigits: 1 }
        : {};
    return new Intl.NumberFormat(options.locale, style).format(amount);
  } catch {
    return String(value);
  }
}

/** Shortens a label to `max` user-perceived characters without splitting any. */
export function abbreviate(text: string, max: number, locale: string): string {
  if (!(max > 0)) return text;
  const parts =
    typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter(locale || undefined).segment(text)].map(
          (part) => part.segment,
        )
      : [...text];
  return parts.length <= max
    ? text
    : `${parts
        .slice(0, Math.max(1, max - 1))
        .join('')
        .trimEnd()}…`;
}

/**
 * Recognises a barcode scanner: at least four characters, each following the
 * previous one faster than a person types.
 */
export class ScanDetector {
  private times: number[] = [];

  constructor(private readonly maxGap = 50) {}

  key(time: number): void {
    const last = this.times[this.times.length - 1];
    if (last !== undefined && time - last > this.maxGap) this.times = [];
    this.times.push(time);
  }

  /** Called on Enter: true when the burst before it was a scan. */
  finish(time: number): boolean {
    const last = this.times[this.times.length - 1];
    const scanned =
      this.times.length >= 4 &&
      last !== undefined &&
      time - last <= this.maxGap * 2;
    this.times = [];
    return scanned;
  }
}

const accents = 'àƀçðéƒĝĥîĵķļɱñöþǫŕšţüṽŵẋýž';

/** Accents and lengthens a message so clipping and untranslated text show up. */
export function pseudoLocalize(text: string): string {
  const mapped = text.replace(/[a-z]/g, (char) => {
    return accents[char.charCodeAt(0) - 97] ?? char;
  });
  return `[${mapped} ~~~]`;
}
