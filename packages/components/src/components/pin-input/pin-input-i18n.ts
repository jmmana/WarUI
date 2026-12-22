/** Internationalisation helpers for WarPinInput. The stored code is always ASCII. */
import {
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core/i18n/catalog';

type Catalog = Record<string, Message>;
const catalogs = new Map<string, Catalog>();
const listeners = new Set<() => void>();

/** Adds or replaces texts for a language; invalid templates are skipped and returned by key. */
export function setPinInputMessages(
  locale: string,
  catalog: Readonly<Record<string, Message>>,
): string[] {
  const rejected: string[] = [];
  const next: Catalog = { ...catalogs.get(locale) };
  for (const [key, message] of Object.entries(catalog)) {
    if (validateMessage(message).length) rejected.push(key);
    else next[key] = message;
  }
  catalogs.set(locale, next);
  for (const listener of listeners) listener();
  return rejected;
}

export function onPinInputMessages(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Text from the overrides or the registered catalog; undefined falls back to the built-in one. */
export function pinInputMessage(
  key: string,
  locale: string,
  values: MessageValues = {},
  overrides?: Readonly<Record<string, Message>>,
): string | undefined {
  const template =
    overrides?.[key] ??
    catalogs.get(locale)?.[key] ??
    catalogs.get(locale.split('-')[0] ?? '')?.[key];
  return template === undefined
    ? undefined
    : formatMessage(template, locale, values);
}

const ACCENTS: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú',
};

/** Accented, expanded and bracketed copy of a text, to expose layout problems. */
export function pinInputPseudo(text: string): string {
  const accented = text.replace(/[aeiou]/g, (c) => ACCENTS[c] ?? c);
  return `[${accented}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

/** Shows an ASCII digit in a numbering system such as `arab` or `deva`. */
export function localizePinDigit(
  char: string,
  locale: string,
  numberingSystem?: string,
): string {
  if (!numberingSystem || !/^\d$/.test(char)) return char;
  try {
    return new Intl.NumberFormat(locale, { numberingSystem }).format(
      Number(char),
    );
  } catch {
    return char;
  }
}

/** Number in the locale; falls back to plain digits for bad options. */
export function formatPinInputNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return String(value);
  }
}

/** Clock time at which a code expires, in the locale, calendar and time zone. */
export function formatPinInputTime(
  date: Date,
  locale: string,
  options: { calendar?: string; timeZone?: string } = {},
): string {
  const { calendar, timeZone } = options;
  try {
    return new Intl.DateTimeFormat(locale, {
      timeStyle: 'short',
      ...(calendar ? { calendar, dateStyle: 'short' as const } : {}),
      ...(timeZone ? { timeZone } : {}),
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

/** Sorts labels (for example delivery channels) with locale rules. */
export function sortPinInputLabels(
  labels: readonly string[],
  locale?: string,
): string[] {
  const collator = new Intl.Collator(locale);
  return [...labels].sort((a, b) => collator.compare(a, b));
}
