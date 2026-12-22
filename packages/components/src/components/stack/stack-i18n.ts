import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';

/** Built-in text of the stack: count announcements, the empty message and the optional group label. */
export interface WarStackStrings {
  /** Status text when the stack has no items. */
  empty: string;
  /** Accessible name used when a role is set and no `aria-label` is given; empty by default. */
  groupLabel: string;
  /** Count text for the plural category `other`; `{count}` is the formatted number. Required fallback of the other forms. */
  countOther: string;
  countZero?: string;
  countOne?: string;
  countTwo?: string;
  countFew?: string;
  countMany?: string;
}

/** Partial override of the strings; `locale` also picks the language. */
export type WarStackI18n = Partial<WarStackStrings> & { locale?: string };

const STRING_KEYS = [
  'empty',
  'groupLabel',
  'countOther',
  'countZero',
  'countOne',
  'countTwo',
  'countFew',
  'countMany',
] as const satisfies readonly (keyof WarStackStrings)[];

const BASE: WarStackStrings = {
  empty: 'No items',
  groupLabel: '',
  countOther: '{count} items',
};

type Dictionary = Partial<WarStackStrings> &
  Pick<WarStackStrings, 'empty' | 'countOther'>;

/** Built-in dictionaries by lower-case language tag (20 languages). */
export const STACK_DICTIONARIES: Readonly<Record<string, Dictionary>> = {
  en: {
    empty: 'No items',
    countOne: '{count} item',
    countOther: '{count} items',
  },
  es: {
    empty: 'Sin elementos',
    countOne: '{count} elemento',
    countOther: '{count} elementos',
  },
  fr: {
    empty: 'Aucun élément',
    countOne: '{count} élément',
    countOther: '{count} éléments',
  },
  de: {
    empty: 'Keine Elemente',
    countOne: '{count} Element',
    countOther: '{count} Elemente',
  },
  pt: {
    empty: 'Nenhum item',
    countOne: '{count} item',
    countOther: '{count} itens',
  },
  it: {
    empty: 'Nessun elemento',
    countOne: '{count} elemento',
    countOther: '{count} elementi',
  },
  nl: {
    empty: 'Geen items',
    countOne: '{count} item',
    countOther: '{count} items',
  },
  pl: {
    empty: 'Brak elementów',
    countOne: '{count} element',
    countFew: '{count} elementy',
    countMany: '{count} elementów',
    countOther: '{count} elementu',
  },
  ru: {
    empty: 'Нет элементов',
    countOne: '{count} элемент',
    countFew: '{count} элемента',
    countMany: '{count} элементов',
    countOther: '{count} элемента',
  },
  uk: {
    empty: 'Немає елементів',
    countOne: '{count} елемент',
    countFew: '{count} елементи',
    countMany: '{count} елементів',
    countOther: '{count} елемента',
  },
  ar: {
    empty: 'لا توجد عناصر',
    countZero: '{count} عنصر',
    countOne: 'عنصر واحد',
    countTwo: 'عنصران',
    countFew: '{count} عناصر',
    countMany: '{count} عنصرًا',
    countOther: '{count} عنصر',
  },
  he: {
    empty: 'אין פריטים',
    countOne: 'פריט אחד',
    countTwo: 'שני פריטים',
    countOther: '{count} פריטים',
  },
  ja: { empty: '項目なし', countOther: '{count} 件の項目' },
  ko: { empty: '항목 없음', countOther: '{count}개 항목' },
  zh: { empty: '没有项目', countOther: '{count} 个项目' },
  'zh-tw': { empty: '沒有項目', countOther: '{count} 個項目' },
  hi: {
    empty: 'कोई आइटम नहीं',
    countOne: '{count} आइटम',
    countOther: '{count} आइटम',
  },
  tr: { empty: 'Öğe yok', countOne: '{count} öğe', countOther: '{count} öğe' },
  vi: { empty: 'Không có mục nào', countOther: '{count} mục' },
  id: { empty: 'Tidak ada item', countOther: '{count} item' },
};

