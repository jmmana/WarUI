import type { WarButton } from '../../components/button/war-button.js';
import { getCanonicalLocale } from '../../components/button/button-intl.js';

/** The inherited `lang` of the button, canonicalised. */
export function getContextLocale(host: WarButton): string | undefined {
  return getCanonicalLocale(
    host.parentElement?.closest('[lang]')?.getAttribute('lang') ??
      (host.getAttribute('lang') || undefined),
  );
}
