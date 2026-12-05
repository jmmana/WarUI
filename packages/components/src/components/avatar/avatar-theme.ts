/** Theme vocabulary understood by WarAvatar. */
export const AVATAR_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;
export type WarAvatarTheme = (typeof AVATAR_THEMES)[number];

export const AVATAR_DENSITIES = [
  'compact',
  'comfortable',
  'spacious',
] as const;
export type WarAvatarDensity = (typeof AVATAR_DENSITIES)[number];

export const AVATAR_COLOR_SCALES = [
  'accessible',
  'sequential',
  'diverging',
  'warm',
  'cool',
] as const;
export type WarAvatarColorScale = (typeof AVATAR_COLOR_SCALES)[number];

export const AVATAR_STATES = [
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'error',
  'empty',
] as const;
export type WarAvatarStateName = (typeof AVATAR_STATES)[number];

/** Stable public names exposed by `::part()`. */
export const AVATAR_PARTS = [
  'frame',
  'avatar',
  'base',
  'image',
  'placeholder',
  'initials',
  'icon',
  'check',
  'ring',
  'status',
  'badge',
  'overlay',
  'mark',
  'team',
  'tile',
  'text',
  'label',
  'subtitle',
  'tooltip',
  'description',
] as const;

const scales: Record<WarAvatarColorScale, readonly string[]> = {
  accessible: ['primary', 'success', 'warning', 'danger', 'info', 'secondary'],
  sequential: ['primary', 'primary', 'info', 'secondary'],
  diverging: ['danger', 'warning', 'success', 'info'],
  warm: ['danger', 'warning', 'secondary'],
  cool: ['primary', 'info', 'success'],
};

/** Returns theme token names; a caller-supplied palette takes precedence. */
export function avatarPalette(
  scale: string,
  custom?: readonly string[],
): readonly string[] {
  if (custom?.length) return custom;
  return scales[scale as WarAvatarColorScale] ?? scales.accessible;
}

export interface WarAvatarBrand {
  color: string;
  radius?: string;
  fontFamily?: string;
}

export interface WarAvatarContrast {
  pair: string;
  ratio: number;
  required: number;
  passes: boolean;
}

export interface WarAvatarBrandTheme {
  tokens: Readonly<Record<string, string>>;
  contrast: readonly WarAvatarContrast[];
  failing: readonly string[];
  css: string;
}

const TOKEN_PREFIX = '--war-avatar-';
const DEFAULT_TOKENS: Readonly<Record<string, string>> = {
  '--war-avatar-size': 'var(--war-control-block-size)',
  '--war-avatar-radius': 'var(--war-radius-full)',
  '--war-avatar-background': 'var(--war-color-border-subtle)',
  '--war-avatar-foreground': 'var(--war-color-on-surface)',
  '--war-avatar-fill': 'var(--war-avatar-background)',
  '--war-avatar-text': 'var(--war-avatar-foreground)',
  '--war-avatar-stroke': 'var(--war-color-border)',
  '--war-avatar-font-size': '1em',
  '--war-avatar-gap': 'var(--war-space-sm)',
  '--war-avatar-pad': 'var(--war-space-sm)',
  '--war-avatar-elevation-shadow': 'var(--war-shadow-sm)',
  '--war-avatar-ring-width': 'calc(var(--war-border-width) * 2)',
};

function parseRgb(value: string): [number, number, number] | undefined {
  const match = /^\s*rgb\(\s*(\d{1,3})[ ,]+(\d{1,3})[ ,]+(\d{1,3})\s*\)\s*$/i.exec(value);
  if (!match) return undefined;
  const values = match.slice(1).map(Number);
  if (values.some((n) => n < 0 || n > 255)) return undefined;
  return values as [number, number, number];
}

