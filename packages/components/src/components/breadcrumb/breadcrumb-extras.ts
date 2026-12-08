import type { WarBreadcrumbItem } from './war-breadcrumb.js';

/** Every design token the trail reads; each maps to `--war-breadcrumb-<name>`. */
export const BREADCRUMB_TOKENS: Readonly<Record<string, string>> = {
  'link-color': 'var(--war-color-link)',
  'link-hover-color': 'var(--war-color-link)',
  'link-visited-color': 'var(--war-color-link)',
  'link-active-color': 'var(--war-color-link)',
  'current-color': 'var(--war-color-text)',
  'separator-color': 'var(--war-color-text-muted)',
  'separator-size': '1em',
  'separator-margin': '0.5em',
  'icon-size': '1em',
  'icon-gap': '0.25em',
  'font-family': 'inherit',
  'font-size': 'inherit',
  'font-weight': 'inherit',
  'line-height': 'inherit',
  'item-gap': '0.5em',
  radius: '0.25rem',
  duration: '200ms',
  'density-gap': '0.5em',
  'density-padding': '0.25em',
};

export const DENSITY_TOKENS: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  compact: { 'density-gap': '0.25em', 'density-padding': '0.125em' },
  normal: { 'density-gap': '0.5em', 'density-padding': '0.25em' },
  spacious: { 'density-gap': '0.875em', 'density-padding': '0.5em' },
};

/** Keeps only known token names with usable string values. */
export function cleanTokens(
  tokens: Readonly<Record<string, unknown>> | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(tokens ?? {})) {
    const key = name.replace(/^--war-breadcrumb-/, '');
    if (key in BREADCRUMB_TOKENS && typeof value === 'string' && value.trim())
      out[key] = value.trim();
  }
  return out;
}

/** Derives a token set from one seed colour, mixing at runtime in the browser. */
export function generateTheme(seed: string): Record<string, string> {
  if (!seed || /[;{}]/.test(seed)) return {};
  const mix = (amount: number, other: string) =>
    `color-mix(in srgb, ${seed} ${amount}%, ${other})`;
  return {
    'link-color': mix(85, 'var(--war-color-text)'),
    'link-hover-color': mix(65, 'var(--war-color-text)'),
    'link-visited-color': mix(75, 'var(--war-color-text-muted)'),
    'link-active-color': mix(55, 'var(--war-color-text)'),
    'current-color': mix(40, 'var(--war-color-text)'),
    'separator-color': mix(35, 'var(--war-color-text-muted)'),
  };
}

export interface BreadcrumbThemeFile {
  themeVersion: number;
  theme: string;
  tokens: Record<string, string>;
}

export const THEME_VERSION = 1;

export function parseTheme(json: string): BreadcrumbThemeFile | undefined {
  try {
    const parsed = JSON.parse(json) as Partial<BreadcrumbThemeFile>;
    if (!parsed || typeof parsed !== 'object') return undefined;
    if (parsed.themeVersion !== THEME_VERSION) return undefined;
    return {
      themeVersion: THEME_VERSION,
      theme: typeof parsed.theme === 'string' ? parsed.theme : 'auto',
      tokens: cleanTokens(parsed.tokens),
    };
  } catch {
    return undefined;
  }
}

const RTL_RANGE = /[֐-ࣿיִ-﷿ﹰ-ﻼ]/;
const LTR_RANGE = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;

/** First strong character decides the direction of a label. */
export function detectDir(text: string): 'ltr' | 'rtl' | undefined {
  for (const char of text) {
    if (RTL_RANGE.test(char)) return 'rtl';
    if (LTR_RANGE.test(char)) return 'ltr';
  }
  return undefined;
}

const MIRROR: Readonly<Record<string, string>> = {
  '>': '<',
  '<': '>',
  '›': '‹',
  '‹': '›',
  '»': '«',
  '«': '»',
  '→': '←',
  '←': '→',
  '▸': '◂',
  '◂': '▸',
  '▶': '◀',
  '◀': '▶',
};

export function mirrorSeparator(separator: string, rtl: boolean): string {
  return rtl ? (MIRROR[separator] ?? separator) : separator;
}

export function lookupLocale<T>(
  table: Readonly<Record<string, T>> | undefined,
  locale: string,
  fallbacks: readonly string[],
): T | undefined {
  if (!table) return undefined;
  const base = locale.split('-')[0] ?? locale;
  for (const key of [locale, base, ...fallbacks])
    if (key && key in table) return table[key];
  return undefined;
}

