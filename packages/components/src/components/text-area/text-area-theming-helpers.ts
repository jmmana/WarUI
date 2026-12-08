import {
  colorScale as themeColorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  fontScale as themeFontScale,
  palettes,
  paletteTokens,
  scales,
  themes,
  type BrandTheme,
  type ColorPalette,
  type PaletteKind,
  type PaletteName,
} from '@warlockcode/warui-themes';
import type { WarTextAreaDensity } from './text-area-presentation-helpers.js';

export type WarTextAreaTheme = 'light' | 'dark' | 'auto' | 'high-contrast';
export type WarTextAreaResolvedTheme = 'light' | 'dark' | 'high-contrast';
export type WarTextAreaColorScale =
  | 'auto'
  | 'accessible'
  | 'sequential'
  | 'diverging'
  | 'categorical';
export type WarTextAreaPaletteName = PaletteName;
export type WarTextAreaColorPalette = Omit<ColorPalette, 'colorBlindSafe'> & {
  colorBlindSafe?: boolean;
};

export interface WarTextAreaToken {
  name: string;
  category:
    | 'color'
    | 'spacing'
    | 'radius'
    | 'border'
    | 'typography'
    | 'elevation'
    | 'state'
    | 'chrome';
  default: string;
  description: string;
}

export interface WarTextAreaPart {
  name: string;
  description: string;
}

export type WarTextAreaStateName =
  | 'hovered'
  | 'selected'
  | 'focused'
  | 'focus-visible'
  | 'disabled'
  | 'readonly'
  | 'loading'
  | 'empty'
  | 'invalid'
  | 'warning'
  | 'success'
  | 'dirty'
  | 'pristine'
  | 'touched'
  | 'fullscreen'
  | 'drag-over';

export interface WarTextAreaStateDoc {
  name: WarTextAreaStateName;
  description: string;
}

export interface WarTextAreaBrandInput {
  color: string;
  radius?: string;
  font?: string;
  scheme?: 'light' | 'dark';
}

export interface WarTextAreaContrastCheck {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
}

export interface WarTextAreaBrandTheme {
  tokens: Record<string, string>;
  contrast: WarTextAreaContrastCheck[];
  ok: boolean;
  failing: string[];
  css(scope?: string): string;
}

export interface WarTextAreaExportTokensOptions {
  theme?: WarTextAreaResolvedTheme;
  selector?: string;
  contrast?: boolean;
  overrides?: Record<string, string>;
}

export interface WarTextAreaApplyTokensOptions {
  nonce?: string;
  selector?: string;
}

const VALID_THEMES = new Set<string>(['light', 'dark', 'auto', 'high-contrast']);
const VALID_RESOLVED_THEMES = new Set<string>([
  'light',
  'dark',
  'high-contrast',
]);
const VALID_DENSITIES = new Set<string>([
  'compact',
  'comfortable',
  'spacious',
]);
const VALID_COLOR_SCALES = new Set<string>([
  'auto',
  'accessible',
  'sequential',
  'diverging',
  'categorical',
]);

