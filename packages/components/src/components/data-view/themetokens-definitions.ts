import type { WarDataViewStyleContext, WarDataViewStyleResult } from './themeconditional.js';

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


export interface TokenHost extends HTMLElement {
  theme?: WarDataViewTheme;
}


export const def = (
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
