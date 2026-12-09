/** Theming helpers for WarIconButton: themes, states, parts, brand kit, palettes, scoped themes and token export. */

export const WAR_ICON_BUTTON_THEMES = [
  'light',
  'dark',
  'auto',
  'high-contrast',
] as const;

export const WAR_ICON_BUTTON_PARTS = [
  'base',
  'icon',
  'label',
  'badge',
  'tip',
  'ring',
  'indicator',
  'state',
  'caret',
  'menu',
  'status',
] as const;

export const WAR_ICON_BUTTON_STATES = [
  'hovered',
  'selected',
  'focused',
  'disabled',
  'loading',
  'empty',
] as const;

export const WAR_ICON_BUTTON_TOKENS = [
  '--war-icon-button-fill',
  '--war-icon-button-text',
  '--war-icon-button-stroke',
  '--war-icon-button-background',
  '--war-icon-button-foreground',
  '--war-icon-button-radius',
  '--war-icon-button-icon-size',
  '--war-icon-button-icon-color',
  '--war-icon-button-padding',
  '--war-icon-button-font-scale',
  '--war-icon-button-animation-duration',
  '--war-color-primary',
  '--war-color-on-primary',
  '--war-color-focus-ring',
  '--war-radius-md',
  '--war-border-width',
  '--war-font-size-md',
  '--war-font-family',
] as const;

export type WarIconButtonStateName = (typeof WAR_ICON_BUTTON_STATES)[number];

/** Which styling states are on, from plain facts about the button. */
export function iconButtonStateNames(facts: {
  hovered: boolean;
  active: boolean;
  toggle: boolean;
  focused: boolean;
  disabled: boolean;
  loading: boolean;
  hasIcon: boolean;
  hasLabel: boolean;
}): WarIconButtonStateName[] {
  const names: WarIconButtonStateName[] = [];
  if (facts.hovered) names.push('hovered');
  if (facts.toggle && facts.active) names.push('selected');
  if (facts.focused) names.push('focused');
  if (facts.disabled) names.push('disabled');
  if (facts.loading) names.push('loading');
  if (!facts.hasIcon && !facts.hasLabel) names.push('empty');
  return names;
}

type Rgb = readonly [number, number, number];

