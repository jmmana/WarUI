import { css, unsafeCSS } from 'lit';
import {
  createTheme,
  exportTokens,
  palettes,
  themes,
  contrastRatio,
  type BrandInput,
  type BrandTheme,
} from '@warlockcode/warui-themes';

export const FAB_THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
export const FAB_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const FAB_PALETTES = [
  'okabe-ito',
  'blues',
  'orange-blue',
  'brand',
] as const;

/** Stable `data-state` tokens, also exposed as `:state()` where supported. */
export const FAB_STATES = [
  'open',
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'error',
  'empty',
] as const;

/** Stable `::part()` names. */
export const FAB_PARTS = [
  'base',
  'icon',
  'active-icon',
  'content',
  'label',
  'spinner',
  'badge',
  'progress',
  'tooltip',
  'backdrop',
  'actions',
  'sub-actions',
  'action',
  'action-icon',
  'action-label',
  'action-badge',
  'action-tooltip',
  'confirm',
  'undo',
  'text-alternative',
] as const;

/** Every `--war-fab-*` token a page may set, with its documented default. */
export const FAB_TOKENS: readonly { name: string; default: string }[] = [
  { name: '--war-fab-background', default: 'var(--war-color-primary)' },
  { name: '--war-fab-foreground', default: 'var(--war-color-on-primary)' },
  { name: '--war-fab-border', default: 'var(--war-color-primary)' },
  { name: '--war-fab-radius', default: 'var(--war-radius-full, 50%)' },
  { name: '--war-fab-size', default: '56px' },
  { name: '--war-fab-font-family', default: 'var(--war-font-family)' },
  { name: '--war-fab-font-scale', default: '1' },
  { name: '--war-fab-label-max-inline-size', default: '16rem' },
  { name: '--war-fab-backdrop', default: 'var(--war-color-on-surface)' },
  { name: '--war-fab-z-index', default: '1000' },
  { name: '--war-fab-action-size', default: '44px' },
  { name: '--war-fab-action-gap', default: '12px' },
  { name: '--war-fab-action-background', default: 'var(--war-color-surface)' },
  { name: '--war-fab-action-foreground', default: 'var(--war-color-primary)' },
];

function lines(colors: Readonly<Record<string, string>>): string {
  return Object.entries(colors)
    .map(([key, value]) => `--war-color-${key}: ${value};`)
    .join(' ');
}

const themeRules = (['light', 'dark', 'high-contrast'] as const)
  .map(
    (name) =>
      `:host([data-fab-theme='${name}']) { ${lines(themes[name] as Record<string, string>)} }`,
  )
  .join('\n');

export const fabThemeStyles = [
  unsafeCSS(themeRules),
  css`
    :host {
      font-family: var(--war-fab-font-family, var(--war-font-family));
    }
    [part='label'],
    [part='action-label'],
    [part='tooltip'] {
      font-size: calc(
        var(--war-font-size-sm, 0.875rem) * var(--war-fab-font-scale, 1)
      );
      font-variant-numeric: tabular-nums;
    }
    :host([data-fab-theme='high-contrast']) [part='base'],
    :host([data-fab-theme='high-contrast']) [part='action'] {
      border-width: 3px;
      border-color: var(--war-color-on-surface);
    }
    :host([data-fab-theme='high-contrast']) :focus-visible {
      outline-width: 4px;
    }
    :host([data-density='compact']) {
      --war-fab-action-gap: 6px;
      --war-fab-action-size: 40px;
    }
    :host([data-density='spacious']) {
      --war-fab-action-gap: 20px;
      --war-fab-action-size: 52px;
    }
    :host([data-density='compact']) [part='base'][data-extended] {
      padding-inline: 10px;
    }
    :host([data-density='spacious']) [part='base'][data-extended] {
      padding-inline: 24px;
    }
    :host([touch-targets='large']) {
      --war-fab-action-size: 56px;
      --war-fab-action-gap: 16px;
    }
    :host([touch-targets='large']) [part='base']::after {
      inset: min(0px, calc((var(--war-fab-size-effective) - 56px) / 2));
    }
  `,
];

/** A complete theme for the FAB from a few brand values, with contrast checks. */
export function createFabTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary'];
  const onPrimary = tokens['--war-color-on-primary'];
  if (primary) {
    tokens['--war-fab-background'] = primary;
    tokens['--war-fab-border'] = primary;
    tokens['--war-fab-action-foreground'] = primary;
  }
  if (onPrimary) tokens['--war-fab-foreground'] = onPrimary;
  if (brand.font) tokens['--war-fab-font-family'] = brand.font;
  const radius = tokens['--war-radius-md'];
  if (brand.radius !== undefined && radius) tokens['--war-fab-radius'] = radius;
  return {
    ...base,
    tokens,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const body = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${body.join('\n')}\n}\n`;
    },
  };
}

/** The theme tokens and every FAB token as plain CSS for design tools. */
export function exportFabTokens(
  theme: keyof typeof themes = 'light',
  scope = ':root',
): string {
  const own = FAB_TOKENS.map((token) => `  ${token.name}: ${token.default};`);
  return `${exportTokens(theme, scope).replace(/\n$/, '')}\n${scope} {\n${own.join('\n')}\n}\n`;
}

/**
 * Background and readable text colour of the action at `index` for a palette
 * name or a list of colours. Unknown names return nothing.
 */
export function fabPaletteColor(
  palette: unknown,
  index: number,
): { background: string; foreground: string } | undefined {
  const colors: readonly string[] | undefined = Array.isArray(palette)
    ? (palette as string[])
    : typeof palette === 'string'
      ? (palettes as Record<string, { colors: readonly string[] }>)[palette]
          ?.colors
      : undefined;
  const background = colors?.length ? colors[index % colors.length] : undefined;
  if (!background) return undefined;
  const dark = themes.light['on-surface'];
  const light = themes.light.surface;
  const foreground =
    (contrastRatio(dark, background) ?? 0) >=
    (contrastRatio(light, background) ?? 0)
      ? dark
      : light;
  return { background, foreground };
}
