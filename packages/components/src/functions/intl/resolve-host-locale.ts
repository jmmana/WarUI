import type { WarButton } from '../../components/button/war-button.js';
import { getCanonicalLocale } from '../../components/button/button-intl.js';
import { getContextLocale } from './get-context-locale.js';

/** `locale` when valid, otherwise the inherited `lang`. */
export function resolveHostLocale(host: WarButton): string | undefined {
  return getCanonicalLocale(host.locale) ?? getContextLocale(host);
}
