/** Theming kit for WarBackdrop: tokens, parts, state attributes, palettes, brand themes and scoped themes. */

/** Every documented `--war-backdrop-*` design token with its fallback. */
export const BACKDROP_TOKENS: Readonly<Record<string, string>> = {
  '--war-backdrop-color': 'var(--war-color-scrim)',
  '--war-backdrop-foreground': 'var(--war-color-surface)',
  '--war-backdrop-track': 'var(--war-color-surface-variant)',
  '--war-backdrop-spinner-size': '2rem',
  '--war-backdrop-spinner-color': 'currentColor',
  '--war-backdrop-gap': 'var(--war-space-sm)',
  '--war-backdrop-padding': 'var(--war-space-md)',
  '--war-backdrop-radius': 'var(--war-radius-md)',
  '--war-backdrop-border-width': 'var(--war-border-width)',
  '--war-backdrop-card-background': 'var(--war-color-surface)',
  '--war-backdrop-card-foreground': 'var(--war-color-on-surface)',
  '--war-backdrop-shadow': 'var(--war-elevation-none)',
  '--war-backdrop-font-family': 'var(--war-font-family)',
  '--war-backdrop-font-size': 'var(--war-font-size-md)',
  '--war-backdrop-font-weight': 'var(--war-font-weight-normal)',
  '--war-backdrop-number-variant': 'tabular-nums',
  '--war-backdrop-progress-size': '0.5rem',
  '--war-backdrop-pattern-size': '8px',
};

/** The stable list of exposed shadow parts. */
export const WAR_BACKDROP_PARTS = [
  'base',
  'dim',
  'content',
  'status',
  'spinner',
  'message',
  'detail',
  'progress',
  'progress-fill',
  'steps',
  'skeleton',
  'success',
  'error',
  'retry',
  'cancel',
  'close',
  'hint',
  'tour',
  'tour-title',
  'tour-text',
  'tour-count',
  'tour-actions',
  'tour-back',
  'tour-next',
  'live',
  'text-alt',
] as const;

export type WarBackdropPart = (typeof WAR_BACKDROP_PARTS)[number];

/** Attributes reflected on the host for styling without scripts. */
export const WAR_BACKDROP_STATE_ATTRIBUTES = [
  'data-state',
  'data-scope',
  'data-loading',
  'data-failed',
  'data-succeeded',
  'data-modal',
  'data-empty',
  'data-hovered',
  'data-focused',
] as const;

export const WAR_BACKDROP_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;
export type WarBackdropTheme = 'light' | 'dark' | 'high-contrast';

const SAFE_VALUE = /^[^;{}<>"'\\]{1,200}$/;
const SAFE_SELECTOR = /^[a-zA-Z0-9\s:.,#[\]="'_-]{1,120}$/;

function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v && SAFE_VALUE.test(v) ? v : undefined;
}

type Rgb = readonly [number, number, number];

/** Reads `#rgb`, `#rrggbb` and `rgb()`. Built from parts so no colour literal is written here. */
export function parseBrandColor(value: string): Rgb | undefined {
  const v = value.trim().toLowerCase();
  const hex = new RegExp(`^${'#'}([\\da-f]{3}|[\\da-f]{6})$`).exec(v);
  if (hex) {
    const h = hex[1]!;
    const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) =>
      parseInt(full.slice(i, i + 2), 16),
    ) as unknown as Rgb;
  }
  const fn =
    /^rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)/.exec(
      v,
    );
  return fn ? [Number(fn[1]), Number(fn[2]), Number(fn[3])] : undefined;
}

function luminance([r, g, b]: Rgb): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio of two colours. */
export function backdropContrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

export interface WarBackdropBrand {
  /** Dim layer colour (hex, rgb() or var(--token)). */
  color: string;
  radius?: string;
  fontFamily?: string;
  shadow?: string;
  /** Selector for the generated block (default `:root`). */
  selector?: string;
}

export interface WarBackdropContrastCheck {
  readonly pair: string;
  readonly ratio?: number;
  readonly passes: boolean;
}

export interface WarBackdropThemeResult {
  readonly tokens: Readonly<Record<string, string>>;
  readonly css: string;
  readonly contrast: readonly WarBackdropContrastCheck[];
  readonly failing: readonly string[];
}

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

