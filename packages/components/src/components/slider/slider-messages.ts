import { getEffectiveBidi } from './slider-locale-props.js';
import { html } from 'lit';
import { detectDirection } from '@warlockcode/warui-core/i18n/locale';
import { formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { abbreviateSliderLabel, convertSliderUnit, formatSliderMessage, getSliderWeekStart, pseudoLocalizeText, resolveUnitSystem, SLIDER_LOCALE_LOADERS, truncateBidiMiddle, validateSliderMessage, type WarSliderLocaleInfo, type WarSliderUnitConversion } from './slider-i18n.js';
import { catalog } from './slider-constants.js';
import type { SliderHost } from './slider-host.js';

/** Executes setMessages for the slider. */
export function setMessages(host: SliderHost, messages: Readonly<Record<string, unknown>> | null, locale?: string,): Record<string, string[]> {
  if (locale && locale.trim()) {
    const rejected = messages ? catalog.register(locale, messages) : {};
    host.requestUpdate();
    return rejected;
  }
  if (!messages) {
    host.messages = null;
    host.requestUpdate();
    return {};
  }
  const accepted: Record<
    string,
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
  > = { ...(host.messages ?? {}) };
  const rejected: Record<string, string[]> = {};
  for (const [key, entry] of Object.entries(messages)) {
    const issues = validateSliderMessage(entry);
    if (issues.length > 0) {
      rejected[key] = issues;
    } else {
      accepted[key] = entry as (typeof accepted)[string];
    }
  }
  host.messages = accepted;
  host.requestUpdate();
  return rejected;
}

/** Executes getLocaleInfo for the slider. */
export function getLocaleInfo(host: SliderHost): WarSliderLocaleInfo {
  const locale = host.resolvedLocale;
  let resolvedCal = host.calendar.trim();
  let resolvedNs = host.numberingSystem.trim();
  if (!resolvedCal) {
    try {
      resolvedCal =
        new Intl.DateTimeFormat(locale).resolvedOptions().calendar || 'gregory';
    } catch {
      resolvedCal = 'gregory';
    }
  }
  if (!resolvedNs) {
    try {
      resolvedNs =
        new Intl.NumberFormat(locale).resolvedOptions().numberingSystem || 'latn';
    } catch {
      resolvedNs = 'latn';
    }
  }
  return {
    locale,
    direction: host.resolvedDirection,
    calendar: resolvedCal,
    numberingSystem: resolvedNs,
    unitSystem: resolveUnitSystem(host.unitSystem, locale),
    weekStart: getSliderWeekStart(locale),
  };
}

/** Executes getUnitConversionHint for the slider. */
export function getUnitConversionHint(host: SliderHost): WarSliderUnitConversion {
  return convertSliderUnit(
    host.internalRaw,
    host.unit,
    host.unitSystem,
  );
}

/** Executes hasTranslatedMessage for the slider. */
export function hasTranslatedMessage(host: SliderHost, key: string): boolean {
  const locale = host.resolvedLocale;
  if (host.messages && Object.hasOwn(host.messages, key)) return true;
  const global = WarUIConfig.get().i18n?.[key];
  if (typeof global === 'string' && global.length > 0) return true;
  if (new Intl.Locale(locale).language === 'en') return false;
  return catalog.has(key, locale);
}

/** Executes isPseudoActive for the slider. */
export function isPseudoActive(host: SliderHost): boolean {
  return Boolean(host.pseudoLocale);
}

/** Executes formatVisualText for the slider. */
export function formatVisualText(host: SliderHost, text: string, options: { translated?: boolean; abbreviate?: boolean } = {},): string {
  if (!text) return text;
  let out = text;
  if (options.abbreviate && host.abbreviate) {
    const maxAbbr =
      typeof host.abbreviate === 'number' && host.abbreviate > 0
        ? host.abbreviate
        : 12;
    out = abbreviateSliderLabel(out, host.resolvedLocale, maxAbbr);
  }
  if (
    host.maxLabelLength !== null &&
    Number.isFinite(host.maxLabelLength) &&
    host.maxLabelLength > 0
  ) {
    out = truncateBidiMiddle(out, host.maxLabelLength, host.resolvedLocale);
  }
  if (isPseudoActive(host)) {
    const mode = host.pseudoLocale;
    out = pseudoLocalizeText(out, {
      expand: mode !== 'accent',
      accent: mode !== 'rtl',
      markUntranslated: true,
      translated: Boolean(options.translated),
    });
  }
  return out;
}

/** Executes visualMessage for the slider. */
export function formatVisualMessage(host: SliderHost, key: string, values: Readonly<Record<string, string | number>> = {},): string {
  const raw = host.getMessage(key, values);
  if (!isPseudoActive(host)) return raw;
  return host.formatVisualText(raw, {
    translated: hasTranslatedMessage(host, key),
  });
}

/** Executes renderBidi for the slider. */
export function renderBidi(host: SliderHost, rawText: string, displayText = rawText) {
  if (!host.isolate || getEffectiveBidi(host) === 'off') {
    return displayText;
  }
  const dir =
    getEffectiveBidi(host) === 'plaintext'
      ? 'auto'
      : (detectDirection(rawText) ?? 'auto');
  return html`<bdi class="bidi-isolate" dir=${dir}>${displayText}</bdi>`;
}

/** Executes message for the slider. */
export function formatSliderCatalogMessage(host: SliderHost, key: string, values: Readonly<Record<string, string | number>> = {},): string {
  const locale = host.resolvedLocale;
  const ownMsg =
    host.messages && Object.hasOwn(host.messages, key)
      ? host.messages[key]
      : undefined;
  if (ownMsg !== undefined) {
    const issues = validateSliderMessage(ownMsg);
    if (issues.length === 0) {
      return formatSliderMessage(
        ownMsg,
        locale,
        values,
        host.pluralRules,
        host.numberingSystem,
      );
    }
  }
  const global = WarUIConfig.get().i18n?.[key];
  if (typeof global === 'string' && global) {
    return formatMessage(global, locale, values);
  }
  return catalog.format(key, hydrating.has(host) ? 'en' : locale, values);
}

/** The longest the first paint waits for the texts; after it, it paints in English. */
const FIRST_PAINT_WAIT_MS = 500;

/** The hosts hydrating server markup, whose first render uses the English texts. */
const hydrating = new WeakSet<SliderHost>();

/** The built-in download the locale still needs, if any. */
function getPendingTexts(host: SliderHost): Promise<void> | undefined {
  const locale = host.resolvedLocale;
  const lang = locale.split('-')[0]!.toLowerCase();
  const loader = SLIDER_LOCALE_LOADERS[lang];
  if (!loader || catalog.has('sliderField', locale)) return undefined;
  return loader().then((pack) => {
    if (!catalog.has('sliderField', locale)) catalog.register(lang, pack);
  });
}

/**
 * Run the first update so the slider is never left unpainted or half translated.
 * Server markup is hydrated in English and translated by the next update, because
 * Lit keeps the server text where the first client value differs from it.
 * A client render waits for its language, but only for a moment.
 */
export function handleFirstPaint(host: SliderHost, update: () => void): void | Promise<void> {
  if (host.renderRoot.querySelector(':not(style)')) {
    if (!SLIDER_LOCALE_LOADERS[host.resolvedLocale.split('-')[0]!.toLowerCase()])
      return update();
    hydrating.add(host);
    try {
      update();
    } finally {
      hydrating.delete(host);
    }
    host.requestUpdate();
    return undefined;
  }
  const texts = getPendingTexts(host);
  if (!texts) return update();
  return new Promise<void>((done) => {
    const timer = setTimeout(done, FIRST_PAINT_WAIT_MS);
    // A failure paints in English; `syncCatalog` asks again on a later update.
    const settle = () => {
      clearTimeout(timer);
      done();
    };
    void texts.then(settle, settle);
  }).then(update);
}

/** Executes syncCatalog for the slider. */
export function syncCatalog(host: SliderHost): void {
  const locale = host.resolvedLocale;
  if (locale === host.loadedLocale) return;
  host.loadedLocale = locale;
  const lang = (() => {
    try {
      return new Intl.Locale(locale).language;
    } catch {
      return 'en';
    }
  })();
  const extraLoader = SLIDER_LOCALE_LOADERS[lang];
  const extraPromise =
    extraLoader && !catalog.has('sliderField', locale)
      ? extraLoader().then((pack) => {
          if (!catalog.has('sliderField', locale)) {
            catalog.register(lang, pack);
          }
        })
      : Promise.resolve();
  void Promise.all([catalog.load(locale), extraPromise]).then(
    () => {
      if (host.isConnected && host.loadedLocale === locale) {
        host.requestUpdate();
      }
    },
    () => {
      // English stays; the next update asks for the texts again.
      if (host.loadedLocale === locale) host.loadedLocale = undefined;
    },
  );
}
