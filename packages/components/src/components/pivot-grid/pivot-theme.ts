/**
 * WarPivotGrid theming and styling (A13): design tokens, built-in themes,
 * density, scoped overrides, styling hooks, part contract, cascade layer,
 * headless mode, CSP audit and DTCG export. All helpers are pure.
 */

export type WarPivotGridThemeName = 'light' | 'dark' | 'high-contrast' | 'auto';
export type WarPivotGridDensity = 'compact' | 'standard' | 'comfortable';
export type WarPivotGridMotion = 'auto' | 'on' | 'off';

export interface WarPivotGridToken {
  name: string;
  group:
    | 'color'
    | 'space'
    | 'font'
    | 'border'
    | 'radius'
    | 'shadow'
    | 'motion'
    | 'state';
  fallback: string;
  description: string;
}

const t = (
  name: string,
  group: WarPivotGridToken['group'],
  fallback: string,
  description: string,
): WarPivotGridToken => ({
  name: `--war-pivot-${name}`,
  group,
  fallback,
  description,
});

/** Every public design token with its declared default. */
export const pivotTokens: readonly WarPivotGridToken[] = [
  t('surface', 'color', 'Canvas', 'Grid background'),
  t('text', 'color', 'CanvasText', 'Cell and header text'),
  t('muted', 'color', 'GrayText', 'Secondary text'),
  t('border', 'color', 'ButtonBorder', 'Cell and frame borders'),
  t('accent', 'color', 'Highlight', 'Accent and focus colour'),
  t('header-surface', 'color', 'Canvas', 'Header background'),
  t('total-surface', 'color', 'Canvas', 'Subtotal background'),
  t('grand-surface', 'color', 'Canvas', 'Grand total background'),
  t('zebra-surface', 'color', 'Canvas', 'Alternate detail row background'),
  t('space-x', 'space', '0.5rem', 'Cell inline padding'),
  t('space-y', 'space', '0.25rem', 'Cell block padding'),
  t('indent', 'space', '1rem', 'Hierarchy indent per level'),
  t('font-family', 'font', 'inherit', 'Font family'),
  t('font-size', 'font', '0.9rem', 'Font size'),
  t('font-weight-header', 'font', '600', 'Header weight'),
  t('font-weight-total', 'font', '700', 'Total weight'),
  t('border-width', 'border', '1px', 'Border width'),
  t('radius', 'radius', '0', 'Frame corner radius'),
  t('shadow', 'shadow', 'none', 'Frame shadow'),
  t('focus-ring', 'state', 'Highlight', 'Focus indicator colour'),
  t('hover-surface', 'state', 'Canvas', 'Hovered row background'),
  t('selection-surface', 'state', 'Highlight', 'Selected cell background'),
  t('drag-surface', 'state', 'Highlight', 'Drag target background'),
  t('motion-duration', 'motion', '150ms', 'Transition duration'),
  t('motion-easing', 'motion', 'ease', 'Transition easing'),
];

export const pivotTokenNames: readonly string[] = pivotTokens.map(
  (x) => x.name,
);

export const pivotThemeNames: readonly WarPivotGridThemeName[] = [
  'light',
  'dark',
  'high-contrast',
  'auto',
];

/** Built-in themes only set the colour scheme and border weight; colours are system colours. */
export const builtInThemes: Record<
  'light' | 'dark' | 'high-contrast',
  Record<string, string>
> = {
  light: { 'color-scheme': 'light' },
  dark: { 'color-scheme': 'dark' },
  'high-contrast': {
    'color-scheme': 'light',
    '--war-pivot-border-width': '2px',
  },
};

const customThemes = new Map<string, Record<string, string>>();

/** Registers a custom theme: token overrides plus an optional base theme. */
export function defineTheme(
  name: string,
  tokens: Record<string, string>,
  base: 'light' | 'dark' | 'high-contrast' = 'light',
): { name: string; tokens: Record<string, string>; unknown: string[] } {
  const unknown = Object.keys(tokens).filter(
    (k) => k !== 'color-scheme' && !pivotTokenNames.includes(k),
  );
  const merged = { ...builtInThemes[base], ...tokens };
  customThemes.set(name, merged);
  return { name, tokens: merged, unknown };
}

export function resolveThemeTokens(
  name: string,
): Record<string, string> | undefined {
  if (name in builtInThemes) return builtInThemes[name as 'light'];
  return customThemes.get(name);
}

export function themeNames(): string[] {
  return [...Object.keys(builtInThemes), 'auto', ...customThemes.keys()];
}

/** The concrete theme for a requested one; auto follows the system preference. */
export function effectiveTheme(
  requested: string | undefined,
  prefersDark: boolean,
  prefersContrast = false,
): string {
  if (!requested || requested === 'auto')
    return prefersContrast ? 'high-contrast' : prefersDark ? 'dark' : 'light';
  return requested;
}

