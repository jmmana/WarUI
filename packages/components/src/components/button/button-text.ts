/** Locale and catalogue strings of one button, shared by its features. */
import { getCanonicalLocale } from './button-intl.js';
import { resolveButtonString, type WarButtonStringKey } from './button-strings.js';
import type { WarButton } from './war-button.js';

/** The inherited `lang` of the button, canonicalised. */
export function getContextLocale(host: WarButton): string | undefined {
  return getCanonicalLocale(
    host.parentElement?.closest('[lang]')?.getAttribute('lang') ??
      (host.getAttribute('lang') || undefined),
  );
}

/** `locale` when valid, otherwise the inherited `lang`. */
export function resolveHostLocale(host: WarButton): string | undefined {
  return getCanonicalLocale(host.locale) ?? getContextLocale(host);
}

/** One catalogue string for this button's locale, labels and provider. */
export function getButtonString(
  host: WarButton,
  key: WarButtonStringKey,
  params?: Record<string, string | number>,
  noDefault?: boolean,
): string | undefined {
  return resolveButtonString({
    key,
    params,
    noDefault,
    locale: resolveHostLocale(host),
    labels: host.labels,
    provider: host.i18nProvider,
    host,
  });
}
