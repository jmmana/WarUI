import type { WarButton } from '../../components/button/war-button.js';
import type { WarButtonStringKey } from '../../components/button/button-strings.js';
import { resolveButtonString } from '../../components/button/button-strings.js';
import { resolveHostLocale } from './resolve-host-locale.js';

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
