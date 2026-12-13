/** Design tokens, density presets and the theme builder for WarVirtualScroller. */

export type WarVirtualScrollerThemeName =
  'auto' | 'light' | 'dark' | 'high-contrast';
export type WarVirtualScrollerDensity = 'compact' | 'standard' | 'comfortable';
export type WarVirtualScrollerTokenKind =
  'color' | 'size' | 'font' | 'time' | 'other';

export interface WarVirtualScrollerToken {
  name: string;
  kind: WarVirtualScrollerTokenKind;
  /** Changing it can change item size, so the scroller re-measures. */
  sizeAffecting: boolean;
  /** The global WarUI token it falls back to. */
  global: string;
  /** The last fallback in the chain. */
  fallback: string;
  description: string;
}

const token = (
  name: string,
  kind: WarVirtualScrollerTokenKind,
  global: string,
  fallback: string,
  description: string,
  sizeAffecting = false,
): WarVirtualScrollerToken => ({
  name: `--war-vs-${name}`,
  kind,
  sizeAffecting,
  global,
  fallback,
  description,
});

/** The single source of truth for every component token. */
export const virtualScrollerTokens: readonly WarVirtualScrollerToken[] = [
  token('item-bg', 'color', '--_surface', 'transparent', 'Item background.'),
  token('item-bg-hover', 'color', '--_hover', 'transparent', 'Hover tint.'),
  token('item-fg', 'color', '--_text', 'inherit', 'Item text colour.'),
  token(
    'item-bg-selected',
    'color',
    '--_selected',
    'transparent',
    'Selected background.',
  ),
  token('divider-color', 'color', '--_border', 'currentcolor', 'Row divider.'),
  token(
    'focus-ring-color',
    'color',
    '--_accent',
    'currentcolor',
    'Focus ring colour.',
  ),
  token('focus-ring-width', 'size', '--_focus-width', '3px', 'Focus ring.'),
  token(
    'item-padding-inline',
    'size',
    '--_space-3',
    '12px',
    'Inline padding.',
    true,
  ),
  token(
    'item-padding-block',
    'size',
    '--_space-2',
    '4px',
    'Block padding.',
    true,
  ),
  token('radius', 'size', '--_radius', '4px', 'Corner radius.'),
  token('font-family', 'font', '--_font', 'inherit', 'Font family.', true),
  token('font-size', 'font', '--_font-size', 'inherit', 'Font size.', true),
  token('group-header-bg', 'color', '--_surface', 'transparent', 'Group bar.'),
  token('skeleton-color', 'color', '--_border', 'currentcolor', 'Skeleton.'),
  token('skeleton-animation', 'other', '--_none', 'none', 'Shimmer.'),
  token('empty-fg', 'color', '--_text', 'inherit', 'Empty state text.'),
  token('scrollbar-size', 'size', '--_none', '8px', 'Overlay width.'),
  token('thumb-color', 'color', '--_border', 'currentcolor', 'Thumb colour.'),
  token('track-color', 'color', '--_surface', 'transparent', 'Track colour.'),
  token(
    'native-scrollbar-color',
    'other',
    '--_none',
    'auto',
    'scrollbar-color value.',
  ),
  token(
    'native-scrollbar-width',
    'other',
    '--_none',
    'auto',
    'scrollbar-width value.',
  ),
  token('duration', 'time', '--_duration', '150ms', 'Transition duration.'),
  token('easing', 'other', '--_easing', 'ease-out', 'Transition curve.'),
  token('density-scale', 'other', '--_none', '1', 'Density multiplier.', true),
];

export const virtualScrollerTokenNames: readonly string[] =
  virtualScrollerTokens.map((t) => t.name);

/** The fallback chain for a token: component, global, hard-coded default. */
export function virtualScrollerTokenVar(name: string): string {
  const item = virtualScrollerTokens.find(
    (t) => t.name === name || t.name === `--war-vs-${name}`,
  );
  if (!item) return `var(${name})`;
  return `var(${item.name}, var(${item.global}, ${item.fallback}))`;
}

/** The token names that change item size. */
export const virtualScrollerSizeTokens: readonly string[] =
  virtualScrollerTokens.filter((t) => t.sizeAffecting).map((t) => t.name);

/** The fixed item size and scale of each density preset. */
export const virtualScrollerDensities: Record<
  WarVirtualScrollerDensity,
  { itemSize: number; scale: number; paddingBlock: number }
> = {
  compact: { itemSize: 32, scale: 0.8, paddingBlock: 2 },
  standard: { itemSize: 40, scale: 1, paddingBlock: 4 },
  comfortable: { itemSize: 56, scale: 1.4, paddingBlock: 8 },
};

/** The token JSON schema that theme exports validate against. */
export const virtualScrollerTokenSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'WarVirtualScroller tokens',
  type: 'object',
  additionalProperties: false,
  properties: Object.fromEntries(
    virtualScrollerTokens.map((t) => [
      t.name,
      { type: 'string', description: t.description },
    ]),
  ),
} as const;

