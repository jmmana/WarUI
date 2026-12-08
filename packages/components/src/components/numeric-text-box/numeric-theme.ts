/** Names of the design tokens a WarNumericTextBox reads, with their meaning. */
export const numericTokenNames = [
  'background',
  'border',
  'radius',
  'padding',
  'font-size',
  'color',
  'accent',
  'focus-ring',
  'focus-background',
  'hover-border',
  'caret-color',
  'scale-color',
  'scale-mix',
  'font-scale',
] as const;

const prefix = '--war-numeric-text-box-';

/** Tokens derived from one brand colour (any CSS colour value, ideally a variable). */
export function createNumericTheme(brand: string): Record<string, string> {
  return {
    accent: brand,
    'focus-ring': brand,
    'caret-color': brand,
    'hover-border': `color-mix(in srgb, ${brand} 60%, var(--war-color-border, GrayText))`,
    border: `color-mix(in srgb, ${brand} 25%, var(--war-color-border, GrayText))`,
  };
}

/** CSS text declaring tokens, for a stylesheet or a nonce-protected style element. */
export function exportNumericTokens(
  tokens: Readonly<Record<string, string>> = {},
  selector = ':root',
): string {
  const lines = numericTokenNames.map(
    (name) => `  ${prefix}${name}: ${tokens[name] ?? 'initial'};`,
  );
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

/** Sets tokens on an element through the CSS object model (allowed by strict CSP). */
export function applyNumericTokens(
  element: HTMLElement,
  tokens: Readonly<Record<string, string>>,
  previous: Set<string>,
): void {
  for (const name of previous)
    if (!(name in tokens)) element.style.removeProperty(`${prefix}${name}`);
  previous.clear();
  for (const [name, value] of Object.entries(tokens)) {
    element.style.setProperty(`${prefix}${name}`, value);
    previous.add(name);
  }
}

/** Position of a value in its range from 0 to 1, or the distance from the middle for diverging scales. */
export function scaleRatio(
  value: number | null,
  min: number | undefined,
  max: number | undefined,
  diverging: boolean,
): number {
  if (
    value === null ||
    typeof min !== 'number' ||
    typeof max !== 'number' ||
    max <= min
  )
    return 0;
  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return diverging ? Math.abs(ratio - 0.5) * 2 : ratio;
}
