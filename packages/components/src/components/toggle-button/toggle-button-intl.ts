/** Localization, configuration and robustness helpers for WarToggleButton. */

/** Strings a toggle button speaks. */
export interface WarToggleStrings {
  pressed: string;
  notPressed: string;
}

const BUILT_IN: Readonly<Record<string, WarToggleStrings>> = {
  en: { pressed: 'pressed', notPressed: 'not pressed' },
  es: { pressed: 'activado', notPressed: 'desactivado' },
  fr: { pressed: 'activé', notPressed: 'désactivé' },
  de: { pressed: 'aktiviert', notPressed: 'deaktiviert' },
  pt: { pressed: 'ativado', notPressed: 'desativado' },
  it: { pressed: 'attivato', notPressed: 'disattivato' },
  nl: { pressed: 'ingeschakeld', notPressed: 'uitgeschakeld' },
  pl: { pressed: 'włączone', notPressed: 'wyłączone' },
  ru: { pressed: 'включено', notPressed: 'выключено' },
  uk: { pressed: 'увімкнено', notPressed: 'вимкнено' },
  ar: { pressed: 'مفعّل', notPressed: 'غير مفعّل' },
  he: { pressed: 'מופעל', notPressed: 'כבוי' },
  ja: { pressed: 'オン', notPressed: 'オフ' },
  ko: { pressed: '켜짐', notPressed: '꺼짐' },
  'zh-cn': { pressed: '已开启', notPressed: '已关闭' },
  'zh-tw': { pressed: '已開啟', notPressed: '已關閉' },
  hi: { pressed: 'चालू', notPressed: 'बंद' },
  tr: { pressed: 'açık', notPressed: 'kapalı' },
  vi: { pressed: 'đang bật', notPressed: 'đang tắt' },
  id: { pressed: 'aktif', notPressed: 'nonaktif' },
};

const custom = new Map<string, Partial<WarToggleStrings>>();

/** Locales with a built-in dictionary. */
export const TOGGLE_BUILT_IN_LOCALES: readonly string[] = Object.keys(BUILT_IN);

/** Right-to-left base languages. */
const RTL = new Set(['ar', 'he', 'fa', 'ur']);

/**
 * Registers (or extends) the dictionary of a locale; missing keys fall back to English.
 * @exception sync-public-contract: exported function registerToggleLocale is public API; apps call it before the first render.
 */
export function registerToggleLocale(
  code: string,
  dictionary: Partial<WarToggleStrings>,
): void {
  custom.set(code.toLowerCase(), {
    ...custom.get(code.toLowerCase()),
    ...dictionary,
  });
}

/**
 * A valid BCP 47 tag, or `undefined` when the input is empty or malformed.
 * @exception sync-public-contract: called only by the public getter effectiveLocale and the public formatToggleCount, which are synchronous.
 */
export function validLocale(input: unknown): string | undefined {
  if (typeof input !== 'string' || !input.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(input.trim())[0];
  } catch {
    return undefined;
  }
}

/**
 * Maps `es-MX` to `es` and keeps `zh-TW` when it has its own dictionary.
 * @exception sync-public-contract: called only by the public resolveToggleStrings, which is synchronous.
 */
export function dictionaryKey(locale: string): string {
  const lower = locale.toLowerCase();
  if (BUILT_IN[lower] || custom.has(lower)) return lower;
  const base = lower.split('-')[0] ?? 'en';
  if (base === 'zh')
    return lower.includes('hant') || /-(tw|hk|mo)\b/.test(lower)
      ? 'zh-tw'
      : 'zh-cn';
  return BUILT_IN[base] || custom.has(base) ? base : 'en';
}

/**
 * Whether the language is written right to left.
 * @exception sync-public-contract: exported function isRtlLocale is public API; callers read its result at once.
 */
export function isRtlLocale(locale: string): boolean {
  return RTL.has(locale.toLowerCase().split('-')[0] ?? '');
}

/**
 * Spoken state names for a locale: overrides > registered > built-in > English.
 * @exception sync-public-contract: exported function resolveToggleStrings is public API; callers read its result at once.
 */
export function resolveToggleStrings(
  locale: string,
  overrides?: Partial<WarToggleStrings>,
): WarToggleStrings {
  const key = dictionaryKey(locale);
  const english = BUILT_IN['en'] as WarToggleStrings;
  const base = BUILT_IN[key] ?? english;
  const registered = custom.get(key) ?? {};
  const pick = (name: keyof WarToggleStrings): string =>
    [overrides?.[name], registered[name], base[name]].find(
      (v) => typeof v === 'string' && v.trim(),
    ) ?? english[name];
  return { pressed: pick('pressed'), notPressed: pick('notPressed') };
}

/**
 * Name of the pressed or unpressed state in a locale.
 * @exception sync-public-contract: exported function toggleStateName is public API; callers read its result at once.
 */
export function toggleStateName(
  locale: string,
  pressed: boolean,
  overrides?: Partial<WarToggleStrings>,
): string {
  const s = resolveToggleStrings(locale, overrides);
  return pressed ? s.pressed : s.notPressed;
}

/**
 * Formats a numeric badge with `Intl.NumberFormat`; other text is returned unchanged.
 * @exception sync-public-contract: exported function formatToggleCount is public API; callers read its result at once.
 */
export function formatToggleCount(badge: unknown, locale: string): string {
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  const text = String(badge ?? '').trim();
  if (!/^-?\d+(\.\d+)?$/.test(text)) return text;
  const tag = validLocale(locale) ?? 'en';
  try {
    return new Intl.NumberFormat(tag).format(Number(text));
  } catch {
    return text;
  }
}

/**
 * Keeps `value` when it is one of `allowed`, otherwise `fallback`.
 * @exception sync-public-contract: exported function normalizeToggleEnum is public API; callers read its result at once.
 */
export function normalizeToggleEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === 'string' &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/**
 * Looks for a setting on the nearest `<war-ui-config>` ancestor, then on the global `WarUIConfig`.
 * @exception sync-public-contract: called only by the public getter WarToggleButton.effectiveLocale, which is synchronous.
 */
export function toggleConfigValue(
  host: Element,
  name: string,
): string | undefined {
  const near = host.closest('war-ui-config')?.getAttribute(name);
  if (near) return near;
  const global = (globalThis as { WarUIConfig?: Record<string, unknown> })
    .WarUIConfig;
  const value = global?.[name];
  return typeof value === 'string' && value ? value : undefined;
}

/** True when the global `WarUITestMode` flag collapses transitions to zero. @exception default-path */
export function isWarUITestMode(): boolean {
  return (globalThis as { WarUITestMode?: unknown }).WarUITestMode === true;
}

/**
 * Locale to use: explicit prop, configuration, then the language resolved from `lang`.
 * @exception sync-public-contract: called only by the public getter WarToggleButton.effectiveLocale, which is synchronous.
 */
export function pickToggleLocale(
  explicit: unknown,
  configured: unknown,
  fromLang: string,
): string {
  return (
    validLocale(explicit) ??
    validLocale(configured) ??
    validLocale(fromLang) ??
    'en'
  );
}