/** Documented `--war-text-area-*` token contract with defaults. */
export const textAreaTokens: readonly WarTextAreaToken[] = [
  {
    name: '--war-text-area-bg',
    category: 'color',
    default: 'var(--war-color-surface)',
    description: 'Container background color.',
  },
  {
    name: '--war-text-area-color',
    category: 'color',
    default: 'var(--war-color-on-surface)',
    description: 'Primary text and caret color.',
  },
  {
    name: '--war-text-area-placeholder-color',
    category: 'color',
    default: 'var(--war-color-on-surface-muted)',
    description: 'Placeholder text color.',
  },
  {
    name: '--war-text-area-label-color',
    category: 'color',
    default: 'var(--war-color-on-surface)',
    description: 'Field label color.',
  },
  {
    name: '--war-text-area-floating-label-color',
    category: 'color',
    default: 'var(--war-color-primary)',
    description: 'Floating label color when active or focused.',
  },
  {
    name: '--war-text-area-filled-bg',
    category: 'color',
    default: 'var(--war-color-surface-subtle)',
    description: 'Background for filled variant.',
  },
  {
    name: '--war-text-area-border-color',
    category: 'border',
    default: 'var(--war-color-border)',
    description: 'Resting container border color.',
  },
  {
    name: '--war-text-area-border-width',
    category: 'border',
    default: 'var(--war-border-width, 1px)',
    description: 'Container border width.',
  },
  {
    name: '--war-text-area-hover-border-color',
    category: 'state',
    default: 'var(--war-color-on-surface-muted)',
    description: 'Border color when hovered.',
  },
  {
    name: '--war-text-area-focus-border-color',
    category: 'state',
    default: 'var(--war-color-primary)',
    description: 'Border color when focused.',
  },
  {
    name: '--war-text-area-focus-ring-color',
    category: 'state',
    default: 'var(--war-color-focus-ring)',
    description: 'Focus ring outline color.',
  },
  {
    name: '--war-text-area-focus-ring-width',
    category: 'state',
    default: 'var(--war-focus-width, 2px)',
    description: 'Focus ring outline width.',
  },
  {
    name: '--war-text-area-focus-ring-offset',
    category: 'state',
    default: '1px',
    description: 'Focus ring outline offset.',
  },
  {
    name: '--war-text-area-error-border-color',
    category: 'state',
    default: 'var(--war-color-danger)',
    description: 'Border color in invalid/error state.',
  },
  {
    name: '--war-text-area-warning-border-color',
    category: 'state',
    default: 'var(--war-color-warning)',
    description: 'Border color in warning state.',
  },
  {
    name: '--war-text-area-success-border-color',
    category: 'state',
    default: 'var(--war-color-success)',
    description: 'Border color in success state.',
  },
  {
    name: '--war-text-area-disabled-bg',
    category: 'state',
    default: 'var(--war-color-disabled)',
    description: 'Background color when disabled.',
  },
  {
    name: '--war-text-area-disabled-border-color',
    category: 'state',
    default: 'var(--war-color-border-subtle)',
    description: 'Border color when disabled.',
  },
  {
    name: '--war-text-area-disabled-color',
    category: 'state',
    default: 'var(--war-color-on-disabled)',
    description: 'Text color when disabled.',
  },
  {
    name: '--war-text-area-readonly-bg',
    category: 'state',
    default: 'var(--war-color-surface-subtle)',
    description: 'Background color when read-only.',
  },
  {
    name: '--war-text-area-radius',
    category: 'radius',
    default: 'var(--war-radius-md, 0.5rem)',
    description: 'Container corner radius.',
  },
  {
    name: '--war-text-area-padding-x',
    category: 'spacing',
    default: 'var(--war-space-md, 0.75rem)',
    description: 'Horizontal text padding.',
  },
  {
    name: '--war-text-area-padding-y',
    category: 'spacing',
    default: 'var(--war-space-sm, 0.5rem)',
    description: 'Vertical text padding.',
  },
  {
    name: '--war-text-area-gap',
    category: 'spacing',
    default: 'var(--war-space-xs, 0.25rem)',
    description: 'Gap between label, container, and footer.',
  },
  {
    name: '--war-text-area-control-min-size',
    category: 'spacing',
    default: '24px',
    description: 'Minimum interactive control target size.',
  },
  {
    name: '--war-text-area-touch-min-size',
    category: 'spacing',
    default: '44px',
    description: 'Minimum interactive target size on touch devices.',
  },
  {
    name: '--war-text-area-font-family',
    category: 'typography',
    default: 'var(--war-font-family)',
    description: 'Text area font family.',
  },
  {
    name: '--war-text-area-font-size',
    category: 'typography',
    default: 'var(--war-font-size-md)',
    description: 'Text area font size.',
  },
  {
    name: '--war-text-area-font-weight',
    category: 'typography',
    default: 'var(--war-font-weight-normal, 400)',
    description: 'Text area font weight.',
  },
  {
    name: '--war-text-area-line-height',
    category: 'typography',
    default: 'var(--war-line-height-normal, 1.5)',
    description: 'Text area line height.',
  },
  {
    name: '--war-text-area-label-font-family',
    category: 'typography',
    default: 'var(--war-font-family)',
    description: 'Label font family.',
  },
  {
    name: '--war-text-area-label-font-size',
    category: 'typography',
    default: 'var(--war-font-size-sm)',
    description: 'Label font size.',
  },
  {
    name: '--war-text-area-label-font-weight',
    category: 'typography',
    default: 'var(--war-font-weight-semibold, 600)',
    description: 'Label font weight.',
  },
  {
    name: '--war-text-area-numeric',
    category: 'typography',
    default: 'tabular-nums',
    description: 'Numeric figure style for counters, gutters, and metrics.',
  },
  {
    name: '--war-text-area-value-numeric',
    category: 'typography',
    default: 'normal',
    description: 'Numeric figure style for the editable text area value.',
  },
  {
    name: '--war-text-area-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-none, none)',
    description: 'Container box-shadow elevation.',
  },
  {
    name: '--war-text-area-popover-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-md)',
    description: 'Popover menus and floating panels elevation.',
  },
  {
    name: '--war-text-area-gutter-bg',
    category: 'chrome',
    default: 'var(--war-color-surface-subtle)',
    description: 'Line-number gutter background.',
  },
  {
    name: '--war-text-area-gutter-color',
    category: 'chrome',
    default: 'var(--war-color-on-surface-muted)',
    description: 'Line-number gutter text color.',
  },
  {
    name: '--war-text-area-toolbar-bg',
    category: 'chrome',
    default: 'var(--war-color-surface-subtle)',
    description: 'Header and footer toolbar background.',
  },
  {
    name: '--war-text-area-counter-color',
    category: 'chrome',
    default: 'var(--war-color-on-surface-muted)',
    description: 'Character and word counter text color.',
  },
  {
    name: '--war-text-area-tooltip-bg',
    category: 'chrome',
    default: 'var(--war-color-surface-elevated)',
    description: 'Tooltip background color.',
  },
  {
    name: '--war-text-area-tooltip-color',
    category: 'chrome',
    default: 'var(--war-color-on-surface)',
    description: 'Tooltip text color.',
  },
  {
    name: '--war-text-area-selection-bg',
    category: 'state',
    default: 'var(--war-color-primary-container)',
    description: 'Selected text background highlight.',
  },
  {
    name: '--war-text-area-selection-color',
    category: 'state',
    default: 'var(--war-color-on-primary-container)',
    description: 'Selected text foreground color.',
  },
  {
    name: '--war-text-area-scrollbar-thumb',
    category: 'chrome',
    default: 'var(--war-color-border)',
    description: 'Styled scrollbar thumb color.',
  },
  {
    name: '--war-text-area-scrollbar-track',
    category: 'chrome',
    default: 'transparent',
    description: 'Styled scrollbar track color.',
  },
];

