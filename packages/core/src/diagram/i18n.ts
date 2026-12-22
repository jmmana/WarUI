/**
 * Internationalisation of WarDiagram (A24): message dictionaries with a
 * fallback chain, plural and interpolation, locale-aware numbers and dates,
 * direction handling and bidi-safe text helpers. No DOM access.
 */

import { DIAGRAM_TOOLBAR_TEXTS } from './i18n-toolbar.js';

export type DiagramMessages = Record<string, string>;
export type DiagramTextDirection = 'ltr' | 'rtl';
export type DiagramTextDirectionOption = DiagramTextDirection | 'auto';

export const DEFAULT_DIAGRAM_MESSAGES: Readonly<DiagramMessages> = {
  ...DIAGRAM_TOOLBAR_TEXTS.en,
  'toolbar.label': 'Diagram viewport controls',
  'toolbar.zoomOut': 'Zoom out',
  'toolbar.zoomIn': 'Zoom in',
  'toolbar.zoomPercent': 'Zoom percentage',
  'toolbar.zoomPreset': 'Zoom preset',
  'toolbar.fit': 'Fit diagram',
  'toolbar.fitSelection': 'Fit selection',
  'toolbar.addTable': 'Add table',
  'toolbar.autoLayout': 'Auto layout',
  'toolbar.snap': 'Snap to grid',
  'toolbar.export': 'Export',
  'toolbar.import': 'Import JSON',
  'toolbar.undo': 'Undo',
  'toolbar.redo': 'Redo',
  'toolbar.back': 'Back to previous viewport',
  'toolbar.forward': 'Forward to next viewport',
  'find.label': 'Find',
  'find.previous': 'Previous match',
  'find.next': 'Next match',
  'find.close': 'Close find bar',
  'find.count': '{index} of {total}',
  'minimap.label': 'Diagram overview',
  'selection.count': '{count, plural, =0 {Nothing selected} one {# item selected} other {# items selected}}',
  'nodes.count': '{count, plural, one {# node} other {# nodes}}',
  'zoom.value': 'Zoom {zoom}',
  'canvas.empty': 'The diagram is empty',
};

/** Spanish chrome strings bundled with the component. */
export const SPANISH_DIAGRAM_MESSAGES: Readonly<DiagramMessages> = {
  ...DIAGRAM_TOOLBAR_TEXTS.es,
  'toolbar.label': 'Controles de vista del diagrama',
  'toolbar.zoomOut': 'Alejar',
  'toolbar.zoomIn': 'Acercar',
  'toolbar.zoomPercent': 'Porcentaje de zoom',
  'toolbar.zoomPreset': 'Zoom predefinido',
  'toolbar.fit': 'Ajustar diagrama',
  'toolbar.fitSelection': 'Ajustar selección',
  'toolbar.addTable': 'Añadir tabla',
  'toolbar.autoLayout': 'Distribución automática',
  'toolbar.snap': 'Ajustar a la cuadrícula',
  'toolbar.export': 'Exportar',
  'toolbar.import': 'Importar JSON',
  'toolbar.undo': 'Deshacer',
  'toolbar.redo': 'Rehacer',
  'toolbar.back': 'Volver a la vista anterior',
  'toolbar.forward': 'Ir a la vista siguiente',
  'find.label': 'Buscar',
  'find.previous': 'Coincidencia anterior',
  'find.next': 'Coincidencia siguiente',
  'find.close': 'Cerrar la barra de búsqueda',
  'find.count': '{index} de {total}',
  'minimap.label': 'Vista general del diagrama',
  'selection.count': '{count, plural, =0 {Nada seleccionado} one {# elemento seleccionado} other {# elementos seleccionados}}',
  'nodes.count': '{count, plural, one {# nodo} other {# nodos}}',
  'zoom.value': 'Zoom {zoom}',
  'canvas.empty': 'El diagrama está vacío',
};

export const BUNDLED_DIAGRAM_MESSAGES: Readonly<Record<string, Readonly<DiagramMessages>>> = {
  en: DEFAULT_DIAGRAM_MESSAGES,
  es: SPANISH_DIAGRAM_MESSAGES,
};

const RTL_LANGUAGES = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'dv', 'ug']);

/** Validates a BCP 47 tag loosely and returns the canonical form or undefined. */
export function canonicalLocale(tag: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}

/** pt-BR -> [pt-BR, pt]; zh-Hant-TW -> [zh-Hant-TW, zh-Hant, zh]. */
export function truncateLocale(tag: string): string[] {
  const parts = tag.split('-');
  const out: string[] = [];
  for (let n = parts.length; n >= 1; n -= 1) out.push(parts.slice(0, n).join('-'));
  return out;
}