const registered = new Map<string, Partial<WarStackStrings>>();
const listeners = new Set<() => void>();

/** Lower-case tag with `_` turned into `-`. */
function normalizeTag(code: string): string {
  return code.trim().toLowerCase().replace(/_/g, '-');
}

/** Dictionary keys to try, most specific first: `zh-hant-tw`, `zh-hant`, `zh`. */
export function candidateTags(locale: string): string[] {
  const parts = normalizeTag(locale).split('-').filter(Boolean);
  const tags: string[] = [];
  for (let length = parts.length; length > 0; length--)
    tags.push(parts.slice(0, length).join('-'));
  const region = parts.find((part, index) => index > 0 && part.length === 2);
  if (
    parts[0] === 'zh' &&
    (region === 'tw' || region === 'hk' || region === 'mo')
  )
    tags.splice(tags.indexOf('zh'), 0, 'zh-tw');
  if (parts[0] === 'zh' && parts[1] === 'hant')
    tags.splice(tags.indexOf('zh'), 0, 'zh-tw');
  return [...new Set(tags)];
}

/** Keeps only the known keys that hold a string (`groupLabel` may be empty). */
function clean(source: unknown): Partial<WarStackStrings> {
  const result: Partial<WarStackStrings> = {};
  if (typeof source !== 'object' || source === null) return result;
  const values = source as Record<string, unknown>;
  for (const key of STRING_KEYS) {
    const value = values[key];
    if (
      typeof value === 'string' &&
      (key === 'groupLabel' || value.trim() !== '')
    )
      result[key] = value;
  }
  return result;
}

/**
 * Adds or extends the strings of a language for every `war-stack`
 * (`registerLocale('sv', { empty: 'Inga objekt', countOther: '{count} objekt' })`).
 * Calls merge, unknown keys are ignored, and mounted stacks render again.
 */
export function registerStackLocale(
  code: string,
  dictionary: Partial<WarStackStrings>,
): void {
  const tag = normalizeTag(code);
  if (!tag) return;
  registered.set(tag, { ...registered.get(tag), ...clean(dictionary) });
  for (const listener of [...listeners]) listener();
}

/** Calls `listener` after every `registerLocale()`; returns the function that stops it. @exception default-path */
export function subscribeStackLocales(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Strings for `locale`: English fallbacks, then the built-in dictionary of the
 * most specific known tag (`es-MX` uses `es`), then registered dictionaries,
 * then each override in order. Unknown languages fall back to English.
 */
export function resolveStackStrings(
  locale: string,
  ...overrides: readonly unknown[]
): WarStackStrings {
  const tags = candidateTags(locale);
  const builtin = tags.map((tag) => STACK_DICTIONARIES[tag]).find(Boolean);
  const extra = [...tags].reverse().map((tag) => registered.get(tag));
  return Object.assign(
    {},
    BASE,
    builtin ?? STACK_DICTIONARIES.en,
    ...extra.map((source) => clean(source)),
    ...overrides.map((source) => clean(source)),
  ) as WarStackStrings;
}

function category(locale: string, count: number): string {
  try {
    return new Intl.PluralRules(locale).select(count);
  } catch {
    return 'other';
  }
}

/** `count` formatted with `Intl.NumberFormat(locale)`; a malformed locale or count never throws. */
export function formatStackCount(count: number, locale: string): string {
  const value = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  try {
    return formatNumber(value, resolveLocale(locale));
  } catch {
    return formatNumber(value, 'en');
  }
}

/** Count or empty text of a stack, in the locale of `strings`. */
export function stackCountText(
  count: number,
  locale: string,
  strings: WarStackStrings,
): string {
  const value = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  if (value === 0) return strings.empty;
  const name = category(locale, value);
  const key =
    `count${name[0]?.toUpperCase()}${name.slice(1)}` as keyof WarStackStrings;
  const template = strings[key] || strings.countOther;
  return template.replace(/\{count\}/g, formatStackCount(value, locale));
}
