import { type SwatchesHost, features } from './features.js';
import { normalize, serializeColor } from './color.js';
import { WarColorPicker } from './war-color-picker.js';
import { lc, rec, type Msgs } from './war-color-picker-i18n-internals.js';
import { localeOf, hasLocale, registerLocale, getMessage, formatMessage } from './war-color-picker-i18n-messages.js';
import { parseNumber, formatNumber, formatPercent, parsePercent, formatHue, parseHue } from './war-color-picker-i18n-numbers.js';

/* ---- direction (COLO-A09-F12, F13) ---- */
const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'ckb', 'dv']);

export const localeDirection = (locale: string): 'ltr' | 'rtl' =>
  RTL.has(lc(locale).split('-')[0]!) ? 'rtl' : 'ltr';

/** Effective direction: own dir, then the nearest ancestor dir, then ltr. */
export function resolvedDirection(host: HTMLElement): 'ltr' | 'rtl' {
  const own = host.getAttribute('dir');
  if (own === 'ltr' || own === 'rtl') return own;
  if (own === 'auto') return localeDirection(localeOf(host));
  const up = host.parentElement?.closest('[dir]')?.getAttribute('dir');
  if (up === 'ltr' || up === 'rtl') return up;
  if (up === 'auto') return localeDirection(localeOf(host));
  const root = host.getRootNode() as ShadowRoot | Document;
  const outer = (root as ShadowRoot).host
    ?.closest?.('[dir]')
    ?.getAttribute('dir');
  return outer === 'rtl' ? 'rtl' : 'ltr';
}


/* ---- runtime locale switching and lazy catalogs (COLO-A09-F17, F20) ---- */
/** Switches locale (and optionally the direction); loads the catalog when a loader exists. */
export async function setLocale(
  host: SwatchesHost,
  locale: string,
): Promise<boolean> {
  const r = rec(host);
  const el = host as unknown as HTMLElement & {
    event(n: string, d: unknown): void;
    requestUpdate(): void;
  };
  r.locale = locale;
  if (r.autoDirection) el.setAttribute('dir', localeDirection(locale));
  const loaders = r.localeLoaders as
    Record<string, () => Promise<Msgs>> | undefined;
  const loader = loaders?.[locale] ?? loaders?.[lc(locale).split('-')[0]!];
  if (!loader || hasLocale(locale)) {
    el.requestUpdate();
    return true;
  }
  r.localeLoading = true;
  el.event('localeLoading', { locale });
  el.requestUpdate();
  try {
    const msgs = await loader();
    if (r.locale !== locale) return false;
    registerLocale(locale, msgs);
    r.localeLoading = false;
    el.event('localeLoad', { locale });
    el.requestUpdate();
    return true;
  } catch (error) {
    r.localeLoading = false;
    el.event('localeError', { locale, error: String(error) });
    el.requestUpdate();
    return false;
  }
}

export { normalize, serializeColor };


declare module './war-color-picker.js' {
  interface WarColorPicker {
    catalogs: Record<string, Record<string, string>> | undefined;
    messages: Record<string, string> | undefined;
    fallbackLocale: string | undefined;
    missingMessageStrategy: 'key' | 'fallback' | 'empty' | undefined;
    onMissingMessage:
      ((detail: { key: string; locale: string }) => void) | undefined;
    showMessageKeys: boolean | undefined;
    channelLabelStyle: 'short' | 'full' | 'none' | undefined;
    useGrouping: boolean | undefined;
    numberInputLeniency: 'strict' | 'accept-dot' | 'any' | undefined;
    parseNumber:
      ((text: string, locale: string) => number | undefined) | undefined;
    percentDisplay: 'percent' | 'fraction' | undefined;
    showUnits: boolean | undefined;
    degreeStyle: 'symbol' | 'word' | undefined;
    numberingSystem: string | undefined;
    acceptNativeDigits: boolean | undefined;
    autoDirection: boolean | undefined;
    mirrorSliders: boolean | undefined;
    mirrorColorArea: boolean | undefined;
    isolateValues: boolean | undefined;
    valueDirection: 'ltr' | 'auto' | undefined;
    localeLoaders:
      Record<string, () => Promise<Record<string, string>>> | undefined;
    localeLoading: boolean | undefined;
    localizedReadout: string[] | undefined;
    readoutFormat: string | undefined;
    getMessage(key: string, vars?: Record<string, string | number>): string;
    formatMessage(text: string, vars?: Record<string, string | number>): string;
    formatNumber(n: number): string;
    parseLocalizedNumber(text: string): number | undefined;
    formatPercent(fraction: number): string;
    parsePercent(text: string): number | undefined;
    formatHue(degrees: number): string;
    parseHue(text: string): number | undefined;
    setLocale(locale: string): Promise<boolean>;
    resolvedDirection(): 'ltr' | 'rtl';
  }
}

const methods: Record<string, (host: SwatchesHost, ...a: never[]) => unknown> =
  {
    getMessage: (h, k: string, v?: Record<string, string | number>) =>
      getMessage(h, k, v),
    formatMessage: (h, t: string, v?: Record<string, string | number>) =>
      formatMessage(h, t, v),
    formatNumber: (h, n: number) => formatNumber(h, n),
    parseLocalizedNumber: (h, t: string) => parseNumber(h, t),
    formatPercent: (h, n: number) => formatPercent(h, n),
    parsePercent: (h, t: string) => parsePercent(h, t),
    formatHue: (h, n: number) => formatHue(h, n),
    parseHue: (h, t: string) => parseHue(h, t),
    setLocale: (h, l: string) => setLocale(h, l),
    resolvedDirection: (h) => resolvedDirection(h),
  };

for (const [name, fn] of Object.entries(methods))
  Object.defineProperty(WarColorPicker.prototype, name, {
    value(this: SwatchesHost, ...args: never[]) {
      return fn(this, ...args);
    },
  });

for (const name of [
  'catalogs',
  'fallbackLocale',
  'missingMessageStrategy',
  'onMissingMessage',
  'showMessageKeys',
  'channelLabelStyle',
  'useGrouping',
  'numberInputLeniency',
  'parseNumber',
  'percentDisplay',
  'showUnits',
  'degreeStyle',
  'numberingSystem',
  'acceptNativeDigits',
  'autoDirection',
  'mirrorSliders',
  'mirrorColorArea',
  'isolateValues',
  'valueDirection',
  'localeLoaders',
  'localeLoading',
  'localizedReadout',
  'readoutFormat',
])
  WarColorPicker.createProperty(name, { attribute: false });

export { features };
export { rec, str } from './war-color-picker-i18n-internals.js';
export { defaultMessages } from './war-color-picker-i18n-catalogs.js';
export { registerLocale, unregisterLocale, hasLocale, localeOf, getMessage, formatMessage } from './war-color-picker-i18n-messages.js';
export type { HueUnit } from './war-color-picker-i18n-numbers.js';
export { formatNumber, asciiDigitsOf, parseNumber, formatPercent, parsePercent, formatHue, parseHue } from './war-color-picker-i18n-numbers.js';