/**
 * Resolution order: exact locale, base subtags, configured fallbacks (each
 * truncated too), then built-in English. Duplicates (and so cycles) are dropped.
 */
export function localeChain(locale: string, fallbacks: readonly string[] = []): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [locale, ...fallbacks, 'en']) {
    const tag = canonicalLocale(raw) ?? (raw === locale ? 'en' : undefined);
    if (!tag) continue;
    for (const t of truncateLocale(tag))
      if (!seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
  }
  return out;
}

export interface DiagramMessageOptions {
  locale: string;
  /** Per-locale dictionaries supplied by the host, merged over the bundled ones. */
  dictionaries?: Readonly<Record<string, Readonly<DiagramMessages>>>;
  /** Overrides applied on top of every locale (the `messages` option). */
  overrides?: Readonly<DiagramMessages>;
  fallbackLocales?: readonly string[];
  /** Show message keys instead of text (translator mode). */
  showKeys?: boolean;
  /** Fired once per key/locale pair when the exact locale lacks a key. */
  onMissing?: (info: { key: string; locale: string; resolvedFrom: string | null }) => void;
}

export interface DiagramMessageResolver {
  t(key: string, params?: Readonly<Record<string, string | number>>): string;
  /** Locale the key resolved from, or null when it fell to the key itself. */
  source(key: string): string | null;
  readonly chain: readonly string[];
}

/** ICU-lite: `{name}` interpolation and `{n, plural, =0 {..} one {..} other {..}}` with `#`. */
export function formatDiagramMessage(
  template: string,
  params: Readonly<Record<string, string | number>> = {},
  locale = 'en',
): string {
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i]!;
    if (ch !== '{') {
      out += ch;
      i += 1;
      continue;
    }
    let depth = 1;
    let j = i + 1;
    while (j < template.length && depth > 0) {
      if (template[j] === '{') depth += 1;
      else if (template[j] === '}') depth -= 1;
      j += 1;
    }
    if (depth > 0) {
      out += template.slice(i);
      break;
    }
    out += formatPlaceholder(template.slice(i + 1, j - 1), params, locale);
    i = j;
  }
  return out;
}