/** Stable, documented list of CSS `::part(...)` targets exposed by `war-text-area`. */
export const textAreaParts: readonly WarTextAreaPart[] = [
  { name: 'base', description: 'Outer wrapper containing label, container, and footer.' },
  { name: 'label', description: 'Field label element.' },
  { name: 'container', description: 'Bordered box wrapping toolbars, field row, and panels.' },
  { name: 'field-row', description: 'Horizontal row holding prefix, gutter, textarea wrapper, suffix, and corner actions.' },
  { name: 'prefix', description: 'Prefix slot container.' },
  { name: 'suffix', description: 'Suffix slot container.' },
  { name: 'gutter', description: 'Line-number gutter container.' },
  { name: 'gutter-line', description: 'Individual line entry in the gutter.' },
  { name: 'line', description: 'Individual line element (gutter line or semantic line item).' },
  { name: 'textarea-wrapper', description: 'Relative wrapper around the textarea, backdrop, and empty slot.' },
  { name: 'scroll-fade-top', description: 'Top scroll fade indicator.' },
  { name: 'scroll-fade-bottom', description: 'Bottom scroll fade indicator.' },
  { name: 'backdrop', description: 'Syntax/validation highlight backdrop mirror.' },
  { name: 'textarea', description: 'Native multi-line `<textarea>` element.' },
  { name: 'empty-state', description: 'Custom empty-state slot overlay when value is empty.' },
  { name: 'resize-handle', description: 'Accessible resize grip button.' },
  { name: 'resize-grip', description: 'Visual corner resize grip indicator.' },
  { name: 'actions', description: 'Corner actions bar (clear, copy, fullscreen, attach, send).' },
  { name: 'toolbar', description: 'Header formatting and action toolbar.' },
  { name: 'footer-toolbar', description: 'Footer formatting and action toolbar.' },
  { name: 'toolbar-item', description: 'Individual toolbar button or toggle.' },
  { name: 'footer', description: 'Footer row holding validation messages, save indicator, and counter.' },
  { name: 'messages', description: 'Validation and helper message list.' },
  { name: 'busy', description: 'Async validation busy indicator.' },
  { name: 'error', description: 'Validation error message.' },
  { name: 'warning', description: 'Validation or limit warning message.' },
  { name: 'success', description: 'Success feedback message.' },
  { name: 'hint', description: 'Helper hint message.' },
  { name: 'counter', description: 'Character, word, and line counter.' },
  { name: 'limit-meter', description: 'Palette-aware non-color + color limit meter bar.' },
  { name: 'tooltip', description: 'Accessible tooltip element.' },
  { name: 'text-alternative', description: 'Plain-text summary alternative region.' },
  { name: 'line-items', description: 'Semantic line list container.' },
  { name: 'reason', description: 'Disabled or read-only explanation text.' },
];