const HEX = /^#([\da-f]{3}|[\da-f]{6})$/i;
const FUNC = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i;

/** Reads a hex or rgb colour into 0..255 channels, or null. */
export function virtualScrollerParseColor(
  value: string,
): [number, number, number] | null {
  const text = value.trim();
  const hex = HEX.exec(text);
  if (hex) {
    const raw = hex[1]!;
    const full =
      raw.length === 3
        ? raw
            .split('')
            .map((c) => c + c)
            .join('')
        : raw;
    return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const fn = FUNC.exec(text);
  return fn ? [Number(fn[1]), Number(fn[2]), Number(fn[3])] : null;
}

const channel = (v: number) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** The WCAG contrast ratio of two colours, or 0 when one cannot be read. */
export function virtualScrollerContrast(fg: string, bg: string): number {
  const a = virtualScrollerParseColor(fg);
  const b = virtualScrollerParseColor(bg);
  if (!a || !b) return 0;
  const lum = (c: number[]) =>
    0.2126 * channel(c[0]!) + 0.7152 * channel(c[1]!) + 0.0722 * channel(c[2]!);
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export interface WarVirtualScrollerThemeInputs {
  surface: string;
  text: string;
  accent: string;
  border?: string;
  hover?: string;
  selected?: string;
  font?: string;
  radius?: string;
}

export interface WarVirtualScrollerTheme {
  tokens: Record<string, string>;
  inputs: WarVirtualScrollerThemeInputs;
}

/** Builds a token set from a few colours. */
export function virtualScrollerCreateTheme(
  inputs: WarVirtualScrollerThemeInputs,
): WarVirtualScrollerTheme {
  const mix = (pct: number) =>
    `color-mix(in srgb, ${inputs.text} ${pct}%, ${inputs.surface})`;
  const tokens: Record<string, string> = {
    '--war-vs-item-bg': inputs.surface,
    '--war-vs-item-fg': inputs.text,
    '--war-vs-item-bg-hover': inputs.hover ?? mix(8),
    '--war-vs-item-bg-selected': inputs.selected ?? mix(16),
    '--war-vs-divider-color': inputs.border ?? mix(20),
    '--war-vs-focus-ring-color': inputs.accent,
    '--war-vs-thumb-color': inputs.border ?? mix(40),
    '--war-vs-track-color': inputs.surface,
    '--war-vs-empty-fg': mix(70),
  };
  if (inputs.font) tokens['--war-vs-font-family'] = inputs.font;
  if (inputs.radius) tokens['--war-vs-radius'] = inputs.radius;
  return { tokens, inputs };
}

export interface WarVirtualScrollerContrastReport {
  level: 'AA' | 'AAA';
  checks: { pair: string; ratio: number; needed: number; pass: boolean }[];
  pass: boolean;
}

/** Checks text at 4.5:1 and the UI boundary at 3:1 (7:1 and 4.5:1 for AAA). */
export function virtualScrollerValidateContrast(
  theme: WarVirtualScrollerTheme,
  level: 'AA' | 'AAA' = 'AA',
): WarVirtualScrollerContrastReport {
  const { surface, text, accent } = theme.inputs;
  const textNeed = level === 'AAA' ? 7 : 4.5;
  const uiNeed = level === 'AAA' ? 4.5 : 3;
  const rows: [string, number, number][] = [
    ['text on surface', virtualScrollerContrast(text, surface), textNeed],
    ['focus ring on surface', virtualScrollerContrast(accent, surface), uiNeed],
  ];
  const checks = rows.map(([pair, ratio, needed]) => ({
    pair,
    ratio: Math.round(ratio * 100) / 100,
    needed,
    pass: ratio >= needed,
  }));
  return { level, checks, pass: checks.every((c) => c.pass) };
}

/** Serialises a theme as CSS (scoped to a selector), JSON or a JS module. */
export function virtualScrollerExportTokens(
  theme: WarVirtualScrollerTheme,
  format: 'css' | 'json' | 'js' = 'css',
  selector = 'war-virtual-scroller',
): string {
  if (format === 'json') return JSON.stringify(theme.tokens, null, 2);
  if (format === 'js')
    return `export default ${JSON.stringify(theme.tokens, null, 2)};\n`;
  const lines = Object.entries(theme.tokens).map(([k, v]) => `  ${k}: ${v};`);
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

/** Whether an object is a valid token set for the published schema. */
export function virtualScrollerValidateTokens(
  value: Record<string, unknown>,
): string[] {
  const problems: string[] = [];
  for (const [k, v] of Object.entries(value)) {
    if (!virtualScrollerTokenNames.includes(k)) problems.push(`unknown ${k}`);
    else if (typeof v !== 'string') problems.push(`${k} is not a string`);
  }
  return problems;
}
