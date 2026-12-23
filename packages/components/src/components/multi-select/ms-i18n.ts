/** Message bundles, locale fallback, plural/number/list formatting for WarMultiSelect. */
export type MsMessages = Record<string, string>;

export const MS_EN: MsMessages = {
  noResults: 'No results',
  loading: 'Loading…',
  error: 'Could not load results',
  selectAll: 'Select all',
  clearAll: 'Clear all',
  'count.one': '{n} selected',
  'count.other': '{n} selected',
  'results.one': '{n} result available',
  'results.other': '{n} results available',
  overflow: '{n} more selected, show all',
  limit: '{count} of {max} selected',
  'error.required': 'Please select at least one option.',
  'error.min': 'Select at least {n} options.',
  'error.max': 'Select at most {n} options.',
  'error.orphan': 'Some selected values are no longer available.',
  'error.pending': 'Checking…',
  'error.failed': 'The selection could not be checked.',
  'error.validator': 'The selection could not be checked.',
};

export const MS_ES: MsMessages = {
  noResults: 'Sin resultados',
  loading: 'Cargando…',
  error: 'No se pudieron cargar los resultados',
  selectAll: 'Seleccionar todo',
  clearAll: 'Borrar todo',
  'count.one': '{n} seleccionado',
  'count.other': '{n} seleccionados',
  'results.one': '{n} resultado disponible',
  'results.other': '{n} resultados disponibles',
  overflow: '{n} más seleccionados, mostrar todos',
  limit: '{count} de {max} seleccionados',
  'error.required': 'Seleccione al menos una opción.',
  'error.min': 'Seleccione al menos {n} opciones.',
  'error.max': 'Seleccione como máximo {n} opciones.',
  'error.orphan': 'Algunos valores seleccionados ya no están disponibles.',
  'error.pending': 'Comprobando…',
  'error.failed': 'No se pudo comprobar la selección.',
  'error.validator': 'No se pudo comprobar la selección.',
};

/** Locale chain: `es-MX` falls back to `es`, then to the default locale. */
export function msFallbackChain(locale: string, fallback = 'en'): string[] {
  const parts = locale.split('-');
  const chain: string[] = [];
  for (let i = parts.length; i > 0; i--)
    chain.push(parts.slice(0, i).join('-'));
  if (!chain.includes(fallback)) chain.push(fallback);
  return chain;
}

export interface MsI18nOptions {
  bundles?: Record<string, MsMessages>;
  fallback?: string;
  onMissing?: (key: string, locale: string) => void;
}

/** Message catalog with runtime locale switching, fallback chain and diagnostics. */
export class MsI18n {
  private readonly bundles: Record<string, MsMessages>;
  private readonly fallback: string;
  private readonly onMissing:
    ((key: string, locale: string) => void) | undefined;
  readonly missing = new Set<string>();
  locale: string;

  constructor(locale = 'en', options: MsI18nOptions = {}) {
    this.locale = locale;
    this.fallback = options.fallback ?? 'en';
    this.onMissing = options.onMissing;
    this.bundles = { en: MS_EN, es: MS_ES, ...options.bundles };
  }

  setLocale(locale: string): void {
    this.locale = locale;
  }

  addBundle(locale: string, messages: MsMessages): void {
    this.bundles[locale] = { ...this.bundles[locale], ...messages };
  }

  /** Registers a bundle fetched on demand (lazy loading). */
  async loadBundle(
    locale: string,
    loader: (locale: string) => Promise<MsMessages>,
  ): Promise<void> {
    if (!this.bundles[locale]) this.addBundle(locale, await loader(locale));
  }

  has(locale: string): boolean {
    return locale in this.bundles;
  }

  /** Looks the key up through the fallback chain; unknown keys return the key. */
  t(key: string, params: Record<string, string | number> = {}): string {
    for (const l of msFallbackChain(this.locale, this.fallback)) {
      const text = this.bundles[l]?.[key];
      if (text !== undefined) return msInterpolate(text, params, this.locale);
    }
    this.missing.add(`${this.locale}:${key}`);
    this.onMissing?.(key, this.locale);
    return key;
  }

  /** Pluralised count summary, e.g. "3 seleccionados". */
  count(n: number): string {
    return this.plural('count', n);
  }

  /** Message `base.<category>` chosen with Intl.PluralRules, falling back to `.other`. */
  plural(base: string, n: number): string {
    const category = new Intl.PluralRules(this.locale).select(n);
    const key = `${base}.${category}`;
    const found = msFallbackChain(this.locale, this.fallback).some(
      (l) => this.bundles[l]?.[key] !== undefined,
    );
    return this.t(found ? key : `${base}.other`, { n });
  }
}

/** Replaces `{name}` tokens; numbers are formatted for the locale. */
export function msInterpolate(
  template: string,
  params: Record<string, string | number>,
  locale = 'en',
): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = params[k];
    if (v === undefined) return m;
    return typeof v === 'number' ? new Intl.NumberFormat(locale).format(v) : v;
  });
}

/** Sorts labels with the locale collation (accents, case, numeric). */
export function msCollate(labels: readonly string[], locale: string): string[] {
  const c = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  return [...labels].sort(c.compare);
}

/** Groups sorted by collation, options inside each group sorted too. */
export function msCollateGroups(
  groups: Record<string, readonly string[]>,
  locale: string,
): { group: string; items: string[] }[] {
  return msCollate(Object.keys(groups), locale).map((group) => ({
    group,
    items: msCollate(groups[group] ?? [], locale),
  }));
}

/** Joins selected labels with the locale list pattern ("a, b y c"). */
export function msFormatList(
  labels: readonly string[],
  locale: string,
  type: 'conjunction' | 'disjunction' = 'conjunction',
): string {
  return new Intl.ListFormat(locale, { style: 'long', type }).format(labels);
}

/** Pseudo-localisation: accents and padding to expose clipped or hard-coded text. */
export function msPseudoLocalize(text: string, expansion = 0.3): string {
  const map: Record<string, string> = {
    a: 'à',
    e: 'é',
    i: 'í',
    o: 'ô',
    u: 'ü',
    A: 'Å',
    E: 'É',
    I: 'Î',
    O: 'Ø',
    U: 'Û',
  };
  const body = text.replace(/[aeiouAEIOU]/g, (c) => map[c] ?? c);
  return `[${body}${'~'.repeat(Math.ceil(text.length * expansion))}]`;
}

/** Splits free text by the separators of a locale (comma, Arabic comma, ideographic comma, semicolon). */
export function msSplitTags(text: string, extra = ''): string[] {
  const re = new RegExp(`[,;\\u060C\\u3001\\uFF0C${extra}\\n]+`);
  return text
    .split(re)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Text direction of a locale, or detected from the first strong character. */
export function msDirection(localeOrText: string): 'ltr' | 'rtl' {
  const rtlLang = /^(ar|he|fa|ur|ps|sd|yi|dv|ug)(-|$)/i;
  if (rtlLang.test(localeOrText)) return 'rtl';
  return /[֐-ࣿ]/.test(localeOrText) ? 'rtl' : 'ltr';
}

/** A built-in text in the field's language; `messages` entries replace it. */
export function getLocalText(
  host: { locale: string; messages: Readonly<Record<string, string>> | undefined },
  key: string,
  params: Record<string, string | number> = {},
): string {
  const locale = host.locale || 'en';
  const override = host.messages?.[key];
  return override === undefined
    ? new MsI18n(locale).t(key, params)
    : msInterpolate(override, params, locale);
}
