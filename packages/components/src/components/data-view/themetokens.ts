import type {
  WarDataViewStyleContext,
  WarDataViewStyleResult,
} from './themeconditional.js';
import { registerDataViewFeatures } from './features.js';

export type WarDataViewTokenType =
  'color' | 'length' | 'font' | 'shadow' | 'number' | 'time' | 'keyword';
export type WarDataViewTokenTier = 'global' | 'semantic' | 'component';

export interface WarDataViewTokenDef {
  /** Token name without the --war-dv- prefix. */
  name: string;
  tier: WarDataViewTokenTier;
  purpose: string;
  type: WarDataViewTokenType;
  default: string;
  /** Existing --war-data-view-* custom property this token maps onto. */
  legacy?: string;
}

export interface WarDataViewTheme {
  /** Token overrides keyed by name with or without the --war-dv- prefix. */
  tokens?: Record<string, string>;
  /** Theme selection: see the theme module. */
  mode?: 'light' | 'dark' | 'auto' | 'high-contrast' | (string & {});
  /** Simulated OS preference for demos and tests; wins in auto mode. */
  /** Emulates forced-colors: active for demos and tests. */
  forcedColors?: boolean;
  /** Explicit row height in px; wins over the density preset. */
  rowHeight?: number;
  /** Which hover feedback to show. */
  hoverMode?: 'row' | 'cell' | 'both' | 'none';
  /** 'visible' hides the ring for pointer focus; 'always' shows it. */
  focusRingMode?: 'visible' | 'always';
  /** Disables every row (scrolling and navigation still work). */
  disabled?: boolean;
  /** Per-row disabled predicate. */
  isRowDisabled?: (
    item: Record<string, unknown>,
    key: string | number,
  ) => boolean;
  /** Loading presentation: skeleton rows, the loading template overlay, or nothing. */
  loadingAppearance?: 'skeleton' | 'overlay' | 'none';
  /** Animates skeleton bars with a shimmer. */
  skeletonShimmer?: boolean;
  /** true animates, false disables motion, 'reduced' keeps opacity fades only. */
  animations?: boolean | 'reduced';
  /** Easing preset name or any timing function. */
  easing?: string;
  /** Simulated prefers-reduced-motion for demos and tests. */
  osReducedMotion?: boolean;
  /** Extra classes per part name. */
  partClassNames?: Record<string, string>;
  /** Declarations per part name, scoped to the shadow root. */
  partStyles?: Record<string, string>;
  /** Classes or token map for a row, from its data. */
  rowStyle?: (
    item: Record<string, unknown>,
    context: WarDataViewStyleContext,
  ) => WarDataViewStyleResult;
  /** Classes or token map for a cell, from its data and column. */
  cellStyle?: (
    item: Record<string, unknown>,
    column: { field: string },
    context: WarDataViewStyleContext,
  ) => WarDataViewStyleResult;
  /** Layer namespace for built-in CSS. Default 'war'. */
  layerName?: string;
  /** false ships the unlayered fallback variant of the built-in CSS. */
  layers?: boolean;
  /** Headless mode: only structural CSS remains; visual theme CSS is dropped. */
  unstyled?: boolean;
  /** Class-dedupe hook, for example tailwind-merge: (existing, extra) => merged. */
  classMerge?: (existing: string, extra: string) => string;
  /** Token overrides per region: header, footer, pinnedStart, pinnedEnd. */
  regionTokens?: Record<string, Record<string, string>>;
  /** Container that receives portaled overlays; defaults to document.body. */
  portalContainer?: HTMLElement;
  /** Take the theme of the nearest themed ancestor when no mode is set. */
  inheritTheme?: boolean;
  /** CSP nonce for injected style and link elements. */
  styleNonce?: string;
  /** How built-in CSS is installed: style element, constructable sheet, link or none. */
  styleStrategy?: 'style' | 'constructable' | 'link' | 'none';
  /** Stylesheet URL for the link strategy. */
  stylesheetHref?: string;
  /** Maximum rows printed; the rest are replaced by a truncation notice. */
  printRowLimit?: number;
  osScheme?: 'light' | 'dark';
}

interface TokenHost extends HTMLElement {
  theme?: WarDataViewTheme;
}

