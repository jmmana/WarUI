import { registerDataViewFeatures } from './features.js';
import { getResolvedLocale } from './i18n.js';

interface SearchHost extends HTMLElement {
  locale?: string;
  searchSensitivity?: 'base' | 'accent' | 'case' | 'variant';
  searchCaseSensitive?: boolean;
  [key: string]: unknown;
}

/**
 * Folds text for matching: NFC, locale case folding (Turkish dotless i),
 * and for sensitivity 'base' also diacritics and German sharp s.
 * 'accent' keeps marks but ignores case, 'case' ignores marks but keeps case,
 * 'variant' keeps both.
 */
export function foldSearch(host: SearchHost, text: string): string {
  const locale = host.locale || getResolvedLocale(host as never);
  const sensitivity = host.searchSensitivity;
  const ignoreCase =
    sensitivity === 'base' || sensitivity === 'accent'
      ? true
      : sensitivity === 'case' || sensitivity === 'variant'
        ? false
        : !host.searchCaseSensitive;
  const ignoreMarks = sensitivity === 'base' || sensitivity === 'case';
  let out = text.normalize('NFC');
  if (ignoreCase) out = out.toLocaleLowerCase(locale);
  if (ignoreMarks) {
    out = out.normalize('NFD').replace(/\p{M}/gu, '');
    if (ignoreCase) out = out.replace(/ß/g, 'ss');
  }
  return out;
}

registerDataViewFeatures({ foldSearch: foldSearch });
