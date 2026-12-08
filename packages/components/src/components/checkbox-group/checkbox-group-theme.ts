/** Public design tokens of war-checkbox-group with their effective defaults. */
export const CHECKBOX_GROUP_TOKENS: Readonly<Record<string, string>> =
  Object.freeze({
    '--war-cbg-accent': 'var(--war-color-primary, currentColor)',
    '--war-cbg-surface': 'transparent',
    '--war-cbg-color': 'inherit',
    '--war-cbg-gap': '0.5rem',
    '--war-cbg-padding': '0',
    '--war-cbg-radius': 'var(--war-radius-medium, 0.5rem)',
    '--war-cbg-border-width': '1px',
    '--war-cbg-shadow': 'none',
    '--war-cbg-font-family': 'inherit',
    '--war-cbg-font-size': 'inherit',
    '--war-cbg-label-weight': '400',
    '--war-cbg-legend-weight': '600',
    '--war-cbg-line-height': '1.4',
    '--war-cbg-numeric': 'tabular-nums',
  });

/** Stable shadow part names of war-checkbox-group. */
export const CHECKBOX_GROUP_PARTS: readonly string[] = Object.freeze([
  'fieldset',
  'legend',
  'caption',
  'group',
  'select-all',
  'search-label',
  'options',
  'option',
  'heading',
  'content',
  'label',
  'description',
  'visual',
  'count',
  'tooltip',
  'empty',
  'loading',
  'error',
  'validation-error',
  'validation-warning',
  'validation-success',
  'actions',
  'more',
  'summary',
  'change-summary',
]);

/** Brand values accepted by the checkbox group theme kit. */
export interface CheckboxGroupBrand {
  accent: string;
  surface: string;
  color: string;
  radius?: string;
  fontFamily?: string;
}

export interface CheckboxGroupBrandTheme {
  tokens: Readonly<Record<string, string>>;
  css: string;
  /** WCAG ratios; `undefined` when a color is not a six digit hex value. */
  contrast: { text: number | undefined; accent: number | undefined };
  warnings: readonly string[];
}

function luminance(color: string): number | undefined {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color.trim());
  if (!match) return undefined;
  const [r, g, b] = match.slice(1).map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(first: string, second: string): number | undefined {
  const a = luminance(first);
  const b = luminance(second);
  if (a === undefined || b === undefined) return undefined;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Serializes tokens as a CSS rule that can be pasted into a stylesheet. */
export function exportCheckboxGroupTokens(
  tokens: Readonly<Record<string, string>> = CHECKBOX_GROUP_TOKENS,
  selector = 'war-checkbox-group',
): string {
  const body = Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value.replace(/[;{}<]/g, '')};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

/** Builds a theme from a few brand values and reports contrast problems. */
export function createCheckboxGroupTheme(
  brand: CheckboxGroupBrand,
): CheckboxGroupBrandTheme {
  const tokens: Record<string, string> = {
    '--war-cbg-accent': brand.accent,
    '--war-cbg-surface': brand.surface,
    '--war-cbg-color': brand.color,
  };
  if (brand.radius) tokens['--war-cbg-radius'] = brand.radius;
  if (brand.fontFamily) tokens['--war-cbg-font-family'] = brand.fontFamily;
  const contrast = {
    text: ratio(brand.color, brand.surface),
    accent: ratio(brand.accent, brand.surface),
  };
  const warnings: string[] = [];
  if (contrast.text !== undefined && contrast.text < 4.5)
    warnings.push('Text contrast is below 4.5:1.');
  if (contrast.accent !== undefined && contrast.accent < 3)
    warnings.push('Accent contrast is below 3:1.');
  return {
    tokens,
    css: exportCheckboxGroupTokens(tokens),
    contrast,
    warnings,
  };
}
