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

const listeners = new Set<() => void>();
let globalProvider: WarButtonI18nProvider | undefined;
let pseudo: WarPseudoLocale | undefined;
let debugKeys = false;
const scoped = new WeakMap<Element, WarButtonI18nProvider>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

/** Subscribes to global provider, pseudo-locale and debug changes. */
export function onButtonStringsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setGlobalI18nProvider(
  provider: WarButtonI18nProvider | undefined,
): void {
  globalProvider = provider;
  notify();
}

/** Scopes a provider to one container; it beats the global provider. */
export function setScopedI18nProvider(
  container: Element,
  provider: WarButtonI18nProvider | undefined,
): void {
  if (provider) scoped.set(container, provider);
  else scoped.delete(container);
  notify();
}

export function setPseudoLocale(
  options: Partial<WarPseudoLocale> | undefined,
): void {
  pseudo = options && {
    expansion: options.expansion ?? 30,
    markers: options.markers ?? true,
    forceRtl: options.forceRtl ?? false,
  };
  notify();
}

/** Shows the key instead of the text so translators spot gaps. */
export function setButtonStringDebug(on: boolean): void {
  debugKeys = on;
  notify();
}

const ACCENTS: Record<string, string> = {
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

/** Deterministic accenting, expansion and bracketing; placeholders stay. */
export function pseudoLocalise(text: string, options: WarPseudoLocale): string {
  let out = '';
  let depth = 0;
  for (const char of text) {
    if (char === '{') depth++;
    out += depth > 0 ? char : (ACCENTS[char] ?? char);
    if (char === '}') depth = Math.max(0, depth - 1);
  }
  const extra = Math.ceil((text.length * options.expansion) / 100);
  out += '~'.repeat(extra);
  return options.markers ? `[${out}]` : out;
}

export function interpolate(
  text: string,
  params: Record<string, string | number>,
): string {
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

function pickPlural(
  value: string | WarButtonPluralForms,
  count: number,
  locale: string | undefined,
): string {
  if (typeof value === 'string') return value;
  const category = new Intl.PluralRules(locale || undefined).select(count);
  return value[category] ?? value.other;
}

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

function findScoped(
  host: Element | undefined,
): WarButtonI18nProvider | undefined {
  for (let node = host?.parentElement; node; node = node.parentElement) {
    const provider = scoped.get(node);
    if (provider) return provider;
  }
  return undefined;
}

/** Precedence: labels, own provider, scoped, global, English default. */
export function resolveButtonString(
  input: ResolveStringInput,
): string | undefined {
  const params = input.params ?? {};
  const count = typeof params.count === 'number' ? params.count : 1;
  if (debugKeys) return input.key;
  const own = input.labels?.[input.key];
  if (own !== undefined) {
    return interpolate(pickPlural(own, count, input.locale), params);
  }
  const provider = input.provider ?? findScoped(input.host) ?? globalProvider;
  const locale = input.locale ?? provider?.locale;
  const provided = provider?.t(input.key, params, locale);
  let text = provided;
  if (text === undefined) {
    if (input.noDefault) return undefined;
    text = interpolate(
      pickPlural(BUTTON_STRINGS[input.key], count, locale),
      params,
    );
  }
  return pseudo ? pseudoLocalise(text, pseudo) : text;
}

export type WarButtonBidiMode = 'strip' | 'balance' | 'off';

const BIDI_CONTROLS = /[‪-‮⁦-⁩]/gu;

export interface BidiSanitized {
  text: string;
  removed: number;
  kinds: string[];
}

const BIDI_NAMES: Record<string, string> = {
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

/** Strips every bidi control, or balances open ones at the end. */
export function sanitizeBidi(
  text: string,
  mode: WarButtonBidiMode,
): BidiSanitized {
  if (mode === 'off') return { text, removed: 0, kinds: [] };
  if (mode === 'strip') {
    const kinds = new Set<string>();
    const clean = text.replace(BIDI_CONTROLS, (char) => {
      kinds.add(BIDI_NAMES[char] ?? char);
      return '';
    });
    return {
      text: clean,
      removed: text.length - clean.length,
      kinds: [...kinds],
    };
  }
  let embeddings = 0;
  let isolates = 0;
  for (const char of text) {
    if ('‪‫‭‮'.includes(char)) embeddings++;
    else if (char === '‬') embeddings = Math.max(0, embeddings - 1);
    else if ('⁦⁧⁨'.includes(char)) isolates++;
    else if (char === '⁩') isolates = Math.max(0, isolates - 1);
  }
  const kinds: string[] = [];
  if (embeddings) kinds.push('PDF');
  if (isolates) kinds.push('PDI');
  return {
    text: text + '‬'.repeat(embeddings) + '⁩'.repeat(isolates),
    removed: 0,
    kinds,
  };
}