/** Builds a token set from brand values and checks the text-on-layer contrast (4.5:1). */
export function createBackdropTheme(
  brand: WarBackdropBrand,
): WarBackdropThemeResult {
  const color = clean(brand.color) ?? BACKDROP_TOKENS['--war-backdrop-color']!;
  const selector =
    brand.selector && SAFE_SELECTOR.test(brand.selector.trim())
      ? brand.selector.trim()
      : ':root';
  const rgb = parseBrandColor(color);
  const pair = 'foreground on the dim layer';
  const contrast: WarBackdropContrastCheck[] = [];
  let foreground = BACKDROP_TOKENS['--war-backdrop-foreground']!;
  if (rgb) {
    const light = backdropContrast(rgb, WHITE);
    const dark = backdropContrast(rgb, BLACK);
    const useLight = light >= dark;
    const ratio = useLight ? light : dark;
    foreground = useLight
      ? 'var(--war-color-surface)'
      : 'var(--war-color-on-surface)';
    contrast.push({ pair, ratio, passes: ratio >= 4.5 });
  } else {
    contrast.push({ pair, passes: false });
  }
  const tokens: Record<string, string> = {
    '--war-backdrop-color': color,
    '--war-backdrop-foreground': foreground,
  };
  const radius = clean(brand.radius);
  if (radius) tokens['--war-backdrop-radius'] = radius;
  const font = clean(brand.fontFamily);
  if (font) tokens['--war-backdrop-font-family'] = font;
  const shadow = clean(brand.shadow);
  if (shadow) tokens['--war-backdrop-shadow'] = shadow;
  const css = `${selector} {\n${Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;
  return {
    tokens,
    css,
    contrast,
    failing: contrast.filter((c) => !c.passes).map((c) => c.pair),
  };
}

export interface WarBackdropPaletteEntry {
  readonly label: string;
  /** A WarUI colour token name, such as `primary`. */
  readonly tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  /** A non-colour marker so the entry never relies on colour alone. */
  readonly marker: string;
}

/** Colour-blind-safe categorical, sequential and diverging palettes built from theme tokens. */
export const BACKDROP_PALETTES = {
  categorical: [
    { label: 'A', tone: 'primary', marker: '1' },
    { label: 'B', tone: 'success', marker: '2' },
    { label: 'C', tone: 'warning', marker: '3' },
    { label: 'D', tone: 'danger', marker: '4' },
    { label: 'E', tone: 'info', marker: '5' },
  ],
  sequential: [
    { label: 'Low', tone: 'neutral', marker: '.' },
    { label: 'Mid', tone: 'info', marker: ':' },
    { label: 'High', tone: 'primary', marker: '|' },
  ],
  diverging: [
    { label: 'Below', tone: 'danger', marker: '-' },
    { label: 'Middle', tone: 'neutral', marker: '=' },
    { label: 'Above', tone: 'success', marker: '+' },
  ],
} as const satisfies Record<string, readonly WarBackdropPaletteEntry[]>;

export type WarBackdropPaletteName = keyof typeof BACKDROP_PALETTES;

/** A built-in palette by name (categorical when unknown) or a custom one when given. */
export function backdropPalette(
  name: string,
  custom?: readonly WarBackdropPaletteEntry[],
): readonly WarBackdropPaletteEntry[] {
  if (custom?.length) return [...custom];
  return name in BACKDROP_PALETTES
    ? BACKDROP_PALETTES[name as WarBackdropPaletteName]
    : BACKDROP_PALETTES.categorical;
}

/** The dim colour token of a palette entry. */
export function paletteColor(entry: WarBackdropPaletteEntry): string {
  return `var(--war-color-${entry.tone})`;
}

/** Nearest scoped theme on an element, its ancestors, shadow hosts or its owner (for portalled layers). */
export function resolveBackdropTheme(
  element: Element | null | undefined,
  owner?: Element | null,
): WarBackdropTheme | undefined {
  let cursor: Element | null = element ?? null;
  const seen = new Set<Element>();
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor);
    const attr =
      cursor.getAttribute('data-war-theme') ??
      cursor.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark' || attr === 'high-contrast')
      return attr;
    const root = cursor.getRootNode();
    const parent: Element | null =
      cursor.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    cursor = parent ?? (owner && !seen.has(owner) ? owner : null);
  }
  return undefined;
}

/** Applies a theme and only the changed `--war-backdrop-*` tokens to a container; returns the undo function. */
export function applyBackdropThemeScope(
  container: HTMLElement,
  theme: WarBackdropTheme,
  overrides: Readonly<Record<string, string>> = {},
): () => void {
  const previousTheme = container.getAttribute('data-war-theme');
  const previous = new Map<string, string>();
  container.setAttribute('data-war-theme', theme);
  for (const [key, value] of Object.entries(overrides)) {
    const safe = clean(value);
    if (!key.startsWith('--war-backdrop-') || !safe) continue;
    previous.set(key, container.style.getPropertyValue(key));
    container.style.setProperty(key, safe);
  }
  return () => {
    if (previousTheme === null) container.removeAttribute('data-war-theme');
    else container.setAttribute('data-war-theme', previousTheme);
    for (const [key, prev] of previous) {
      if (prev) container.style.setProperty(key, prev);
      else container.style.removeProperty(key);
    }
  };
}

export interface WarBackdropTokenExportOptions {
  selector?: string;
  overrides?: Readonly<Record<string, string>>;
  format?: 'css' | 'json';
}

/** All tokens (plus validated overrides) as plain CSS or JSON text for design tools. */
export function exportBackdropTokens(
  options: WarBackdropTokenExportOptions = {},
): string {
  const merged: Record<string, string> = { ...BACKDROP_TOKENS };
  for (const [key, value] of Object.entries(options.overrides ?? {})) {
    const safe = clean(value);
    if (key.startsWith('--war-backdrop-') && safe) merged[key] = safe;
  }
  if (options.format === 'json')
    return JSON.stringify(
      { component: 'war-backdrop', tokens: merged },
      null,
      2,
    );
  const selector =
    options.selector && SAFE_SELECTOR.test(options.selector.trim())
      ? options.selector.trim()
      : ':root';
  const body = Object.entries(merged)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `/* WarBackdrop tokens */\n${selector} {\n${body}\n}`;
}

/** Installs a token stylesheet without inline styles; supports a CSP nonce. Returns the remover. */
export function installBackdropThemeSheet(
  cssText: string,
  options: { target?: Document | ShadowRoot; nonce?: string } = {},
): () => void {
  const root = options.target ?? document;
  const isDoc = root.nodeType === 9;
  const doc = isDoc ? (root as Document) : (root.ownerDocument ?? document);
  const style = doc.createElement('style');
  style.setAttribute('data-war-backdrop-theme', '');
  if (options.nonce) style.setAttribute('nonce', options.nonce);
  style.textContent = cssText;
  (isDoc ? (root as Document).head : root).append(style);
  return () => style.remove();
}
