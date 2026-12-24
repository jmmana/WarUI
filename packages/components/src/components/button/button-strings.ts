
import { formatPseudoLocale } from '../../functions/intl/format-pseudo-locale.js';
import { formatBidiSafeText } from '../../functions/intl/format-bidi-safe-text.js';
export { syncButtonStringsListener } from '../../functions/intl/sync-button-strings-listener.js';
export { setGlobalI18nProvider } from '../../functions/intl/set-global-i18n-provider.js';
export { setScopedI18nProvider } from '../../functions/intl/set-scoped-i18n-provider.js';
export { setPseudoLocale } from '../../functions/intl/set-pseudo-locale.js';
export { setButtonStringDebug } from '../../functions/intl/set-button-string-debug.js';
export { formatPseudoLocale } from '../../functions/intl/format-pseudo-locale.js';
/** Public name of `formatPseudoLocale`. */
export const pseudoLocalise = formatPseudoLocale;

export { formatInterpolation } from '../../functions/intl/format-interpolation.js';
export { resolveButtonString } from '../../functions/intl/resolve-button-string.js';
export { formatBidiSafeText } from '../../functions/intl/format-bidi-safe-text.js';
/** Public name of `formatBidiSafeText`. */
export const sanitizeBidi = formatBidiSafeText;

/** Catalogue of every string WarButton generates, with English defaults. */
export const BUTTON_STRINGS = {
  /** Announced when a button starts loading. */
  loading: 'Loading',
  /** Announced when loading ends and announceLoaded is set. */
  loaded: 'Loaded',
  /** Copy feedback after a successful clipboard write. */
  copied: 'Copied',
  /** Copy feedback when the clipboard write fails. */
  copyFailed: 'Copy failed',
  close: 'Close',
  moreOptions: 'More options',
  dismiss: 'Dismiss',
  /** Plural forms for the badge announcement; `{count}` is the exact count. */
  badgeCount: {
    one: '{count} new notification',
    other: '{count} new notifications',
  },
} as const;

export type WarButtonStringKey = keyof typeof BUTTON_STRINGS;
export type WarButtonPluralForms = Partial<
  Record<Intl.LDMLPluralRule, string>
> & { other: string };
export type WarButtonLabels = Partial<
  Record<Exclude<WarButtonStringKey, 'badgeCount'>, string>
> & { badgeCount?: string | WarButtonPluralForms };

/** Bridge from WarButton string lookups to any i18n system. */
export interface WarButtonI18nProvider {
  t(
    key: string,
    params: Record<string, string | number>,
    locale: string | undefined,
  ): string | undefined;
  locale?: string;
  onChange?(listener: () => void): () => void;
}

export interface WarPseudoLocale {
  /** Percentage of extra length, 0 to 100. */
  expansion: number;
  markers: boolean;
  /** Pair with `dir="rtl"` to mirror the layout using Latin glyphs. */
  forceRtl: boolean;
}

export const listeners = new Set<() => void>();
export const stringsState: {
  globalProvider?: WarButtonI18nProvider;
  pseudo?: WarPseudoLocale;
  debugKeys: boolean;
} = { debugKeys: false };
export const scoped = new WeakMap<Element, WarButtonI18nProvider>();

export const ACCENTS: Record<string, string> = {
  a: 'à',
  e: 'é',
  i: 'î',
  o: 'ô',
  u: 'ü',
  A: 'Å',
  E: 'É',
  I: 'Î',
  O: 'Ô',
  U: 'Û',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
};

export interface ResolveStringInput {
  key: WarButtonStringKey;
  params?: Record<string, string | number>;
  locale?: string;
  labels?: WarButtonLabels;
  provider?: WarButtonI18nProvider;
  host?: Element;
  /** Skip catalogue defaults (used for optional badge plurals). */
  noDefault?: boolean;
}

export type WarButtonBidiMode = 'strip' | 'balance' | 'off';

export const BIDI_CONTROLS = /[‪-‮⁦-⁩]/gu;

export interface BidiSanitized {
  text: string;
  removed: number;
  kinds: string[];
}

export const BIDI_NAMES: Record<string, string> = {
  '‪': 'LRE',
  '‫': 'RLE',
  '‬': 'PDF',
  '‭': 'LRO',
  '‮': 'RLO',
  '⁦': 'LRI',
  '⁧': 'RLI',
  '⁨': 'FSI',
  '⁩': 'PDI',
};

// Names published in 2.0.0.
export { syncButtonStringsListener as onButtonStringsChange } from '../../functions/intl/sync-button-strings-listener.js';
export { formatInterpolation as interpolate } from '../../functions/intl/format-interpolation.js';
