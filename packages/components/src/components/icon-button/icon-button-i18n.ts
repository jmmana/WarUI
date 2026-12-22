/** Internationalisation helpers for WarIconButton: messages, formats, bidi, pseudo-locale and sorting. */
import {
  Messages,
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';

/** Message catalog used by every WarIconButton; `setIconButtonMessages` adds or replaces texts per language. */
export const iconButtonMessages = new Messages();

const listeners = new Set<() => void>();

/** Subscribes to catalog changes; returns the unsubscribe function. @exception default-path */
export function onIconButtonMessages(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Replaces or adds texts for a language. Invalid templates are skipped and reported by key. */
export function setIconButtonMessages(
  locale: string,
  catalog: Readonly<Record<string, unknown>>,
): Record<string, string[]> {
  const rejected = iconButtonMessages.register(locale, catalog);
  for (const listener of listeners) listener();
  return rejected;
}

/** Checks a template (placeholders, plural and select) and returns its problems. */
export function validateIconButtonMessage(message: unknown): string[] {
  return validateMessage(message);
}

/** Renders a template with plural categories and placeholders for a locale. */
export function formatIconButtonMessage(
  template: Message,
  locale: string,
  values: MessageValues = {},
): string {
  return formatMessage(template, locale, values);
}

/** The plural category (`one`, `few`, `other`...) a count falls in for a locale. */
export function iconButtonPluralCategory(
  count: number,
  locale: string,
): Intl.LDMLPluralRule {
  return new Intl.PluralRules(locale).select(count);
}

const RTL_LANGUAGES = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'yi',
  'dv',
  'ug',
]);

/** Writing direction of a locale. */
export function iconButtonLocaleDirection(locale: string): 'ltr' | 'rtl' {
  const language = locale.split('-')[0]?.toLowerCase() ?? '';
  return RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';
}

/** Builds a BCP 47 tag with optional numbering system and calendar extensions. */
export function iconButtonLocaleTag(
  locale: string,
  options: {
    numberingSystem?: string | undefined;
    calendar?: string | undefined;
  } = {},
): string {
  const ext: string[] = [];
  if (options.calendar) ext.push('ca', options.calendar);
  if (options.numberingSystem) ext.push('nu', options.numberingSystem);
  try {
    return ext.length
      ? new Intl.Locale(locale, {
          calendar: options.calendar,
          numberingSystem: options.numberingSystem,
        }).toString()
      : locale;
  } catch {
    return locale;
  }
}

export interface WarIconButtonNumberOptions {
  locale: string;
  numberingSystem?: string | undefined;
  format?: 'decimal' | 'compact' | 'percent' | 'currency' | 'unit' | undefined;
  currency?: string | undefined;
  unit?: string | undefined;
}

/** Formats a number for a locale, numbering system, notation, currency or unit. Invalid options fall back to plain decimal. */
export function formatIconButtonNumber(
  value: number,
  options: WarIconButtonNumberOptions,
): string {
  const tag = iconButtonLocaleTag(options.locale, {
    numberingSystem: options.numberingSystem,
  });
  const make = (o: Intl.NumberFormatOptions): string =>
    new Intl.NumberFormat(tag, o).format(value);
  try {
    switch (options.format) {
      case 'compact':
        return make({ notation: 'compact' });
      case 'percent':
        return make({ style: 'percent' });
      case 'currency':
        return make({ style: 'currency', currency: options.currency ?? 'USD' });
      case 'unit':
        return make({ style: 'unit', unit: options.unit ?? 'kilometer' });
      default:
        return make({});
    }
  } catch {
    return new Intl.NumberFormat(options.locale).format(value);
  }
}

/** Reads a number typed in any digit system or grouping style (Arabic-Indic, Devanagari...) as a plain number. */
export function parseIconButtonNumber(text: string): number {
  return Number(
    normalizeDigits(text)
      .replace(/[٬  ,\s]/g, '')
      .replace(/٫/g, '.'),
  );
}