/** Stable, documented list of host states reflected via `:state(...)` and `data-state`. */
export const textAreaStates: readonly WarTextAreaStateDoc[] = [
  { name: 'hovered', description: 'Pointer is hovering over the interactive field.' },
  { name: 'selected', description: 'Text selection inside the textarea is non-empty.' },
  { name: 'focused', description: 'The component currently holds focus.' },
  { name: 'focus-visible', description: 'Keyboard focus ring should be visible.' },
  { name: 'disabled', description: 'Control is disabled (own or ancestor fieldset).' },
  { name: 'readonly', description: 'Control is read-only.' },
  { name: 'loading', description: 'Async validation, transform, or save operation is active.' },
  { name: 'empty', description: 'Current value is empty.' },
  { name: 'invalid', description: 'Visible validation errors are present.' },
  { name: 'warning', description: 'Warnings or soft-limit alerts are present.' },
  { name: 'success', description: 'Explicit success state without errors.' },
  { name: 'dirty', description: 'Value differs from `defaultValue`.' },
  { name: 'pristine', description: 'Value matches `defaultValue`.' },
  { name: 'touched', description: 'User has blurred the control.' },
  { name: 'fullscreen', description: 'Expanded fullscreen dialog mode is active.' },
  { name: 'drag-over', description: 'Draggable text/file is hovering over the drop target.' },
];

/** Normalizes theme prop value, defaulting to `'auto'`. */
export function normalizeTheme(value: string | undefined): WarTextAreaTheme {
  const norm = value?.trim().toLowerCase();
  if (norm && VALID_THEMES.has(norm)) return norm as WarTextAreaTheme;
  return 'auto';
}

/** Normalizes color-scale prop value, defaulting to `'auto'`. */
export function normalizeColorScale(
  value: string | undefined,
): WarTextAreaColorScale {
  const norm = value?.trim().toLowerCase();
  if (norm && VALID_COLOR_SCALES.has(norm)) {
    return norm as WarTextAreaColorScale;
  }
  return 'auto';
}

/** Validates a CSS custom property name (`--*`). */
export function isSafeCssTokenName(name: string): boolean {
  return /^--[a-zA-Z0-9_-]{1,100}$/.test(name.trim());
}

/** Validates a CSS value for safe injection into custom properties. */
export function isSafeCssValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\0\r\n;{}<>\\]/.test(trimmed)) return false;
  if (/(?:expression\s*\(|javascript:|@import|behavior\s*:)/i.test(trimmed)) {
    return false;
  }
  return true;
}

/** Normalizes a token object or JSON string into a safe custom-property dictionary. */
export function normalizeTokenMap(
  input: Record<string, string> | string | undefined,
): Record<string, string> {
  if (!input) return {};
  let raw: unknown = input;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return {};
    try {
      raw = JSON.parse(trimmed);
    } catch {
      return {};
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val !== 'string' && typeof val !== 'number') continue;
    const tokenName = key.trim();
    const tokenVal = String(val).trim();
    if (isSafeCssTokenName(tokenName) && isSafeCssValue(tokenVal)) {
      result[tokenName] = tokenVal;
    }
  }
  return result;
}

function formatPaletteVariables(
  palette: Record<string, string>,
  prefix: string,
): string {
  const entries = Object.entries(palette).map(
    ([name, val]) => `${prefix}-${name}: ${val};`,
  );
  const surface = `var(${prefix}-surface)`;
  const onSurface = `var(${prefix}-on-surface)`;
  const primary = `var(${prefix}-primary)`;
  entries.push(
    `${prefix}-surface-subtle: color-mix(in srgb, ${onSurface} 4%, ${surface});`,
    `${prefix}-surface-elevated: ${surface};`,
    `${prefix}-surface-disabled: var(${prefix}-disabled);`,
    `${prefix}-on-surface-muted: color-mix(in srgb, ${onSurface} 72%, ${surface});`,
    `${prefix}-on-surface-disabled: var(${prefix}-on-disabled);`,
    `${prefix}-primary-hover: color-mix(in srgb, ${primary} 85%, ${onSurface});`,
  );
  return entries.join(' ');
}

