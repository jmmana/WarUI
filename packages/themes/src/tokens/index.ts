import { badgeTokens } from './badge.js';
import { contrastRatio } from './color.js';
import { themes } from './palette.js';

export { themes };
export { badgeTokens, fontScale, type BadgeToken } from './badge.js';
export { codeThemes, type CodeThemeName } from './code-themes.js';
export {
  createTheme,
  type BrandInput,
  type BrandTheme,
  type ContrastCheck,
} from './brand.js';
export { contrastRatio } from './color.js';
export { erTableTokens } from './er-table.js';
export {
  colorScale,
  definePalette,
  paletteTokens,
  palettes,
  type ColorPalette,
  type PaletteKind,
  type PaletteName,
} from './palettes.js';

export const scales = {
  'font-family': 'system-ui, sans-serif',
  'font-size-xs': '0.75rem',
  'font-size-sm': '0.875rem',
  'font-size-md': '1rem',
  'font-size-lg': '1.25rem',
  'font-weight-normal': '400',
  'font-weight-semibold': '600',
  'line-height-normal': '1.5',
  'space-2xs': '0.125rem',
  'space-xs': '0.25rem',
  'space-sm': '0.5rem',
  'space-md': '0.75rem',
  'space-lg': '1rem',
  'space-xl': '1.5rem',
  'radius-sm': '0.25rem',
  'radius-md': '0.5rem',
  'radius-lg': '0.75rem',
  'radius-full': '9999px',
  'indicator-size-xs': '0.5rem',
  'indicator-size-sm': '0.75rem',
  'indicator-size-md': '1rem',
  'indicator-size-lg': '1.5rem',
  'indicator-size-xl': '2rem',
  // Text on a fill of any colour: black and white, the same in every theme and mode.
  'ink-light': '#ffffff',
  'ink-dark': '#000000',
  'border-width': '1px',
  'focus-width': '2px',
  'elevation-none': 'none',
  'elevation-sm': '0 1px 3px var(--war-color-border)',
  'elevation-md': '0 2px 8px var(--war-color-border)',
  'duration-fast': '120ms',
  'duration-normal': '200ms',
  'duration-slow': '320ms',
  'easing-standard': 'ease-in-out',
  'easing-enter': 'ease-out',
  'z-base': '0',
  'z-dropdown': '100',
  'z-overlay': '200',
  'z-dialog': '300',
  'z-toast': '400',
} as const;

export const densities = {
  compact: {
    'control-block-size': '1.75rem',
    'control-padding-inline': '0.5rem',
  },
  normal: {
    'control-block-size': '2.25rem',
    'control-padding-inline': '0.75rem',
  },
  comfortable: {
    'control-block-size': '2.75rem',
    'control-padding-inline': '1rem',
  },
} as const;

export type TokenName =
  | `color-${keyof typeof themes.light}`
  | keyof typeof scales
  | keyof typeof densities.normal;

/** Returns a CSS reference for a WarUI design token. */
export function cssVar<Name extends TokenName>(
  name: Name,
): `var(--war-${Name})` {
  return `var(--war-${name})`;
}

/**
 * Exports the tokens of one theme as plain CSS custom properties for design
 * tools. `scope` is the selector (default `:root`); unknown themes throw.
 */
export function exportTokens(
  theme: keyof typeof themes = 'light',
  scope = ':root',
  options: ExportOptions = {},
): string {
  const colors = (themes as Record<string, Record<string, string>>)[theme];
  if (!colors) throw new RangeError(`Unknown theme: ${String(theme)}`);
  if (!/^[\w\s.#:\[\]="'>*-]+$/.test(scope))
    throw new TypeError(`Invalid scope selector: ${scope}`);
  const lines = [
    ...Object.entries(scales),
    ...Object.entries(densities.normal),
  ].map(([name, value]) => `  --war-${name}: ${value};`);
  lines.push(
    ...Object.entries(colors).map(
      ([name, value]) => `  --war-color-${name}: ${value};`,
    ),
  );
  if (options.components)
    lines.push(
      ...badgeTokens
        .filter((token) => token.default !== '')
        .map((token) => `  ${token.name}: ${token.default};`),
    );
  const body = `${scope} {\n${lines.join('\n')}\n}\n`;
  if (!options.contrast) return body;
  const report = contrastReport(theme).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  return `/* Contrast of the ${theme} theme\n${report.join('\n')}\n */\n${body}`;
}

export interface ExportOptions {
  /** Also export the documented `--war-badge-*` defaults. */
  components?: boolean;
  /** Prepend a comment with the contrast ratio of every colour pair. */
  contrast?: boolean;
}

const CONTRAST_TONES = ['primary', 'secondary', 'neutral', 'danger', 'warning', 'success', 'info'] as const;

/** Contrast of every `on-*` text colour over its background, plus text over the surface. */
export function contrastReport(
  theme: keyof typeof themes = 'light',
): { name: string; ratio: number; required: number; pass: boolean }[] {
  const colors = (themes as Record<string, Record<string, string>>)[theme];
  if (!colors) throw new RangeError(`Unknown theme: ${String(theme)}`);
  const strict = theme === 'high-contrast';
  const required = strict ? 7 : 4.5;
  const pairs: [string, string, string][] = [
    ['on-surface on surface', 'on-surface', 'surface'],
    ...CONTRAST_TONES.flatMap((tone): [string, string, string][] => [
      [`on-${tone} on ${tone}`, `on-${tone}`, tone],
    ]),
    ...CONTRAST_TONES.filter((tone) => `${tone}-container` in colors).map(
      (tone): [string, string, string] => [
        `on-${tone}-container on ${tone}-container`,
        `on-${tone}-container`,
        `${tone}-container`,
      ],
    ),
  ];
  return pairs.map(([name, foreground, background]) => {
    const ratio = contrastRatio(colors[foreground] ?? '', colors[background] ?? '') ?? 0;
    return { name, ratio, required, pass: ratio >= required };
  });
}
