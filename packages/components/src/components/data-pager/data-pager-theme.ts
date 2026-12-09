/** Theming helpers for WarDataPager: parts, tokens, brand kit, palettes, scoped themes and token export. */
import {
  applyScopedTheme,
  colorScale,
  contrastRatio,
  exportTokens,
  parseBrandColor,
  styleNonce,
} from '../icon-button/icon-button-theme.js';

export const WAR_DATA_PAGER_PARTS = [
  'base',
  'list',
  'previous',
  'next',
  'page',
  'current',
  'status',
  'size',
  'summary',
  'tooltip',
] as const;

export const WAR_DATA_PAGER_TOKENS = [
  '--war-data-pager-gap',
  '--war-data-pager-background',
  '--war-data-pager-color',
  '--war-data-pager-border',
  '--war-data-pager-radius',
  '--war-data-pager-current-background',
  '--war-data-pager-current-color',
  '--war-data-pager-font-family',
  '--war-data-pager-font-scale',
] as const;

export interface WarDataPagerTheme {
  tokens: Record<string, string>;
  /** Best contrast ratio of the brand colour against black or white text. */
  ratio: number | undefined;
  pass: boolean;
  css: string;
}

/** Builds a theme from a brand colour and optional radius, and checks its contrast. */
export function createDataPagerTheme(brand: {
  color: string;
  radius?: string;
}): WarDataPagerTheme {
  const base = parseBrandColor(brand.color);
  const light = base ? contrastRatio(base, [255, 255, 255]) : 0;
  const dark = base ? contrastRatio(base, [0, 0, 0]) : 0;
  const ratio = base
    ? Math.round(Math.max(light, dark) * 100) / 100
    : undefined;
  const tokens: Record<string, string> = {
    '--war-data-pager-current-background': brand.color,
    '--war-data-pager-current-color': light >= dark ? 'Canvas' : 'CanvasText',
    '--war-data-pager-border': brand.color,
  };
  if (brand.radius) tokens['--war-data-pager-radius'] = brand.radius;
  const css = `war-data-pager {\n${Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')}\n}`;
  return {
    tokens,
    ratio,
    pass: ratio !== undefined && ratio >= 4.5,
    css,
  };
}

/** `count` colours from a named palette or a custom list. */
export function dataPagerColorScale(
  palette: string | readonly string[],
  count = 5,
): string[] {
  return colorScale(palette, count);
}

/** Themes a region of the page; returns a function that undoes it. */
export function applyDataPagerTheme(
  scope: HTMLElement,
  theme: string,
  overrides: Record<string, string> = {},
): () => void {
  return applyScopedTheme(scope, theme, overrides);
}

/** Current pager token values as CSS, JSON or plain lines. */
export function exportDataPagerTokens(
  element: Element,
  format: 'css' | 'json' | 'text' = 'css',
): string {
  return exportTokens(element, format, WAR_DATA_PAGER_TOKENS);
}

/** Nonce for strict style policies (element nonce or the `csp-nonce` meta). */
export function dataPagerStyleNonce(element: Element): string {
  return styleNonce(element);
}
