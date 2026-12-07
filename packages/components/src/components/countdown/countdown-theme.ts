/** Theming helpers for WarCountdown: tokens, themes, density, parts, palettes and export. */

export const COUNTDOWN_TOKENS = [
  '--war-countdown-foreground',
  '--war-countdown-font-size',
  '--war-countdown-gap',
  '--war-countdown-font-family',
  '--war-countdown-warning',
  '--war-countdown-danger',
] as const;

export const COUNTDOWN_PARTS = [
  'base',
  'value',
  'announcement',
  'unit',
  'unit-label',
  'separator',
  'progress',
  'progress-fill',
  'percent',
  'hint',
  'finished',
  'text-alt',
  'urgency-mark',
  'print-text',
  'action',
] as const;

export const COUNTDOWN_SLOTS = ['action', 'finished', 'label'] as const;

export type CountdownThemeMode = 'light' | 'dark' | 'auto' | 'high-contrast';

/** Resolves a theme mode to a concrete theme; `auto` follows the system. */
export function resolveTheme(
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
  mode: CountdownThemeMode | string | undefined,
  systemDark: boolean,
): 'light' | 'dark' | 'high-contrast' {
  if (mode === 'dark' || mode === 'light' || mode === 'high-contrast')
    return mode;
  return systemDark ? 'dark' : 'light';
}

/** Whether the system currently prefers dark colours (false where unsupported). */
export function systemPrefersDark(win: Window = window): boolean {
  return win.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export type RGB = readonly [number, number, number];

/** WCAG relative luminance of an sRGB triple (0-255 channels). */
export function luminance([r, g, b]: RGB): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two sRGB triples. */
export function contrastRatio(a: RGB, b: RGB): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** Minimum ratio for normal text: 4.5 (AA) or 7 (AAA, used by high contrast). */
export function meetsContrast(
  a: RGB,
  b: RGB,
  level: 'AA' | 'AAA' = 'AA',
): boolean {
  return contrastRatio(a, b) >= (level === 'AAA' ? 7 : 4.5);
}

export type CountdownDensity = 'compact' | 'comfortable' | 'spacious';
export type CountdownSize = 'sm' | 'md' | 'lg';

/** Independent density (spacing) and size (type) scales; targets never drop below 24px. */
export function scaleFor(
  density: CountdownDensity = 'comfortable',
  size: CountdownSize = 'md',
): { gap: string; fontSize: string; minTarget: number } {
  const gap = { compact: 0.25, comfortable: 0.5, spacious: 1 }[density] ?? 0.5;
  const font = { sm: 1, md: 1.5, lg: 2.5 }[size] ?? 1.5;
  return { gap: `${gap}rem`, fontSize: `${font}rem`, minTarget: 24 };
}

/** Reads the styling state attributes of a countdown. */
export function stateAttributes(el: Element): Record<string, string> {
  const base = el.shadowRoot?.querySelector('[part="base"]');
  const out: Record<string, string> = {};
  for (const name of ['data-state', 'data-urgency', 'data-layout']) {
    const value = base?.getAttribute(name);
    if (value != null) out[name] = value;
  }
  return out;
}

export interface BrandTheme {
  tokens: Record<string, string>;
  /** Approximate contrast between text and surface, from OKLCH lightness. */
  contrast: number;
  accessible: boolean;
}

const oklch = (l: number, c: number, h: number): string =>
  `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${Math.round(h)})`;

/** Builds a theme from a hue and a chroma. Lightness is derived to keep text readable. */
export function brandTheme(hue: number, chroma = 0.15): BrandTheme {
  const light = 0.97;
  const dark = 0.25;
  // In OKLab, relative luminance is close to lightness cubed.
  const contrast = (light ** 3 + 0.05) / (dark ** 3 + 0.05);
  return {
    tokens: {
      '--war-countdown-foreground': oklch(dark, chroma * 0.4, hue),
      '--war-countdown-warning': oklch(0.7, chroma, hue + 60),
      '--war-countdown-danger': oklch(0.5, chroma + 0.05, hue + 150),
    },
    contrast,
    accessible: contrast >= 4.5,
  };
}

export type PaletteName = 'sequential' | 'categorical' | 'colour-blind-safe';

// Hue angles chosen to stay apart for the common kinds of colour blindness.
const SAFE_HUES = [250, 70, 160, 30, 300, 100, 200, 0];

/** A palette of `count` colours: runtime-generated, never literal. */
export function palette(name: PaletteName, count: number): string[] {
  const n = Math.max(1, Math.min(count, 12));
  return Array.from({ length: n }, (_, i) => {
    if (name === 'sequential') return oklch(0.9 - (0.55 * i) / n, 0.12, 250);
    if (name === 'colour-blind-safe')
      return oklch(i % 2 ? 0.55 : 0.75, 0.13, SAFE_HUES[i % SAFE_HUES.length]!);
    return oklch(0.65, 0.14, (360 / n) * i);
  });
}

/** Typography tokens; tabular figures keep digits from jittering. */
export function typographyTokens(tabular = true): Record<string, string> {
  return {
    '--war-countdown-font-family': 'inherit',
    'font-variant-numeric': tabular ? 'tabular-nums' : 'normal',
  };
}

/** Nearest ancestor theme (crosses shadow roots); falls back to `auto`. */
export function nearestTheme(el: Element): string {
  let node: Node | null = el;
  while (node) {
    if (node instanceof Element) {
      const theme = node.getAttribute('data-war-theme');
      if (theme) return theme;
    }
    node = node.parentNode ?? (node as ShadowRoot).host ?? null;
  }
  return 'auto';
}

/** Serialises tokens as a CSS rule: no inline styles are needed to apply it. */
export function exportTokens(
  tokens: Record<string, string>,
  selector = ':root',
): string {
  const body = Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

/** Applies exported CSS through a constructable stylesheet (CSP friendly). */
export function adoptTokens(root: Document | ShadowRoot, css: string): boolean {
  if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in root))
    return false;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  return true;
}