const def = (
  name: string,
  tier: WarDataViewTokenTier,
  type: WarDataViewTokenType,
  value: string,
  purpose: string,
  legacy?: string,
): WarDataViewTokenDef => ({
  name,
  tier,
  type,
  default: value,
  purpose,
  legacy,
});

export const TOKEN_PREFIX = '--war-dv-';

/** Documented token catalog: name, purpose, default and type of every token. */
export const TOKEN_CATALOG: readonly WarDataViewTokenDef[] = [
  def('font-family', 'global', 'font', 'inherit', 'Typeface of all text'),
  def(
    'font-size',
    'global',
    'length',
    '0.9375rem',
    'Base text size',
    'font-size',
  ),
  def(
    'radius',
    'global',
    'length',
    'var(--war-radius-sm)',
    'Corner radius of cards and popups',
  ),
  def(
    'border-width',
    'global',
    'length',
    '1px',
    'Width of borders and dividers',
  ),
  def(
    'focus-ring-width',
    'global',
    'length',
    '2px',
    'Width of the focus indicator',
    '--war-focus-ring-width',
  ),
  def(
    'focus-ring-offset',
    'global',
    'length',
    '2px',
    'Offset of the focus indicator',
    '--war-focus-ring-offset',
  ),
  def('space-1', 'global', 'length', '0.25rem', 'Smallest spacing step'),
  def('space-2', 'global', 'length', '0.5rem', 'Medium spacing step'),
  def('space-3', 'global', 'length', '0.75rem', 'Large spacing step'),
  def(
    'fg',
    'semantic',
    'color',
    'var(--war-color-on-surface)',
    'Primary text colour',
  ),
  def(
    'bg',
    'semantic',
    'color',
    'var(--war-color-surface)',
    'Surface behind the view',
  ),
  def(
    'header-bg',
    'semantic',
    'color',
    'var(--war-color-surface)',
    'Header and group header surface',
    'group-header-bg',
  ),
  def(
    'row-border-color',
    'semantic',
    'color',
    'var(--war-color-border-subtle)',
    'Divider between rows',
  ),
  def(
    'selected-bg',
    'semantic',
    'color',
    'var(--war-color-primary)',
    'Selected row surface',
  ),
  def(
    'selected-fg',
    'semantic',
    'color',
    'var(--war-color-on-primary)',
    'Selected row text',
  ),
  def(
    'focus-ring-color',
    'semantic',
    'color',
    'var(--war-color-primary)',
    'Focus indicator colour',
    '--war-focus-ring-color',
  ),
  def(
    'selected-inactive-bg',
    'semantic',
    'color',
    'var(--war-color-surface-variant)',
    'Selected surface when focus is outside the view',
  ),
  def(
    'row-hover-bg',
    'semantic',
    'color',
    'var(--war-color-surface-subtle)',
    'Row hover surface',
  ),
  def(
    'disabled-opacity',
    'semantic',
    'number',
    '0.7',
    'Opacity of disabled rows',
  ),
  def(
    'shadow',
    'semantic',
    'shadow',
    'none',
    'Elevation of popups and stuck headers',
    'stuck-shadow',
  ),
  def(
    'cell-padding-inline',
    'component',
    'length',
    '0.75rem',
    'Inline padding of items',
    'item-padding',
  ),
  def(
    'compact-padding',
    'component',
    'length',
    '0.25rem 0.5rem',
    'Padding in compact density',
    'compact-padding',
  ),
  def(
    'dense-padding',
    'component',
    'length',
    '0.125rem 0.375rem',
    'Padding in dense density',
    'dense-padding',
  ),
  def('row-gap', 'component', 'length', '1rem', 'Gap between rows', 'row-gap'),
  def(
    'column-gap',
    'component',
    'length',
    '1rem',
    'Gap between columns',
    'column-gap',
  ),
  def(
    'columns',
    'component',
    'number',
    '3',
    'Column count of grid layouts',
    'columns',
  ),
  def(
    'max-height',
    'component',
    'length',
    'none',
    'Maximum block size of the scroller',
    'max-height',
  ),
  def(
    'sticky-z',
    'component',
    'number',
    '1',
    'Stacking order of sticky parts',
    'sticky-z',
  ),
  def(
    'sticky-offset',
    'component',
    'length',
    '0px',
    'Top offset of sticky parts',
    'sticky-offset',
  ),
  def(
    'transition-duration',
    'component',
    'time',
    '150ms',
    'Duration of state transitions',
  ),
];

