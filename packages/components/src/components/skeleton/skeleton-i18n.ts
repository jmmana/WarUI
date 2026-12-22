/** Built-in strings, locale lookup and number formatting of WarSkeleton; no DOM access. */

/** Every built-in message of the skeleton. */
export interface WarSkeletonStrings {
  /** Screen-reader label of the loading region; `{count}` is the localized item count. */
  loadingLabel: string;
  /** Polite announcement when loading finishes; `{count}` is the localized item count. */
  completeLabel: string;
}

/** Partial override of the built-in strings; `locale` also picks the language. */
export type WarSkeletonI18n = Partial<WarSkeletonStrings> & { locale?: string };

export const SKELETON_STRING_KEYS = [
  'loadingLabel',
  'completeLabel',
] as const satisfies readonly (keyof WarSkeletonStrings)[];

const en: WarSkeletonStrings = {
  loadingLabel: 'Loading',
  completeLabel: 'Content loaded',
};

/** Pair, run by the default mount. @exception default-path */
const pair = (
  loadingLabel: string,
  completeLabel: string,
): WarSkeletonStrings => ({ loadingLabel, completeLabel });

/** Built-in dictionaries by language (`zh-CN` and `zh-TW` by tag). */
export const SKELETON_DICTIONARIES: Readonly<
  Record<string, WarSkeletonStrings>
> = {
  en,
  es: pair('Cargando', 'Contenido cargado'),
  fr: pair('Chargement en cours', 'Contenu chargé'),
  de: pair('Wird geladen', 'Inhalt geladen'),
  pt: pair('Carregando', 'Conteúdo carregado'),
  it: pair('Caricamento in corso', 'Contenuto caricato'),
  nl: pair('Laden', 'Inhoud geladen'),
  pl: pair('Ładowanie', 'Treść załadowana'),
  ru: pair('Загрузка', 'Содержимое загружено'),
  uk: pair('Завантаження', 'Вміст завантажено'),
  ar: pair('جارٍ التحميل', 'تم تحميل المحتوى'),
  he: pair('טוען', 'התוכן נטען'),
  ja: pair('読み込み中', 'コンテンツを読み込みました'),
  ko: pair('로드 중', '콘텐츠를 불러왔습니다'),
  'zh-CN': pair('加载中', '内容已加载'),
  'zh-TW': pair('載入中', '內容已載入'),
  hi: pair('लोड हो रहा है', 'सामग्री लोड हो गई'),
  tr: pair('Yükleniyor', 'İçerik yüklendi'),
  vi: pair('Đang tải', 'Đã tải nội dung'),
  id: pair('Memuat', 'Konten dimuat'),
};

/** Codes of the built-in dictionaries. */
export const SKELETON_LOCALES: readonly string[] =
  Object.keys(SKELETON_DICTIONARIES);

const registered = new Map<string, Partial<WarSkeletonStrings>>();
const listeners = new Set<() => void>();

/** Lower-case tag with `-` separators: `es_MX` gives `es-mx`. */
function normalizeCode(code: string): string {
  return code.trim().replace(/_/g, '-').toLowerCase();
}

/** Base language of a tag: `es-MX` and `es_MX` give `es`. */
export function baseLanguage(locale: string): string {
  return normalizeCode(locale).split('-')[0] ?? '';
}

/** Key of the built-in dictionary for a tag (`pt-BR` gives `pt`, `zh-Hant` gives `zh-TW`). */
function builtinKey(locale: string): string {
  const language = baseLanguage(locale);
  if (language !== 'zh') return language;
  const parts = normalizeCode(locale).split('-');
  const traditional =
    parts.includes('hant') ||
    parts.some((part) => part === 'tw' || part === 'hk' || part === 'mo');
  return traditional ? 'zh-TW' : 'zh-CN';
}

/** Clean, run by the default mount. @exception default-path */
function clean(
  source: Readonly<Record<string, unknown>> | undefined,
): Partial<WarSkeletonStrings> {
  const out: Partial<WarSkeletonStrings> = {};
  if (typeof source !== 'object' || source === null) return out;
  for (const key of SKELETON_STRING_KEYS) {
    const value = source[key];
    if (typeof value === 'string' && value.trim() !== '') out[key] = value;
  }
  return out;
}

/** True when one of the overrides supplies `key`. @exception default-path */
export function hasSkeletonOverride(
  key: keyof WarSkeletonStrings,
  ...overrides: readonly (Readonly<Record<string, unknown>> | undefined)[]
): boolean {
  return overrides.some((source) => clean(source)[key] !== undefined);
}

/**
 * Adds or replaces strings of a language; missing keys keep the built-in text.
 * `registerSkeletonLocale('es', …)` covers `es-MX` too, `es-MX` only that region.
 * Mounted skeletons render again. Returns a function that removes the entry.
 */
export function registerSkeletonLocale(
  code: string,
  dictionary: Partial<WarSkeletonStrings>,
): () => void {
  const key = normalizeCode(String(code));
  if (!key) return () => undefined;
  registered.set(key, { ...registered.get(key), ...clean(dictionary) });
  notify();
  return () => {
    if (registered.delete(key)) notify();
  };
}

/** Removes every registered dictionary (for tests). */
export function resetSkeletonLocales(): void {
  registered.clear();
  notify();
}

/** Calls `listener` after `registerSkeletonLocale()`; returns the function that stops it. @exception default-path */
export function subscribeSkeletonLocales(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(): void {
  for (const listener of [...listeners]) listener();
}

/**
 * Strings for `locale`: English, the built-in dictionary of the base language,
 * registered dictionaries (language, then exact tag), then each override in order.
 * Unsupported languages fall back to English.
 */
export function resolveSkeletonStrings(
  locale: string,
  ...overrides: readonly (Readonly<Record<string, unknown>> | undefined)[]
): WarSkeletonStrings {
  const base = SKELETON_DICTIONARIES[builtinKey(locale)];
  return Object.assign(
    {},
    en,
    base,
    registered.get(baseLanguage(locale)),
    registered.get(normalizeCode(locale)),
    ...overrides.map((source) => clean(source)),
  ) as WarSkeletonStrings;
}

/** Replaces `{name}` placeholders; unknown placeholders stay as they are. */
export function interpolate(
  template: string,
  values: Readonly<Record<string, string>>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? (values[name] ?? match) : match,
  );
}

/** Whole non-negative count; invalid values and `NaN` give 0, huge values stay safe integers. */
export function sanitizeLabelCount(value: unknown): number {
  const n =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.trunc(n), Number.MAX_SAFE_INTEGER);
}

/** `Intl.NumberFormat(locale)` of a count; a malformed locale falls back to English. */
export function formatLabelCount(value: unknown, locale: string): string {
  const count = sanitizeLabelCount(value);
  try {
    return new Intl.NumberFormat(locale).format(count);
  } catch {
    return new Intl.NumberFormat('en').format(count);
  }
}