/** Builds theme token CSS rules from `@warlockcode/warui-themes` without color literals. */
export function buildThemeTokenCss(): string {
  const lightInternal = formatPaletteVariables(themes.light, '--_ta-theme');
  const darkInternal = formatPaletteVariables(themes.dark, '--_ta-theme');
  const hcInternal = formatPaletteVariables(
    themes['high-contrast'],
    '--_ta-theme',
  );
  const lightExplicit = formatPaletteVariables(themes.light, '--war-color');
  const darkExplicit = formatPaletteVariables(themes.dark, '--war-color');
  const hcExplicit = formatPaletteVariables(
    themes['high-contrast'],
    '--war-color',
  );
  const scaleVars = Object.entries(scales)
    .map(([name, val]) => `--_ta-scale-${name}: ${val};`)
    .join(' ');

  return [
    `:host { color-scheme: light dark; ${scaleVars} ${lightInternal} }`,
    `@media (prefers-color-scheme: dark) { :host(:not([theme='light']):not([theme='high-contrast']):not([scoped-theme='light']):not([scoped-theme='high-contrast'])) { ${darkInternal} } }`,
    `:host([theme='light']), :host([scoped-theme='light']:not([theme='dark']):not([theme='high-contrast'])) { color-scheme: light; ${lightInternal} ${lightExplicit} }`,
    `:host([theme='dark']), :host([scoped-theme='dark']:not([theme='light']):not([theme='high-contrast'])) { color-scheme: dark; ${darkInternal} ${darkExplicit} }`,
    `:host([theme='high-contrast']), :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) { color-scheme: dark; ${hcInternal} ${hcExplicit} }`,
  ].join('\n');
}

/** Generates a complete WarTextArea theme from brand values with contrast validation. */
export function createTextAreaTheme(
  input: string | WarTextAreaBrandInput,
): WarTextAreaBrandTheme {
  const normalizedInput: WarTextAreaBrandInput =
    typeof input === 'string' ? { color: input } : input;

  let baseBrand: BrandTheme;
  try {
    baseBrand = createTheme(normalizedInput);
  } catch {
    return {
      tokens: {},
      contrast: [],
      ok: false,
      failing: ['brand'],
      css: () => '',
    };
  }

  const scheme = normalizedInput.scheme ?? 'light';
  const basePalette = themes[scheme];
  const tokens: Record<string, string> = {
    ...baseBrand.tokens,
    '--war-text-area-focus-border-color':
      baseBrand.tokens['--war-color-primary'] ?? basePalette.primary,
    '--war-text-area-focus-ring-color':
      baseBrand.tokens['--war-color-focus-ring'] ?? basePalette['focus-ring'],
    '--war-text-area-floating-label-color':
      baseBrand.tokens['--war-color-primary'] ?? basePalette.primary,
    '--war-text-area-selection-bg':
      baseBrand.tokens['--war-color-primary-container'] ??
      basePalette['primary-container'],
    '--war-text-area-selection-color':
      baseBrand.tokens['--war-color-on-primary-container'] ??
      basePalette['on-primary-container'],
  };

  if (baseBrand.tokens['--war-radius-md']) {
    tokens['--war-text-area-radius'] = baseBrand.tokens['--war-radius-md'];
  }
  if (baseBrand.tokens['--war-font-family']) {
    tokens['--war-text-area-font-family'] = baseBrand.tokens['--war-font-family'];
    tokens['--war-text-area-label-font-family'] =
      baseBrand.tokens['--war-font-family'];
  }

  const statePairs: [string, string, string, number][] = [
    ['danger on surface', basePalette.danger, basePalette.surface, 4.5],
    ['warning on surface', basePalette.warning, basePalette.surface, 4.5],
    ['success on surface', basePalette.success, basePalette.surface, 4.5],
  ];

  const extraChecks: WarTextAreaContrastCheck[] = statePairs.map(
    ([name, foreground, background, required]) => {
      const ratio =
        Math.round((contrastRatio(foreground, background) ?? 0) * 100) / 100;
      return {
        name,
        foreground,
        background,
        ratio,
        required,
        pass: ratio >= required,
      };
    },
  );

  const contrast = [...baseBrand.contrast, ...extraChecks];
  const failing = contrast.filter((c) => !c.pass).map((c) => c.name);

  return {
    tokens,
    contrast,
    ok: failing.length === 0,
    failing,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]()="'>*-]+$/.test(scope)) {
        throw new TypeError(`Invalid scope selector: ${scope}`);
      }
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Defines a custom color palette for WarTextArea scales and limit previews. */
export function defineTextAreaPalette(
  kind: PaletteKind,
  colors: readonly string[],
  colorBlindSafe = false,
): WarTextAreaColorPalette {
  return definePalette(kind, colors, colorBlindSafe);
}

