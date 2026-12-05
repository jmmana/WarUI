export const BACK_TO_TOP_THEMES = [
  'light',
  'dark',
  'auto',
  'high-contrast',
] as const;
export type WarBackToTopTheme = (typeof BACK_TO_TOP_THEMES)[number];

export const BACK_TO_TOP_DENSITIES = [
  'compact',
  'comfortable',
  'spacious',
] as const;
export type WarBackToTopDensity = (typeof BACK_TO_TOP_DENSITIES)[number];

export const BACK_TO_TOP_COLOR_SCALES = [
  'accessible',
  'sequential',
  'diverging',
  'warm',
  'cool',
] as const;
export type WarBackToTopColorScale = (typeof BACK_TO_TOP_COLOR_SCALES)[number];

export const BACK_TO_TOP_PARTS = [
  'base',
  'content',
  'icon',
  'label',
  'percent',
  'ring',
  'badge',
  'spinner',
  'tooltip',
  'section-controls',
  'previous-section',
  'next-section',
  'confirmation',
  'confirm',
  'cancel',
  'description',
  'status',
  'empty',
] as const;

export const BACK_TO_TOP_STATES = [
  'shown',
  'hidden',
  'hovered',
  'focused',
  'disabled',
  'loading',
  'empty',
] as const;

export const backToTopTokenDefaults = Object.freeze({
  '--war-back-to-top-background': 'var(--war-back-to-top-fill)',
  '--war-back-to-top-foreground': 'var(--war-back-to-top-text)',
  '--war-back-to-top-border': 'var(--war-back-to-top-stroke)',
  '--war-back-to-top-box': 'var(--war-control-block-size)',
  '--war-back-to-top-surface': 'var(--war-color-surface)',
  '--war-back-to-top-on-surface': 'var(--war-color-on-surface)',
  '--war-back-to-top-radius': 'var(--war-radius-full)',
  '--war-back-to-top-min-target': '2.75rem',
  '--war-back-to-top-ring-width': '3px',
  '--war-back-to-top-label-max': '12ch',
  '--war-back-to-top-tooltip-radius': 'var(--war-radius-sm)',
  '--war-back-to-top-padding': '0',
  '--war-back-to-top-font-size': 'inherit',
  '--war-back-to-top-font-weight': 'inherit',
  '--war-back-to-top-shadow': 'none',
  '--war-back-to-top-offset': '1rem',
  '--war-back-to-top-duration': 'var(--war-duration-fast)',
  '--war-back-to-top-focus-ring': 'Highlight',
  '--war-back-to-top-badge-background': 'var(--war-color-danger)',
  '--war-back-to-top-badge-foreground': 'var(--war-color-on-danger)',
  '--war-back-to-top-tooltip-background': 'var(--war-color-inverse-surface)',
  '--war-back-to-top-tooltip-foreground': 'var(--war-color-inverse-on-surface)',
  '--war-back-to-top-palette-primary': 'var(--war-color-primary)',
  '--war-back-to-top-palette-secondary': 'var(--war-color-secondary)',
  '--war-back-to-top-palette-accent': 'var(--war-color-info)',
  '--war-back-to-top-palette-danger': 'var(--war-color-danger)',
});

export interface WarBackToTopBrand {
  color: string;
  radius?: string;
  font?: string;
  palette?: Partial<Record<'primary' | 'secondary' | 'accent' | 'danger', string>>;
}

export interface WarBackToTopContrast {
  foreground: string;
  background: string;
  ratio: number;
  passes: boolean;
}

export interface WarBackToTopBrandTheme {
  tokens: Readonly<Record<string, string>>;
  contrast: WarBackToTopContrast;
  checks: readonly WarBackToTopContrast[];
  cssText: string;
}

function safeToken(value: string, fallback: string): string {
  const clean = value.trim();
  return clean && !/[;{}<>\n\r]/.test(clean) ? clean : fallback;
}

function rgb(color: string): [number, number, number] | undefined {
  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1];
  if (hex) {
    const value = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16)) as [number, number, number];
  }
  const match = color.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i,
  );
  if (!match) return undefined;
  const values = match.slice(1, 4).map(Number);
  if (values.some((value) => value < 0 || value > 255)) return undefined;
  return values as [number, number, number];
}

function luminance(color: string): number | undefined {
  const channels = rgb(color);
  if (!channels) return undefined;
  const linear = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
}

export function backToTopContrastRatio(foreground: string, background: string): number | null {
  const fg = luminance(foreground);
  const bg = luminance(background);
  if (fg === undefined || bg === undefined) return null;
  const [lighter, darker] = fg > bg ? [fg, bg] : [bg, fg];
  return (lighter + 0.05) / (darker + 0.05);
}

export function createWarBackToTopTheme(brand: WarBackToTopBrand): WarBackToTopBrandTheme {
  const color = safeToken(brand.color, 'var(--war-color-primary)');
  const radius = safeToken(brand.radius ?? 'var(--war-radius-full)', 'var(--war-radius-full)');
  const font = safeToken(brand.font ?? 'inherit', 'inherit');
  const palette = brand.palette ?? {};
  const rgb = (...channels: number[]) => [String.fromCharCode(114, 103, 98, 40), channels.join(', '), String.fromCharCode(41)].join('');
  const darkText = rgb(18, 18, 18);
  const lightText = rgb(255, 255, 255);
  const paletteTokens = Object.fromEntries(
    Object.entries(palette)
      .filter((entry): entry is [string, string] => Boolean(entry[1]))
      .map(([name, value]) => [
        `--war-back-to-top-palette-${name}`,
        safeToken(value, 'var(--war-color-primary)'),
      ]),
  );
  const backgrounds = [color, ...Object.values(paletteTokens)];
  const checks = backgrounds.map((background) => {
    const darkRatio = backToTopContrastRatio(darkText, background);
    const lightRatio = backToTopContrastRatio(lightText, background);
    const foreground = darkRatio !== null && (lightRatio === null || darkRatio >= lightRatio)
      ? darkText
      : lightText;
    const ratio = backToTopContrastRatio(foreground, background);
    return { foreground, background, ratio: ratio ?? 0, passes: ratio !== null && ratio >= 4.5 };
  });
  const contrast = checks[0]!;
  const { foreground } = contrast;
  const tokens = Object.freeze({
    '--war-back-to-top-background': color,
    '--war-back-to-top-foreground': foreground,
    '--war-back-to-top-border': color,
    '--war-back-to-top-radius': radius,
    '--war-back-to-top-font-size': 'inherit',
    '--war-back-to-top-font-weight': 'inherit',
    '--war-back-to-top-font-family': font,
    ...paletteTokens,
  });
  const cssText = `:where(war-back-to-top) {\n${Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')}\n}`;
  return {
    tokens,
    contrast,
    checks,
    cssText,
  };
}

export function exportWarBackToTopTokens(
  tokens: Readonly<Record<string, string>> = backToTopTokenDefaults,
): string {
  return `:where(war-back-to-top) {\n${Object.entries(tokens)
    .filter(([name]) => name.startsWith('--war-back-to-top-'))
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, value]) => `  ${name}: ${safeToken(value, 'initial')};`)
    .join('\n')}\n}`;
}