export interface WarIconButtonDateOptions {
  locale: string;
  calendar?: string | undefined;
  timeZone?: string | undefined;
  dateFormat?: 'short' | 'long' | 'relative' | undefined;
  now?: Date | undefined;
}

/** Formats a date in the locale, calendar and time zone, absolute or relative to now. */
export function formatIconButtonDate(
  date: Date,
  options: WarIconButtonDateOptions,
): string {
  const tag = iconButtonLocaleTag(options.locale, {
    calendar: options.calendar,
  });
  try {
    if (options.dateFormat === 'relative') {
      const seconds =
        (date.getTime() - (options.now ?? new Date()).getTime()) / 1000;
      const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
        ['second', 1],
      ];
      const [unit, size] =
        units.find(([, s]) => Math.abs(seconds) >= s) ??
        units[units.length - 1]!;
      return new Intl.RelativeTimeFormat(tag, { numeric: 'auto' }).format(
        Math.round(seconds / size),
        unit,
      );
    }
    return new Intl.DateTimeFormat(tag, {
      dateStyle: options.dateFormat === 'long' ? 'long' : 'short',
      timeStyle: 'short',
      timeZone: options.timeZone,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

/** Day the week starts on (1 = Monday ... 7 = Sunday) for the region, with Monday as the fallback. */
export function iconButtonFirstDay(locale: string): number {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    return info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay ?? 1;
  } catch {
    return 1;
  }
}

const FSI = String.fromCharCode(0x2068);
const PDI = String.fromCharCode(0x2069);

/** Wraps text in a directional isolate so mixed-direction runs keep their order. The text itself is not altered. */
export function isolateBidi(text: string): string {
  return text ? `${FSI}${text}${PDI}` : text;
}

/** Shortens text in the middle on grapheme boundaries (never splitting a letter), keeping both ends. */
export function truncateMiddle(text: string, max: number): string {
  const parts: string[] =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter().segment(text), (s) => s.segment)
      : Array.from(text);
  if (max < 3 || parts.length <= max) return text;
  const head = Math.ceil((max - 1) / 2);
  const tail = max - 1 - head;
  return `${parts.slice(0, head).join('')}…${tail ? parts.slice(-tail).join('') : ''}`;
}

const PSEUDO: Record<string, string> = {
  a: 'å',
  e: 'é',
  i: 'î',
  o: 'ø',
  u: 'ü',
  A: 'Å',
  E: 'É',
  I: 'Î',
  O: 'Ø',
  U: 'Ü',
};

/** Pseudo-localises text: accents the vowels and lengthens by about 40 percent, keeping `{placeholders}`. */
export function pseudoLocalize(text: string, untranslated = false): string {
  const body = text
    .split(/(\{[^}]*\})/)
    .map((part) =>
      part.startsWith('{')
        ? part
        : part.replace(/[aeiouAEIOU]/g, (c) => PSEUDO[c] ?? c),
    )
    .join('');
  const pad = '~'.repeat(Math.ceil(text.length * 0.4));
  return `${untranslated ? '[!' : '['}${body}${pad}]`;
}

/** Sorts labels by locale rules (accents, alphabets, optional numeric order) without changing the input. */
export function sortIconButtonLabels(
  labels: readonly string[],
  locale: string,
  options: {
    numeric?: boolean;
    sensitivity?: Intl.CollatorOptions['sensitivity'];
  } = {},
): string[] {
  const collator = new Intl.Collator(locale, {
    numeric: options.numeric ?? false,
    sensitivity: options.sensitivity ?? 'variant',
  });
  return [...labels].sort((a, b) => collator.compare(a, b));
}

/** Shortens a long label to `max` letters with an ellipsis, on grapheme boundaries and with the locale's casing. */
export function abbreviateIconButtonLabel(
  text: string,
  max: number,
  locale: string,
): string {
  const parts: string[] =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(locale).segment(text), (s) => s.segment)
      : Array.from(text);
  if (parts.length <= max) return text;
  return `${parts
    .slice(0, Math.max(1, max - 1))
    .join('')
    .trimEnd()}…`;
}