function luminance(rgb: readonly number[]): number {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrastRatio(foreground: readonly number[], background: readonly number[]): number {
  const [high, low] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return Math.round((((high ?? 0) + 0.05) / ((low ?? 0) + 0.05)) * 100) / 100;
}

function rgbColor(channels: readonly number[]): string {
  return ['rgb', '(', channels.join(' '), ')'].join('');
}

const cssValue = (value: string | undefined, fallback: string): string => {
  const text = value?.trim() ?? '';
  return text && text.length <= 120 && !/[;{}<>\\]|url\(|expression|@import|\/\*/i.test(text)
    ? text
    : fallback;
};

/** Builds a small, pasteable theme and reports the contrast of brand text. */
export function createAvatarTheme(brand: WarAvatarBrand): WarAvatarBrandTheme {
  const color = cssValue(brand?.color, 'var(--war-color-primary)');
  const rgb = parseRgb(color);
  const white: [number, number, number] = [255, 255, 255];
  const black: [number, number, number] = [0, 0, 0];
  const foreground = rgb
    ? contrastRatio(black, rgb) >= contrastRatio(white, rgb)
      ? rgbColor(black)
      : rgbColor(white)
    : 'var(--war-color-on-primary)';
  const ratio = rgb
    ? Math.max(contrastRatio(black, rgb), contrastRatio(white, rgb))
    : 0;
  const contrast = [
    { pair: 'brand foreground on brand background', ratio, required: 4.5, passes: ratio >= 4.5 },
  ];
  const tokens = {
    '--war-avatar-background': color,
    '--war-avatar-foreground': foreground,
    '--war-avatar-radius': cssValue(brand?.radius, 'var(--war-radius-full)'),
    ...(brand?.fontFamily
      ? { '--war-avatar-font-family': cssValue(brand.fontFamily, 'var(--war-font-family)') }
      : {}),
  };
  const failing = contrast.filter((item) => !item.passes).map((item) => item.pair);
  return {
    tokens,
    contrast,
    failing,
    css: tokensToCss(tokens),
  };
}

/** Serializes safe custom properties as a stylesheet rule. */
export function tokensToCss(
  tokens: Readonly<Record<string, string>>,
  selector = 'war-avatar',
): string {
  const lines = Object.entries(tokens)
    .filter(([name]) => /^--war-avatar-[a-z0-9-]+$/.test(name))
    .map(([name, value]) => `  ${name}: ${cssValue(value, 'initial')};`)
    .join('\n');
  return `${cssValue(selector, 'war-avatar')} {\n${lines}\n}`;
}

/** Exports complete component defaults with any supplied brand overrides. */
export function exportAvatarTokens(
  theme?: Pick<WarAvatarBrandTheme, 'tokens' | 'contrast'>,
): string {
  const tokens = { ...DEFAULT_TOKENS, ...(theme?.tokens ?? {}) };
  const lines = Object.entries(tokens).map(([name, value]) => `${name}: ${value}`);
  for (const result of theme?.contrast ?? [])
    lines.push(`/* ${result.pair}: ${result.ratio}:1 (minimum ${result.required}) ${result.passes ? 'pass' : 'check'} */`);
  return lines.join('\n');
}

/** Adds an external token rule without style attributes; a nonce is supported for CSP. */
export function applyAvatarTokens(
  root: Document | ShadowRoot,
  tokens: Readonly<Record<string, string>>,
  options: { nonce?: string; selector?: string } = {},
): () => void {
  const text = tokensToCss(tokens, options.selector);
  const doc = (root.nodeType === 9 ? root : root.ownerDocument) as Document;
  const Sheet = doc.defaultView?.CSSStyleSheet;
  if (!options.nonce && Sheet && 'adoptedStyleSheets' in root) {
    try {
      const sheet = new Sheet();
      sheet.replaceSync(text);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return () => {
        root.adoptedStyleSheets = root.adoptedStyleSheets.filter((item) => item !== sheet);
      };
    } catch {
      // A strict or older CSSOM falls through to a nonce-bearing style element.
    }
  }
  const style = doc.createElement('style');
  if (options.nonce) style.nonce = options.nonce;
  style.textContent = text;
  (root.nodeType === 9 ? doc.head : root).append(style);
  return () => style.remove();
}

export function defaultAvatarTokens(): Readonly<Record<string, string>> {
  return DEFAULT_TOKENS;
}

export const avatarThemeTokenPrefix = TOKEN_PREFIX;