function formatPlaceholder(body: string, params: Readonly<Record<string, string | number>>, locale: string): string {
  const comma = body.indexOf(',');
  if (comma < 0) {
    const name = body.trim();
    return name in params ? String(params[name]) : `{${name}}`;
  }
  const name = body.slice(0, comma).trim();
  const rest = body.slice(comma + 1).trim();
  if (!rest.startsWith('plural,')) return `{${body}}`;
  const n = Number(params[name] ?? 0);
  const cases = new Map<string, string>();
  const re = /(=\d+|zero|one|two|few|many|other)\s*\{/g;
  const text = rest.slice('plural,'.length);
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    let depth = 1;
    let k = m.index + m[0].length;
    const start = k;
    while (k < text.length && depth > 0) {
      if (text[k] === '{') depth += 1;
      else if (text[k] === '}') depth -= 1;
      k += 1;
    }
    cases.set(m[1]!, text.slice(start, k - 1));
    re.lastIndex = k;
  }
  let category = 'other';
  try {
    category = new Intl.PluralRules(locale).select(n);
  } catch {
    /* keep other */
  }
  const chosen = cases.get(`=${n}`) ?? cases.get(category) ?? cases.get('other') ?? '';
  return formatDiagramMessage(chosen.replace(/#/g, formatDiagramNumber(n, locale)), params, locale);
}

export function createMessageResolver(options: DiagramMessageOptions): DiagramMessageResolver {
  const chain = localeChain(options.locale, options.fallbackLocales);
  const reported = new Set<string>();
  const dicts = (tag: string): Readonly<DiagramMessages> | undefined => {
    const merged = { ...(BUNDLED_DIAGRAM_MESSAGES[tag] ?? {}), ...(options.dictionaries?.[tag] ?? {}) };
    return Object.keys(merged).length ? merged : undefined;
  };
  const find = (key: string): { tag: string | null; value: string } => {
    const own = options.overrides?.[key];
    if (own !== undefined) return { tag: options.locale, value: own };
    for (const tag of chain) {
      const v = dicts(tag)?.[key];
      if (v !== undefined) return { tag, value: v };
    }
    return { tag: null, value: key };
  };
  return {
    chain,
    source: (key) => find(key).tag,
    t(key, params) {
      if (options.showKeys) return key;
      const found = find(key);
      if (found.tag !== chain[0] && options.overrides?.[key] === undefined) {
        const id = `${options.locale}\u0000${key}`;
        if (!reported.has(id)) {
          reported.add(id);
          options.onMissing?.({ key, locale: options.locale, resolvedFrom: found.tag });
        }
      }
      return formatDiagramMessage(found.value, params, found.tag ?? options.locale);
    },
  };
}

/** Locale-aware number label; `numberingSystem: 'latn'` forces Western digits, `native` the locale's own. */
export function formatDiagramNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions & { digits?: 'latn' | 'native' } = {},
): string {
  const { digits, ...rest } = options;
  const tag = canonicalLocale(locale) ?? 'en';
  try {
    const nu = digits === 'latn' ? { numberingSystem: 'latn' } : digits === 'native' ? { numberingSystem: nativeNumbering(tag) } : {};
    return new Intl.NumberFormat(tag, { ...rest, ...nu }).format(value);
  } catch {
    return String(value);
  }
}

function nativeNumbering(locale: string): string {
  const base = locale.split('-')[0]!;
  if (base === 'ar') return 'arab';
  if (base === 'fa' || base === 'ur') return 'arabext';
  if (base === 'hi' || base === 'mr') return 'deva';
  if (base === 'bn') return 'beng';
  if (base === 'th') return 'thai';
  return 'latn';
}

export function formatDiagramPercent(fraction: number, locale: string, digits?: 'latn' | 'native'): string {
  return formatDiagramNumber(fraction, locale, { style: 'percent', maximumFractionDigits: 0, digits });
}

export function formatDateLabel(
  value: Date | number,
  locale: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
  timeZone?: string,
): string {
  try {
    return new Intl.DateTimeFormat(canonicalLocale(locale) ?? 'en', { ...options, ...(timeZone ? { timeZone } : {}) }).format(value);
  } catch {
    return String(value);
  }
}

/** Parses "1.234,5" or "1,234.5" according to the locale's separators. */
export function parseLocaleNumber(text: string, locale: string): number {
  const tag = canonicalLocale(locale) ?? 'en';
  const parts = new Intl.NumberFormat(tag).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const latin = text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
  const cleaned = latin
    .replace(/\s| | /g, '')
    .split(group.replace(/ | /, ''))
    .join('')
    .replace(decimal, '.');
  return /^-?\d*\.?\d+$/.test(cleaned) ? Number(cleaned) : Number.NaN;
}

export function diagramLocaleDirection(locale: string): DiagramTextDirection {
  const tag = canonicalLocale(locale) ?? 'en';
  const lang = tag.split('-')[0]!;
  return RTL_LANGUAGES.has(lang) ? 'rtl' : 'ltr';
}

export function resolveDiagramDirection(option: DiagramTextDirectionOption | undefined, locale: string): DiagramTextDirection {
  return option === 'rtl' || option === 'ltr' ? option : diagramLocaleDirection(locale);
}

/** Mirrors a rectangle's x inside a container of `width`. */
export function mirrorX(x: number, width: number, itemWidth = 0): number {
  return width - x - itemWidth;
}

/** Mirrors the x of laid-out nodes for RTL; y is unchanged. */
export function mirrorLayout<T extends { x: number; width?: number }>(nodes: readonly T[], width?: number): T[] {
  const w = width ?? Math.max(0, ...nodes.map((n) => n.x + (n.width ?? 0)));
  return nodes.map((n) => ({ ...n, x: mirrorX(n.x, w, n.width ?? 0) }));
}

/** Maps a logical `start`/`end` to the physical side for the direction. */
export function logicalSide(side: 'start' | 'end' | 'left' | 'right' | 'top' | 'bottom', direction: DiagramTextDirection): 'left' | 'right' | 'top' | 'bottom' {
  if (side === 'start') return direction === 'rtl' ? 'right' : 'left';
  if (side === 'end') return direction === 'rtl' ? 'left' : 'right';
  return side;
}

/** Flow-forward arrow key for the reading direction (the key that goes to the next item). */
export function forwardKey(direction: DiagramTextDirection): 'ArrowLeft' | 'ArrowRight' {
  return direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
}

const RTL_CHAR = /[֐-ࣿיִ-﷿ﹰ-﻿]/u;
const LTR_CHAR = /\p{Script=Latin}|\p{Script=Greek}|\p{Script=Cyrillic}|\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|\p{Script=Thai}|\p{Script=Devanagari}/u;

/** First-strong direction of a text, as `dir="auto"` computes it. */
export function firstStrongDirection(text: string): DiagramTextDirection | undefined {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LTR_CHAR.test(ch)) return 'ltr';
  }
  return undefined;
}