const byName = new Map(TOKEN_CATALOG.map((token) => [token.name, token]));
const bare = (name: string): string =>
  name.startsWith('--war-dv-') ? name.slice(9) : name;
const SAFE_VALUE = /^[^;{}]*$/;
const OWN = 'data-war-token-alias';

/** True when the value parses for the token type; empty or unparsable values fall back. */
export function isValidTokenValue(
  type: WarDataViewTokenType,
  value: string,
): boolean {
  const text = value.trim();
  if (!text || !SAFE_VALUE.test(text)) return false;
  if (typeof CSS === 'undefined' || !CSS.supports) return true;
  const probe: Record<WarDataViewTokenType, string> = {
    color: 'color',
    length: 'padding',
    font: 'font-family',
    shadow: 'box-shadow',
    number: 'z-index',
    time: 'transition-duration',
    keyword: 'display',
  };
  return CSS.supports(probe[type], text) || /^var\(/.test(text);
}

/** Computed token value for one instance; falls back to the catalog default. */
export function getTokenValue(host: HTMLElement, name: string): string {
  const key = bare(name);
  const token = byName.get(key);
  const computed = getComputedStyle(host)
    .getPropertyValue(`${TOKEN_PREFIX}${key}`)
    .trim();
  return computed || (token ? token.default : '');
}

/** Applies themeTokens, then maps --war-dv-* onto the legacy --war-data-view-* properties. */
export function syncTokens(host: TokenHost): void {
  const style = host.style;
  const tokens = host.theme?.tokens ?? {};
  for (const [rawName, value] of Object.entries(tokens)) {
    const key = bare(rawName);
    const token = byName.get(key);
    const property = `${TOKEN_PREFIX}${key}`;
    if (token && !isValidTokenValue(token.type, String(value)))
      style.removeProperty(property);
    else style.setProperty(property, String(value));
  }
  const applied = new Set(
    (host.getAttribute(OWN) ?? '').split(' ').filter(Boolean),
  );
  const computed = getComputedStyle(host);
  for (const token of TOKEN_CATALOG) {
    if (!token.legacy) continue;
    const alias = token.legacy.startsWith('--')
      ? token.legacy
      : `--war-data-view-${token.legacy}`;
    const value = computed
      .getPropertyValue(`${TOKEN_PREFIX}${token.name}`)
      .trim();
    if (value && isValidTokenValue(token.type, value)) {
      style.setProperty(alias, value);
      applied.add(alias);
    } else if (applied.has(alias)) {
      style.removeProperty(alias);
      applied.delete(alias);
    }
  }
  if (applied.size) host.setAttribute(OWN, [...applied].join(' '));
  else host.removeAttribute(OWN);
}

/** Documentation rows of the token reference table. */
export function tokenReference(): {
  name: string;
  tier: string;
  purpose: string;
  default: string;
  type: string;
}[] {
  return TOKEN_CATALOG.map((token) => ({
    name: `${TOKEN_PREFIX}${token.name}`,
    tier: token.tier,
    purpose: token.purpose,
    default: token.default,
    type: token.type,
  }));
}

/** Snippet of the CSS override equivalent to a token map. */
export function tokenSnippet(tokens: Record<string, string>): string {
  const lines = Object.entries(tokens).map(
    ([name, value]) => `  ${TOKEN_PREFIX}${bare(name)}: ${value};`,
  );
  return `war-data-view {\n${lines.join('\n')}\n}`;
}

registerDataViewFeatures({ syncTokens, getTokenValue });

/** Optional Tailwind theme extension mapping utility names onto the tokens. No Tailwind dependency. */
export const tailwindPreset = {
  theme: {
    extend: {
      colors: {
        'war-surface': 'var(--war-dv-bg)',
        'war-header': 'var(--war-dv-header-bg)',
        'war-border': 'var(--war-dv-row-border-color)',
        'war-selected': 'var(--war-dv-selected-bg)',
      },
      spacing: { 'war-cell': 'var(--war-dv-cell-padding-inline)' },
      borderRadius: { war: 'var(--war-dv-radius)' },
    },
  },
  content: ['./src/**/*.{html,js,ts,jsx,tsx,vue,svelte}'],
} as const;