/** Turns a URL segment into readable text. */
export function readableSegment(
  segment: string,
  decode: boolean,
  titleCase: boolean,
): string {
  let text = segment;
  if (decode) {
    try {
      text = decodeURIComponent(text);
    } catch {
      /* keep the raw text */
    }
  }
  text = text.replace(/[-_]+/g, ' ').trim();
  return titleCase
    ? text.replace(
        /\p{L}[\p{L}\p{M}'’]*/gu,
        (word) => word.charAt(0).toLocaleUpperCase() + word.slice(1),
      )
    : text;
}

export function sortEntries(
  entries: readonly WarBreadcrumbItem[],
  locale: string,
  numeric: boolean,
  collation: string,
): readonly WarBreadcrumbItem[] {
  if (!collation && !numeric) return entries;
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(collation || locale || undefined, {
      numeric,
      sensitivity: 'base',
    });
  } catch {
    collator = new Intl.Collator(undefined, { numeric });
  }
  return [...entries].sort((a, b) => collator.compare(a.label, b.label));
}

export function formatNumber(
  value: number | string,
  locale: string,
  numberingSystem: string,
): string {
  if (!numberingSystem || typeof value !== 'number') return String(value);
  try {
    return new Intl.NumberFormat(locale || undefined, {
      numberingSystem,
    }).format(value);
  } catch {
    return String(value);
  }
}

/** Replaces `{name}` and `{n, plural, one {..} other {..}}` in a template. */
export function formatMessage(
  template: string,
  params: Readonly<Record<string, string | number>>,
  locale: string,
): string {
  let text = template;
  const plural = /\{(\w+),\s*plural,\s*((?:\w+\s*\{[^{}]*\}\s*)+)\}/g;
  text = text.replace(plural, (_all, name: string, body: string) => {
    const value = Number(params[name] ?? 0);
    const forms = new Map<string, string>();
    for (const match of body.matchAll(/(\w+)\s*\{([^{}]*)\}/g))
      forms.set(match[1] ?? '', match[2] ?? '');
    let category = 'other';
    try {
      category = new Intl.PluralRules(locale || undefined).select(value);
    } catch {
      /* use other */
    }
    const chosen =
      forms.get(`=${value}`) ?? forms.get(category) ?? forms.get('other') ?? '';
    return chosen.replaceAll('#', String(value));
  });
  return text.replace(/\{(\w+)\}/g, (all, key: string) =>
    key in params ? String(params[key]) : all,
  );
}

export interface BreadcrumbRoute {
  path: string;
  label: string;
}

/** Builds a trail from a route table, one item per matching prefix. */
export function routesTrail(
  routes: readonly BreadcrumbRoute[],
  path: string,
): WarBreadcrumbItem[] {
  const clean = path.split(/[?#]/)[0] ?? '';
  const parts = clean.split('/').filter(Boolean);
  const out: WarBreadcrumbItem[] = [];
  const root = routes.find((route) => route.path === '/');
  if (root) out.push({ label: root.label, href: '/' });
  let walked = '';
  for (const part of parts) {
    walked += `/${part}`;
    const route = routes.find((entry) => entry.path === walked);
    if (route) out.push({ label: route.label, href: walked });
  }
  const last = out.at(-1);
  if (last) {
    delete last.href;
    last.current = true;
  }
  return out;
}

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);

/** Server-renderable markup the element adopts when it hydrates. */
export function staticTrailHtml(
  items: readonly WarBreadcrumbItem[],
  label = 'Breadcrumb',
): string {
  const rows = items
    .map((item, index) => {
      const last = index === items.length - 1;
      const inner =
        item.href && !last
          ? `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
          : `<span aria-current="page">${escapeHtml(item.label)}</span>`;
      return `<li>${inner}</li>`;
    })
    .join('');
  return `<nav aria-label="${escapeHtml(label)}"><ol>${rows}</ol></nav>`;
}

/** Reads items back from light-DOM markup. */
export function adoptTrail(root: ParentNode): WarBreadcrumbItem[] {
  return Array.from(root.querySelectorAll('li')).map((li) => {
    const link = li.querySelector('a');
    const href = link?.getAttribute('href') ?? undefined;
    return {
      label: (link ?? li).textContent?.trim() ?? '',
      ...(href ? { href } : {}),
    };
  });
}

/** A step carrying application data. */
export type BreadcrumbItem<T = unknown> = WarBreadcrumbItem & { data?: T };

/** Events dispatched by the trail, for typed listeners. */
export interface BreadcrumbEventMap {
  'war-breadcrumb-expand-change': CustomEvent<{ expanded: boolean }>;
  'war-breadcrumb-theme-change': CustomEvent<{
    theme: string;
    previous: string;
  }>;
  'war-breadcrumb-locale-change': CustomEvent<{
    locale: string;
    previous: string;
  }>;
  'war-breadcrumb-module-loaded': CustomEvent<{ name: string }>;
}