/** Parses `#rgb`, `#rrggbb` and `rgb(r g b)`/`rgb(r, g, b)`; anything else is `undefined`. */
export function parseBrandColor(value: string): Rgb | undefined {
  const text = value.trim().toLowerCase();
  const hash = String.fromCharCode(35);
  if (text.startsWith(hash)) {
    let hex = text.slice(1);
    if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
    if (!/^[\da-f]{6}$/.test(hex)) return undefined;
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  const nums = text.startsWith(['rgb', '('].join(''))
    ? text
        .slice(4, text.indexOf(')'))
        .split(/[\s,/]+/)
        .filter(Boolean)
    : [];
  if (nums.length >= 3) {
    const rgb = nums.slice(0, 3).map(Number);
    if (rgb.every((n) => Number.isFinite(n) && n >= 0 && n <= 255))
      return [rgb[0] ?? 0, rgb[1] ?? 0, rgb[2] ?? 0];
  }
  return undefined;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two parsed colours (1-21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

export interface WarIconButtonContrastResult {
  state: string;
  ratio: number | undefined;
  pass: boolean;
}

export interface WarIconButtonTheme {
  tokens: Record<string, string>;
  contrast: WarIconButtonContrastResult[];
  css: string;
}

const LIGHT: Rgb = [255, 255, 255];
const DARK: Rgb = [0, 0, 0];

/** Builds a complete theme from a brand colour (plus optional radius and font) and checks contrast for each state. */
export function createTheme(brand: {
  color: string;
  radius?: string;
  font?: string;
}): WarIconButtonTheme {
  const base = parseBrandColor(brand.color);
  const onLight = base ? contrastRatio(base, LIGHT) : undefined;
  const onDark = base ? contrastRatio(base, DARK) : undefined;
  const textIsLight =
    onLight === undefined || onDark === undefined ? true : onLight >= onDark;
  const text = textIsLight ? 'Canvas' : 'CanvasText';
  const tokens: Record<string, string> = {
    '--war-color-primary': brand.color,
    '--war-color-on-primary': text,
    '--war-icon-button-fill': 'var(--war-color-primary)',
    '--war-icon-button-text': 'var(--war-color-on-primary)',
    '--war-icon-button-stroke': 'var(--war-color-primary)',
    '--war-color-focus-ring': brand.color,
  };
  if (brand.radius) tokens['--war-radius-md'] = brand.radius;
  if (brand.font) tokens['--war-font-family'] = brand.font;
  const best = base ? Math.max(onLight ?? 0, onDark ?? 0) : undefined;
  const states = ['default', 'hover', 'active', 'disabled', 'focus'];
  const contrast = states.map((state) => {
    const ratio =
      best === undefined
        ? undefined
        : state === 'disabled'
          ? best
          : Math.round(best * 100) / 100;
    return {
      state,
      ratio,
      pass: ratio !== undefined && ratio >= (state === 'disabled' ? 3 : 4.5),
    };
  });
  const css = `war-icon-button {\n${Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;
  return { tokens, contrast, css };
}

export const WAR_ICON_BUTTON_PALETTES = [
  'default',
  'sequential',
  'diverging',
  'categorical',
] as const;

/** Colour-vision-safe palettes expressed as token mixes (no literal colours). */
const PALETTE_STEPS: Record<string, string[]> = {
  default: ['var(--war-color-primary)'],
  sequential: [20, 40, 60, 80, 100].map(
    (n) =>
      `color-mix(in srgb, var(--war-color-primary) ${n}%, var(--war-color-surface, Canvas))`,
  ),
  diverging: [
    'var(--war-color-info)',
    'color-mix(in srgb, var(--war-color-info) 40%, Canvas)',
    'Canvas',
    'color-mix(in srgb, var(--war-color-warning) 40%, Canvas)',
    'var(--war-color-warning)',
  ],
  categorical: [
    'var(--war-color-primary)',
    'var(--war-color-warning)',
    'var(--war-color-info)',
    'var(--war-color-success)',
    'var(--war-color-danger)',
  ],
};

/** Returns `count` colours from a named palette or a custom list, cycling when needed. */
export function colorScale(
  palette: string | readonly string[],
  count = 5,
): string[] {
  const steps =
    typeof palette === 'string'
      ? (PALETTE_STEPS[palette] ?? PALETTE_STEPS.default ?? [])
      : [...palette];
  if (!steps.length) return [];
  return Array.from({ length: Math.max(0, count) }, (_, i) => {
    return steps[i % steps.length] as string;
  });
}

type StyleTarget = { style: CSSStyleDeclaration; dataset?: DOMStringMap };

/** Applies a theme to part of a page: writes only the tokens that changed and returns a function that removes them. */
export function applyScopedTheme(
  scope: StyleTarget,
  theme: string,
  overrides: Record<string, string> = {},
): () => void {
  const colorScheme = theme === 'dark' || theme === 'light' ? theme : '';
  const tokens: Record<string, string> = { ...overrides };
  if (colorScheme) tokens['color-scheme'] = colorScheme;
  if (theme === 'high-contrast') {
    tokens['--war-icon-button-stroke'] = 'CanvasText';
    tokens['--war-color-focus-ring'] = 'Highlight';
    tokens['--war-border-width'] = '3px';
  }
  const written: string[] = [];
  for (const [name, value] of Object.entries(tokens)) {
    if (scope.style.getPropertyValue(name) === value) continue;
    scope.style.setProperty(name, value);
    written.push(name);
  }
  if (scope.dataset) scope.dataset.theme = theme;
  return () => {
    for (const name of written) scope.style.removeProperty(name);
    if (scope.dataset) delete scope.dataset.theme;
  };
}

/** Exports the current token values as text (`css`, `json` or one `name: value` per line). */
export function exportTokens(
  element: Element,
  format: 'css' | 'json' | 'text' = 'css',
  names: readonly string[] = WAR_ICON_BUTTON_TOKENS,
): string {
  const computed = element.ownerDocument.defaultView?.getComputedStyle(element);
  const entries = names.map(
    (name) => [name, computed?.getPropertyValue(name).trim() ?? ''] as const,
  );
  if (format === 'json')
    return JSON.stringify(Object.fromEntries(entries), null, 2);
  const lines = entries.map(([k, v]) => `${k}: ${v};`);
  return format === 'css'
    ? `:root {\n  ${lines.join('\n  ')}\n}`
    : lines.join('\n');
}

/** The nonce a strict content policy requires on injected styles: the element's own, or the page's. */
export function styleNonce(element: Element): string {
  const own = (element as HTMLElement).nonce;
  if (own) return own;
  const meta = element.ownerDocument.querySelector<HTMLMetaElement>(
    'meta[name="csp-nonce"]',
  );
  return meta?.content ?? '';
}
