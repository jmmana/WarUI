/** Pure theming helpers for WarDataList (area A10): token table, themes, scales and export. */

export type WarDataListThemeName =
  'light' | 'dark' | 'system' | 'high-contrast';
export type WarDataListSizeName = 'sm' | 'md' | 'lg';

export interface WarDataListTokenSpec {
  name: string;
  fallback: string;
  description: string;
  group: 'color' | 'space' | 'shape' | 'motion' | 'focus';
}

/** Every public CSS custom property, each falling back to a shared design token. */
export const THEME_TOKENS: readonly WarDataListTokenSpec[] = [
  {
    name: '--war-datalist-gap',
    fallback: '0.5rem',
    description: 'Gap between items',
    group: 'space',
  },
  {
    name: '--war-datalist-item-padding',
    fallback: '0.5rem',
    description: 'Item padding',
    group: 'space',
  },
  {
    name: '--war-datalist-item-min-height',
    fallback: '2.5rem',
    description: 'Minimum item height',
    group: 'space',
  },
  {
    name: '--war-datalist-radius',
    fallback: 'var(--war-radius-md)',
    description: 'Item corner radius',
    group: 'shape',
  },
  {
    name: '--war-datalist-item-bg',
    fallback: 'var(--war-color-surface)',
    description: 'Item background',
    group: 'color',
  },
  {
    name: '--war-datalist-item-fg',
    fallback: 'var(--war-color-on-surface)',
    description: 'Item text colour',
    group: 'color',
  },
  {
    name: '--war-datalist-selected-bg',
    fallback: 'var(--war-color-primary-container)',
    description: 'Selected item background',
    group: 'color',
  },
  {
    name: '--war-datalist-border',
    fallback: 'var(--war-color-outline-variant)',
    description: 'Item border colour',
    group: 'color',
  },
  {
    name: '--war-datalist-focus-ring',
    fallback: 'var(--war-color-primary)',
    description: 'Focus ring colour',
    group: 'focus',
  },
  {
    name: '--war-datalist-focus-ring-width',
    fallback: '2px',
    description: 'Focus ring width',
    group: 'focus',
  },
  {
    name: '--war-datalist-transition-duration',
    fallback: '200ms',
    description: 'Transition duration',
    group: 'motion',
  },
  {
    name: '--war-datalist-transition-easing',
    fallback: 'ease',
    description: 'Transition easing',
    group: 'motion',
  },
];

export const DENSITY_SCALE = {
  compact: { padding: '0.125rem 0.5rem', gap: '0.25rem', minHeight: '2rem' },
  standard: { padding: '0.5rem', gap: '0.5rem', minHeight: '2.5rem' },
  comfortable: { padding: '0.75rem 1rem', gap: '0.75rem', minHeight: '3rem' },
} as const;

export const SIZE_SCALE: Record<
  WarDataListSizeName,
  { fontSize: string; media: string }
> = {
  sm: { fontSize: '0.875rem', media: '2rem' },
  md: { fontSize: '1rem', media: '2.5rem' },
  lg: { fontSize: '1.125rem', media: '3rem' },
};

export const PART_NAMES = [
  'list',
  'item',
  'title',
  'subtitle',
  'meta',
  'media',
  'avatar',
  'actions',
  'header',
  'footer',
  'checkbox',
  'group-header',
  'pager',
  'editor',
  'drag-handle',
  'empty',
] as const;
export type WarDataListPartName = (typeof PART_NAMES)[number];

export const STATE_ATTRIBUTES = [
  'data-selected',
  'data-state',
  'data-match',
  'data-highlight',
  'aria-busy',
  'aria-disabled',
  'aria-current',
] as const;

export type WarDataListTokenOverrides = Record<string, string>;

/** Accepts `--war-datalist-*` names only and drops non-string values. */
export function sanitizeTokens(
  tokens: Record<string, unknown> | undefined,
): WarDataListTokenOverrides {
  const out: WarDataListTokenOverrides = {};
  for (const [name, value] of Object.entries(tokens ?? {}))
    if (
      /^--war-datalist-[a-z0-9-]+$/.test(name) &&
      typeof value === 'string' &&
      value.trim()
    )
      out[name] = value.trim();
  return out;
}

export function resolveScheme(
  theme: WarDataListThemeName,
  prefersDark: boolean,
): 'light' | 'dark' | 'high-contrast' {
  if (theme === 'system') return prefersDark ? 'dark' : 'light';
  return theme;
}

export function scaleTokens(
  density: keyof typeof DENSITY_SCALE,
  size: WarDataListSizeName,
): WarDataListTokenOverrides {
  const d = DENSITY_SCALE[density];
  return {
    '--war-datalist-item-padding': d.padding,
    '--war-datalist-gap': d.gap,
    '--war-datalist-item-min-height': d.minHeight,
    '--war-datalist-font-size': SIZE_SCALE[size].fontSize,
    '--war-datalist-media-size': SIZE_SCALE[size].media,
  };
}

export interface WarDataListThemeDefinition {
  name: string;
  tokens: WarDataListTokenOverrides;
  extends?: string;
}

export function defineTheme(
  name: string,
  tokens: Record<string, unknown>,
  base?: WarDataListThemeDefinition,
): WarDataListThemeDefinition {
  return {
    name,
    extends: base?.name,
    tokens: { ...(base?.tokens ?? {}), ...sanitizeTokens(tokens) },
  };
}

export function themeToCss(
  theme: WarDataListThemeDefinition,
  selector = ':host',
): string {
  const lines = Object.entries(theme.tokens).map(([k, v]) => `  ${k}: ${v};`);
  return `${selector} {\n${lines.join('\n')}\n}`;
}

export function exportTokens(
  overrides: WarDataListTokenOverrides,
  format: 'json' | 'css' = 'json',
): string {
  const full: Record<string, string> = {};
  for (const token of THEME_TOKENS)
    full[token.name] = overrides[token.name] ?? token.fallback;
  for (const [k, v] of Object.entries(overrides)) full[k] = v;
  if (format === 'css')
    return `:root {\n${Object.entries(full)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n')}\n}`;
  return JSON.stringify(full, null, 2);
}

/** Class names per part, validated against the known part list. */
export function sanitizePartClasses(
  classes: Record<string, string> | undefined,
): Partial<Record<WarDataListPartName, string>> {
  const out: Partial<Record<WarDataListPartName, string>> = {};
  for (const [part, value] of Object.entries(classes ?? {}))
    if (
      (PART_NAMES as readonly string[]).includes(part) &&
      typeof value === 'string'
    )
      out[part as WarDataListPartName] = value;
  return out;
}

/** Contrast ratio between two sRGB hex values, used by the token export to flag weak pairs. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
    const channel = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return (
      0.2126 * channel((n >> 16) & 255) +
      0.7152 * channel((n >> 8) & 255) +
      0.0722 * channel(n & 255)
    );
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}
