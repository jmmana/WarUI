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

/** A relative-time formatter for the locale, English when the locale is unknown. */
export function getRelativeFormatter(locale: string): Intl.RelativeTimeFormat {
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  } catch {
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  }
}

/** The localised words for a preset, such as "yesterday" or "la semana pasada". */
export function presetLabel(preset: DatePreset, locale: string): string {
  return getRelativeFormatter(locale).format(...relative[preset]);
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

export {
  formatSuggestionAmount,
  formatSuggestionDate,
} from './suggestion-format.js';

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

const accents = 'àƀçðéƒĝĥîĵķļɱñöþǫŕšţüṽŵẋýž';

/** Accents and lengthens a message so clipping and untranslated text show up. */
export function pseudoLocalize(text: string): string {
  const mapped = text.replace(/[a-z]/g, (char) => {
    return accents[char.charCodeAt(0) - 97] ?? char;
  });
  return `[${mapped} ~~~]`;
}
