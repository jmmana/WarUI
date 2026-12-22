import {
  getValidBcp47Locale,
  type WarTextAreaLocaleChangeDetail,
  formatTextAreaMessage,
  getPseudoLocaleText,
} from './text-area-i18n-helpers.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { catalog } from './text-area-catalog.js';
import type { WarTextAreaStrings } from './text-area-strings-type.js';
import { type Message, validateMessage } from '@warlockcode/warui-core';
import type { WarTextAreaHost } from './text-area-host.js';

/** Active locale for the text area. @exception default-path */
export function getLocale(host: WarTextAreaHost): string {
  const fixed = getValidBcp47Locale(host.fixedLocale);
  if (fixed) return fixed;
  return resolveLocale(
    getValidBcp47Locale(host.locale) ??
      getValidBcp47Locale(closestAttribute(host, 'lang', () => true, true)),
    getValidBcp47Locale(host.ownerDocument.documentElement.lang),
  );
}

/** Preload catalog for for the text area. @exception default-path */
export function handlePreloadCatalogFor(
  host: WarTextAreaHost,
  locale: string,
): void {
  if (locale === host.lastLoadedLocale) return;
  host.lastLoadedLocale = locale;
  if (catalog.has('textAreaField', locale)) return;
  void catalog.load(locale).then(() => {
    if (
      host.isConnected &&
      getLocale(host) === locale &&
      catalog.has('textAreaField', locale)
    ) {
      host.requestUpdate();
    }
  });
}

/** Sync locale change for the text area. @exception default-path */
export function syncLocaleChange(host: WarTextAreaHost): void {
  const nextLocale = getLocale(host);
  handlePreloadCatalogFor(host, nextLocale);
  if (host.lastNotifiedLocale === undefined) {
    host.lastNotifiedLocale = nextLocale;
    return;
  }
  if (nextLocale === host.lastNotifiedLocale) return;
  const previous = host.lastNotifiedLocale;
  host.lastNotifiedLocale = nextLocale;
  host.emit<WarTextAreaLocaleChangeDetail>('text-area-localechange', {
    locale: nextLocale,
    previous,
    direction: host.resolvedDirection,
  });
  if (host.announceLevel === 'verbose') {
    host.announce(
      getMessage(host, 'textAreaLocaleChanged', { locale: nextLocale }),
    );
  }
}

/** Resolve message template for the text area. @exception default-path */
export function resolveMessageTemplate(
  host: WarTextAreaHost,
  key: keyof WarTextAreaStrings,
  locale: string,
): { template?: Message; untranslated: boolean } {
  const msgOverride = host.messages?.[key];
  if (msgOverride !== undefined && validateMessage(msgOverride).length === 0) {
    return { template: msgOverride, untranslated: false };
  }
  const i18nOverride = host.i18n?.[key];
  if (
    i18nOverride !== undefined &&
    validateMessage(i18nOverride).length === 0
  ) {
    return { template: i18nOverride, untranslated: false };
  }
  const hasLocaleEntry = catalog.has(key, locale);
  if (!hasLocaleEntry) {
    void catalog.load(locale).then(() => {
      if (host.isConnected && catalog.has(key, locale)) host.requestUpdate();
    });
  }
  const isNonEnglish = !locale.toLowerCase().startsWith('en');
  return { untranslated: isNonEnglish && !hasLocaleEntry };
}

/** T for the text area. @exception default-path */
export function getMessage(
  host: WarTextAreaHost,
  key: keyof WarTextAreaStrings,
  values: Readonly<Record<string, string | number>> = {},
): string {
  const locale = getLocale(host);
  const { template } = resolveMessageTemplate(host, key, locale);
  if (template !== undefined) {
    return formatTextAreaMessage(template, locale, values, {
      numberingSystem: host.numberingSystem,
      numberFormat: host.numberFormat,
      pluralRules: host.pluralRules,
    });
  }
  let result = catalog.format(key, locale, values);
  const numericEntries = Object.entries(values)
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
    .sort((a, b) => String(b[1]).length - String(a[1]).length);
  for (const [, numVal] of numericEntries) {
    const formatted = host.formatNumber(numVal);
    const raw = String(numVal);
    if (formatted && formatted !== raw) {
      const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(
        new RegExp(`(?<!\\d)${escaped}(?!\\d)`, 'g'),
        formatted,
      );
    }
  }
  return result;
}

/** T visual for the text area. */
export function handleTVisual(
  host: WarTextAreaHost,
  key: keyof WarTextAreaStrings,
  values: Readonly<Record<string, string | number>> = {},
): string {
  const base = getMessage(host, key, values);
  if (!host.pseudoLocale) return base;
  const { untranslated } = resolveMessageTemplate(host, key, getLocale(host));
  return getPseudoLocaleText(base, untranslated);
}

/** Pseudo display for the text area. @exception default-path */
export function handlePseudoDisplay(
  host: WarTextAreaHost,
  text: string,
): string {
  return host.pseudoLocale && text ? getPseudoLocaleText(text, false) : text;
}