/** Resolves a palette from `palette` prop and `colorScale` mode. */
export function resolveTextAreaPalette(
  palette: WarTextAreaPaletteName | WarTextAreaColorPalette | (string & {}) | undefined,
  colorScaleMode: WarTextAreaColorScale = 'auto',
): ColorPalette | undefined {
  if (palette && typeof palette === 'object' && Array.isArray(palette.colors)) {
    try {
      return definePalette(
        palette.kind,
        palette.colors,
        Boolean(palette.colorBlindSafe),
      );
    } catch {
      return undefined;
    }
  }
  if (typeof palette === 'string') {
    const trimmed = palette.trim();
    if (trimmed in palettes) {
      return palettes[trimmed as PaletteName];
    }
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as Partial<ColorPalette>;
        if (parsed.kind && Array.isArray(parsed.colors)) {
          return definePalette(
            parsed.kind,
            parsed.colors,
            Boolean(parsed.colorBlindSafe),
          );
        }
      } catch {
        return undefined;
      }
    }
    if (trimmed.includes(',')) {
      const parts = trimmed
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      try {
        return definePalette('categorical', parts, false);
      } catch {
        return undefined;
      }
    }
  }

  switch (normalizeColorScale(colorScaleMode)) {
    case 'sequential':
      return palettes.blues;
    case 'diverging':
      return palettes['orange-blue'];
    case 'categorical':
    case 'accessible':
      return palettes['okabe-ito'];
    default:
      return undefined;
  }
}

/** Computes `count` colors for the active palette / color-scale configuration. */
export function getTextAreaPaletteColors(
  palette: WarTextAreaPaletteName | WarTextAreaColorPalette | (string & {}) | undefined,
  colorScaleMode: WarTextAreaColorScale = 'auto',
  count = 5,
): string[] {
  const resolved = resolveTextAreaPalette(palette, colorScaleMode);
  if (!resolved) return [];
  return themeColorScale(resolved, count);
}

/** Returns `--war-palette-*` and `--war-text-area-limit-*` tokens for a palette. */
export function getTextAreaPaletteTokens(
  palette: WarTextAreaPaletteName | WarTextAreaColorPalette | (string & {}) | undefined,
  colorScaleMode: WarTextAreaColorScale = 'auto',
  count = 5,
): Record<string, string> {
  const resolved = resolveTextAreaPalette(palette, colorScaleMode);
  if (!resolved) return {};
  const tokens = paletteTokens(resolved, count);
  const colors = Object.values(tokens);
  if (colors.length > 0) {
    tokens['--war-text-area-limit-ok-color'] = colors[0]!;
    tokens['--war-text-area-limit-near-color'] =
      colors[Math.min(Math.floor(colors.length / 2), colors.length - 1)]!;
    tokens['--war-text-area-limit-over-color'] = colors[colors.length - 1]!;
  }
  return tokens;
}

/** Computes scaled `--war-font-size-*` tokens in `rem`. */
export function getTextAreaFontScaleTokens(
  factor: number,
): Record<string, string> {
  if (!Number.isFinite(factor) || factor === 1) return {};
  const scaled = themeFontScale(factor);
  if (scaled['--war-font-size-md']) {
    scaled['--war-text-area-font-size'] = scaled['--war-font-size-md'];
  }
  if (scaled['--war-font-size-sm']) {
    scaled['--war-text-area-label-font-size'] = scaled['--war-font-size-sm'];
  }
  return scaled;
}

function parentAcrossShadow(node: Node): Element | null {
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode();
  if (root instanceof ShadowRoot) return root.host;
  return null;
}

function resolveOwnerElement(element: Element): Element | null {
  const ownerId = element.getAttribute('data-theme-owner')?.trim();
  if (!ownerId) return null;
  const root = element.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) {
    const found = root.getElementById(ownerId);
    if (found) return found;
  }
  return element.ownerDocument?.getElementById(ownerId) ?? null;
}

