import { RTL_SCRIPTS } from '../../components/button/button-intl.js';

/** Returns the locale direction. */
export function getLocaleDirection(tag: string): 'ltr' | 'rtl' {
  const script = new Intl.Locale(tag).maximize().script ?? '';
  return RTL_SCRIPTS.has(script) ? 'rtl' : 'ltr';
}