export interface WarPivotGridDensitySpec {
  spaceX: string;
  spaceY: string;
  minRowHeight: number;
}

export const densitySpecs: Record<
  WarPivotGridDensity,
  WarPivotGridDensitySpec
> = {
  compact: { spaceX: '0.375rem', spaceY: '0.125rem', minRowHeight: 22 },
  standard: { spaceX: '0.5rem', spaceY: '0.25rem', minRowHeight: 28 },
  comfortable: { spaceX: '0.75rem', spaceY: '0.5rem', minRowHeight: 40 },
};

export interface WarPivotGridStylingOptions {
  zebra?: boolean;
  /** Extra classes by cell kind: total, grand-total, header, row-header, column-header, corner. */
  classes?: Partial<Record<string, string>>;
  /** Class by hierarchy depth (index) for row headers. */
  levelClasses?: readonly string[];
  /** Class by measure caption or id for value cells. */
  measureClasses?: Record<string, string>;
  /** Headless mode: structural markup only, no visual styles. */
  unstyled?: boolean;
  motion?: WarPivotGridMotion;
}

/** Documented part names: the stable styling contract. */
export const pivotParts: readonly string[] = [
  'cell',
  'row-header',
  'column-header',
  'corner',
  'total-cell',
  'grand-total-cell',
  'total-header',
  'grand-total-header',
  'zebra',
  'toolbar',
  'workspace',
];

export const pivotLayerName = 'war-pivot';

/** Wraps a stylesheet in the isolation cascade layer. */
export function wrapInLayer(cssText: string, layer = pivotLayerName): string {
  return `@layer ${layer} {\n${cssText}\n}`;
}

export function effectiveMotion(
  option: WarPivotGridMotion | undefined,
  prefersReduced: boolean,
): 'on' | 'off' {
  if (option === 'on') return 'on';
  if (option === 'off') return 'off';
  return prefersReduced ? 'off' : 'on';
}

/** Part tokens a cell should carry for its kind. */
export function partsFor(
  tag: string,
  kind: string | undefined,
  role: string | null,
): string[] {
  const out: string[] = [];
  if (tag === 'TD') {
    out.push('cell');
    if (kind === 'grand') out.push('grand-total-cell');
    else if (kind === 'subtotal') out.push('total-cell');
  } else if (role === 'rowheader') {
    out.push('row-header');
    if (kind === 'grand') out.push('grand-total-header');
    else if (kind === 'subtotal') out.push('total-header');
  } else if (role === 'columnheader') out.push('column-header');
  return out;
}

export interface WarPivotGridStyleAudit {
  inlineStyleAttributes: number;
  styleElements: number;
  adoptedSheets: number;
  cspSafe: boolean;
}

/** CSP audit: a compliant grid has no inline style attributes and no <style> elements. */
export function auditStyles(
  root: ParentNode,
  adopted = 0,
): WarPivotGridStyleAudit {
  const inline = root.querySelectorAll('[style]').length;
  const els = root.querySelectorAll('style').length;
  return {
    inlineStyleAttributes: inline,
    styleElements: els,
    adoptedSheets: adopted,
    cspSafe: inline === 0 && els === 0,
  };
}

export interface WarPivotGridDtcgToken {
  $value: string;
  $type: string;
  $description: string;
}

const dtcgType: Record<WarPivotGridToken['group'], string> = {
  color: 'color',
  space: 'dimension',
  font: 'fontFamily',
  border: 'dimension',
  radius: 'dimension',
  shadow: 'shadow',
  motion: 'duration',
  state: 'color',
};

/** Design Tokens Community Group JSON, grouped, ready for Figma token plugins. */
export function exportDtcg(
  values: Record<string, string> = {},
): Record<string, Record<string, WarPivotGridDtcgToken>> {
  const out: Record<string, Record<string, WarPivotGridDtcgToken>> = {};
  for (const tk of pivotTokens) {
    const group = (out[tk.group] ??= {});
    const key = tk.name.replace('--war-pivot-', '');
    let type = dtcgType[tk.group];
    if (key.startsWith('font-size') || key.startsWith('font-weight'))
      type = key.startsWith('font-size') ? 'dimension' : 'fontWeight';
    if (key === 'motion-easing') type = 'cubicBezier';
    group[key] = {
      $value: values[tk.name] || tk.fallback,
      $type: type,
      $description: tk.description,
    };
  }
  return out;
}

/** Contrast ratio warning for an accent override (3:1 non-text rule) given two luminances. */
export function nonTextContrastOk(ratio: number): boolean {
  return ratio >= 3;
}