/**
 * Resolves the nearest scoped theme from `data-theme-owner` or ancestor
 * `[data-theme]` / `[data-war-theme]` regions across shadow boundaries.
 */
export function resolveScopedTheme(
  element: Element,
): WarTextAreaResolvedTheme | undefined {
  const readOwnTheme = (node: Element): WarTextAreaResolvedTheme | 'auto' | undefined => {
    const attr =
      node.getAttribute('data-theme') ??
      node.getAttribute('data-war-theme') ??
      node.getAttribute('scoped-theme') ??
      node.getAttribute('theme');
    const norm = attr?.trim().toLowerCase();
    if (norm && VALID_RESOLVED_THEMES.has(norm)) {
      return norm as WarTextAreaResolvedTheme;
    }
    if (norm === 'auto') return 'auto';
    return undefined;
  };

  const owner = resolveOwnerElement(element);
  if (owner && owner !== element) {
    const ownerOwn = readOwnTheme(owner);
    if (ownerOwn && ownerOwn !== 'auto') return ownerOwn;
    if (ownerOwn === undefined) {
      const ownerAncestor = resolveScopedTheme(owner);
      if (ownerAncestor) return ownerAncestor;
    }
  }

  let cursor: Element | null = parentAcrossShadow(element);
  while (cursor) {
    const found = readOwnTheme(cursor);
    if (found === 'auto') return undefined;
    if (found) return found;
    cursor = parentAcrossShadow(cursor);
  }
  return undefined;
}

/**
 * Resolves inherited density from `data-theme-owner` or ancestor
 * `[data-density]` / `[data-war-density]` regions across shadow boundaries.
 */
export function resolveScopedDensity(
  element: Element,
): WarTextAreaDensity | undefined {
  const readOwnDensity = (node: Element): WarTextAreaDensity | undefined => {
    const attr =
      node.getAttribute('data-density') ??
      node.getAttribute('data-war-density');
    const norm = attr?.trim().toLowerCase();
    if (norm && VALID_DENSITIES.has(norm)) {
      return norm as WarTextAreaDensity;
    }
    return undefined;
  };

  const owner = resolveOwnerElement(element);
  if (owner && owner !== element) {
    const ownerOwn = readOwnDensity(owner);
    if (ownerOwn) return ownerOwn;
    const ownerAncestor = resolveScopedDensity(owner);
    if (ownerAncestor) return ownerAncestor;
  }

  let cursor: Element | null = parentAcrossShadow(element);
  while (cursor) {
    const found = readOwnDensity(cursor);
    if (found) return found;
    cursor = parentAcrossShadow(cursor);
  }
  return undefined;
}

/**
 * Applies a scoped theme and only the specified changed tokens to `region`,
 * with zero global side effects.
 */
export function applyTextAreaScopedTheme(
  region: HTMLElement,
  theme: WarTextAreaTheme | undefined,
  tokens: Record<string, string> = {},
): () => void {
  const prevTheme = region.getAttribute('data-theme');
  if (theme && theme !== 'auto') {
    region.setAttribute('data-theme', theme);
  } else if (theme === 'auto') {
    region.setAttribute('data-theme', 'auto');
  } else {
    region.removeAttribute('data-theme');
  }

  const safeTokens = normalizeTokenMap(tokens);
  const previousValues = new Map<string, string>();
  for (const [name, value] of Object.entries(safeTokens)) {
    previousValues.set(name, region.style.getPropertyValue(name));
    region.style.setProperty(name, value);
  }

  return () => {
    if (prevTheme === null) region.removeAttribute('data-theme');
    else region.setAttribute('data-theme', prevTheme);
    for (const [name, oldVal] of previousValues.entries()) {
      if (oldVal) region.style.setProperty(name, oldVal);
      else region.style.removeProperty(name);
    }
  };
}

/** Scoped theme provider utility that writes only changed tokens to a target region. */
export class WarTextAreaThemeProvider {
  private readonly region: HTMLElement;
  private cleanup: (() => void) | undefined;

  constructor(
    region: HTMLElement,
    options: {
      theme?: WarTextAreaTheme;
      density?: WarTextAreaDensity;
      tokens?: Record<string, string>;
    } = {},
  ) {
    this.region = region;
    this.update(options);
  }

