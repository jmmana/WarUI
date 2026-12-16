/** Locale (`locale`, `numbering-system`): the resolved locale, the label `lang` and `war-locale-change`. */
import { setAttributeValue } from '../../../base/attributes.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent, getButtonBase } from '../button-host.js';
import { getCanonicalLocale } from '../button-intl.js';
import { getContextLocale } from '../button-text.js';
import type { WarButton } from '../war-button.js';

/** `locale` when valid, otherwise the inherited `lang`. */
export function resolveLocale(host: WarButton): string | undefined {
  return getCanonicalLocale(host.locale) ?? getContextLocale(host);
}

/** Warns about an invalid locale, reports changes and writes `lang` when it differs from the context. */
export function createController(host: WarButton): WarFeatureController {
  let warned: string | undefined;
  return {
    updated(changed) {
      if (changed.has('locale')) {
        const { locale } = host;
        if (locale && !getCanonicalLocale(locale) && warned !== locale) {
          warned = locale;
          devWarn('war-button', `Invalid locale "${locale}".`, true);
        }
        if (changed.get('locale') !== locale)
          emitButtonEvent(host, 'locale-change', { locale: resolveLocale(host) });
      }
      const own = getCanonicalLocale(host.locale);
      setAttributeValue(
        getButtonBase(host),
        'lang',
        own === getContextLocale(host) ? undefined : own,
      );
    },
  };
}
