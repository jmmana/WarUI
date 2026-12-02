/** Resolves an element, document or navigator language to a valid Intl locale. */
export function resolveLocale(
  elementLanguage?: string | null,
  documentLanguage?: string | null,
  navigatorLanguages: readonly string[] = [],
): string {
  for (const entry of [
    elementLanguage,
    documentLanguage,
    ...navigatorLanguages,
  ]) {
    const candidate = entry?.trim();
    if (!candidate) continue;
    try {
      const [locale] = Intl.getCanonicalLocales(candidate);
      if (locale) return locale;
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  return 'en';
}

const rtlScripts = new Set([
  'Arab',
  'Hebr',
  'Thaa',
  'Nkoo',
  'Adlm',
  'Rohg',
  'Syrc',
  'Samr',
  'Mand',
]);

const strongRtl = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/u;

/**
 * Detects the direction of a text from its first strong letter, as
 * `dir="auto"` does. Returns undefined when the text has no letters.
 */
export function detectDirection(text: string): 'ltr' | 'rtl' | undefined {
  for (const char of text) {
    if (strongRtl.test(char) && /\p{L}/u.test(char)) return 'rtl';
    if (/\p{L}/u.test(char)) return 'ltr';
  }
  return undefined;
}

/** Resolves an explicit direction or derives it from the locale script. */
export function resolveDirection(
  locale: string,
  elementDirection?: string | null,
  documentDirection?: string | null,
): 'ltr' | 'rtl' {
  for (const entry of [elementDirection, documentDirection]) {
    const direction = entry?.trim().toLowerCase();
    if (direction === 'ltr' || direction === 'rtl') return direction;
    if (direction === 'auto') break;
  }
  const script = new Intl.Locale(resolveLocale(locale)).maximize().script;
  return script && rtlScripts.has(script) ? 'rtl' : 'ltr';
}