  update(options: {
    theme?: WarTextAreaTheme;
    density?: WarTextAreaDensity;
    tokens?: Record<string, string>;
  }): void {
    this.dispose();
    const prevDensity = this.region.getAttribute('data-density');
    if (options.density && VALID_DENSITIES.has(options.density)) {
      this.region.setAttribute('data-density', options.density);
    }
    const disposeTheme = applyTextAreaScopedTheme(
      this.region,
      options.theme,
      options.tokens,
    );
    this.cleanup = () => {
      disposeTheme();
      if (options.density) {
        if (prevDensity === null) this.region.removeAttribute('data-density');
        else this.region.setAttribute('data-density', prevDensity);
      }
    };
  }

  dispose(): void {
    this.cleanup?.();
    this.cleanup = undefined;
  }
}

/** Factory helper for creating a `WarTextAreaThemeProvider` on a region element. */
export function createTextAreaThemeProvider(
  region: HTMLElement,
  options: {
    theme?: WarTextAreaTheme;
    density?: WarTextAreaDensity;
    tokens?: Record<string, string>;
  } = {},
): WarTextAreaThemeProvider {
  return new WarTextAreaThemeProvider(region, options);
}

/**
 * Installs custom-property rules on a `Document` or `ShadowRoot` without inline
 * style attributes. Prefers `adoptedStyleSheets` when available and no nonce is
 * specified, otherwise falls back to a nonce-bearing `<style>` element.
 */
export function applyTextAreaTokens(
  root: Document | ShadowRoot,
  tokens: Record<string, string>,
  options: WarTextAreaApplyTokensOptions = {},
): () => void {
  const safeTokens = normalizeTokenMap(tokens);
  const isDoc = root.nodeType === 9;
  const selector = options.selector ?? (isDoc ? ':root' : ':host');
  if (!/^[\w\s.#:[\]()="'>*-]+$/.test(selector)) {
    throw new TypeError(`Invalid selector: ${selector}`);
  }
  const declarations = Object.entries(safeTokens)
    .map(([name, val]) => `  ${name}: ${val};`)
    .join('\n');
  const cssText = declarations ? `${selector} {\n${declarations}\n}` : '';

  const doc = isDoc ? (root as Document) : root.ownerDocument;
  const Sheet = doc?.defaultView?.CSSStyleSheet ?? globalThis.CSSStyleSheet;

  if (!options.nonce && typeof Sheet === 'function' && 'adoptedStyleSheets' in root) {
    try {
      const sheet = new Sheet();
      sheet.replaceSync(cssText);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return () => {
        if ('adoptedStyleSheets' in root) {
          root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
            (s) => s !== sheet,
          );
        }
      };
    } catch {
      // Fall through to nonce-bearing <style> element.
    }
  }

  if (!doc) return () => {};
  const style = doc.createElement('style');
  style.setAttribute('data-war-text-area-tokens', '');
  if (options.nonce) {
    style.nonce = options.nonce;
    style.setAttribute('nonce', options.nonce);
  }
  style.textContent = cssText;
  const mountTarget = isDoc ? (root as Document).head : (root as ShadowRoot);
  mountTarget.append(style);
  return () => {
    style.remove();
  };
}

/** Exports all documented WarTextArea tokens, base theme tokens, and contrast metadata. */
export function exportTextAreaTokens(
  options: WarTextAreaExportTokensOptions = {},
): string {
  const theme: WarTextAreaResolvedTheme =
    options.theme && VALID_RESOLVED_THEMES.has(options.theme)
      ? options.theme
      : 'light';
  const selector = options.selector ?? ':where(war-text-area)';
  if (!/^[\w\s.#:[\]()="'>*-]+$/.test(selector)) {
    throw new TypeError(`Invalid selector: ${selector}`);
  }

  const lines: string[] = [];
  for (const [name, val] of Object.entries(themes[theme])) {
    lines.push(`  --war-color-${name}: ${val};`);
  }
  for (const token of textAreaTokens) {
    lines.push(`  ${token.name}: ${token.default};`);
  }
  const safeOverrides = normalizeTokenMap(options.overrides);
  for (const [name, val] of Object.entries(safeOverrides)) {
    lines.push(`  ${name}: ${val};`);
  }

  const body = `${selector} {\n${lines.join('\n')}\n}\n`;
  if (options.contrast === false) return body;

  const report = contrastReport(theme).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  return `/* WarTextArea tokens (${theme} theme)\n${report.join('\n')}\n */\n${body}`;
}