const FSI = '⁨';
const PDI = '⁩';

/** Wraps text in Unicode isolates so it cannot reorder its neighbours. */
export function isolateDiagramBidi(text: string): string {
  return `${FSI}${text}${PDI}`;
}

function graphemes(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: object) => { segment(t: string): Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(text), (s) => s.segment) : Array.from(text);
}

/** Truncates by grapheme clusters at the logical end (never splitting a cluster) and isolates the result. */
export function truncateBidi(text: string, maxGraphemes: number, ellipsis = '…'): string {
  const g = graphemes(text);
  if (g.length <= maxGraphemes) return text;
  const keep = Math.max(0, maxGraphemes - 1);
  return isolateDiagramBidi(g.slice(0, keep).join('') + ellipsis);
}

/** Break opportunities: whitespace plus CJK ideographs (each may start a line). */
export function breakOpportunities(text: string): number[] {
  const out: number[] = [];
  const chars = Array.from(text);
  let offset = 0;
  chars.forEach((ch, i) => {
    offset += ch.length;
    if (/\s/.test(ch)) out.push(offset);
    else if (/[぀-ヿ㐀-鿿]/u.test(ch) && i < chars.length - 1 && !/[、。，．！？」』）]/.test(chars[i + 1]!)) out.push(offset);
  });
  return out;
}

const ACCENTS: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ö', u: 'ü', c: 'ç', n: 'ñ', y: 'ý', A: 'Â', E: 'É', I: 'Î', O: 'Ô', U: 'Û' };

/** Pseudo-localisation: accents, ~35% expansion and brackets, so layout bugs and hard-coded strings stand out. */
export function pseudoLocalizeDiagram(text: string, mode: 'accent' | 'rtl' = 'accent'): string {
  if (mode === 'rtl') return `‮${text}‬`;
  const body = text.replace(/\{[^}]*\}|[a-zA-Z]/g, (m) => (m.length > 1 ? m : (ACCENTS[m] ?? m)));
  const pad = '~'.repeat(Math.ceil(text.length * 0.35));
  return `[${body}${pad}]`;
}

export function pseudoLocalizeDiagramMessages(messages: Readonly<DiagramMessages>, mode: 'accent' | 'rtl' = 'accent'): DiagramMessages {
  return Object.fromEntries(Object.entries(messages).map(([k, v]) => [k, pseudoLocalizeDiagram(v, mode)]));
}

const KEY_NAMES: Record<string, Record<string, string>> = {
  es: { Delete: 'Supr', Escape: 'Esc', Enter: 'Intro', Shift: 'Mayús', Alt: 'Alt', Space: 'Espacio' },
  de: { Delete: 'Entf', Escape: 'Esc', Enter: 'Eingabe', Shift: 'Umschalt', Ctrl: 'Strg', Space: 'Leertaste' },
  fr: { Delete: 'Suppr', Escape: 'Échap', Enter: 'Entrée', Shift: 'Maj', Space: 'Espace' },
};

/** Displays a shortcut such as `Mod+Shift+Z` using the platform modifier and localised key names. */
export function formatDiagramShortcut(shortcut: string, locale: string, platform: 'mac' | 'other' = 'other'): string {
  const names = KEY_NAMES[locale.split('-')[0]!] ?? {};
  const parts = shortcut.split('+').map((p) => {
    if (p === 'Mod') return platform === 'mac' ? '⌘' : (names.Ctrl ?? 'Ctrl');
    if (p === 'Alt' && platform === 'mac') return '⌥';
    if (p === 'Shift' && platform === 'mac') return '⇧';
    return names[p] ?? p;
  });
  return platform === 'mac' ? parts.join('') : parts.join('+');
}

/** Locale-aware sort for palette entries (accents and case handled by Intl.Collator). */
export function sortByLocale<T>(items: readonly T[], locale: string, key: (item: T) => string = (i) => String(i)): T[] {
  const collator = new Intl.Collator(canonicalLocale(locale) ?? 'en', { sensitivity: 'base', numeric: true });
  return [...items].sort((a, b) => collator.compare(key(a), key(b)));
}

/** Accent- and case-insensitive match used by palette search. */
export function matchesLocale(haystack: string, needle: string, locale: string): boolean {
  const collator = new Intl.Collator(canonicalLocale(locale) ?? 'en', { sensitivity: 'base' });
  const n = needle.trim();
  if (!n) return true;
  for (let i = 0; i + n.length <= haystack.length; i += 1)
    if (collator.compare(haystack.slice(i, i + n.length), n) === 0) return true;
  return false;
}
