/** Brand theming, token export and scoped theme helpers for WarEmptyState. */

export interface WarEmptyStateBrand {
  /** Main brand colour as #rgb or #rrggbb. */
  color: string;
  /** Corner radius, any CSS length. Defaults to 0.5rem. */
  radius?: string;
  /** Font family list. Omit to inherit. */
  font?: string;
}

export interface WarEmptyStateContrast {
  pair: string;
  foreground: string;
  background: string;
  ratio: number;
  /** WCAG AA minimum for normal text (4.5) or graphics (3). */
  required: number;
  passes: boolean;
}

export interface WarEmptyStateTheme {
  tokens: Record<string, string>;
  contrast: readonly WarEmptyStateContrast[];
  /** Names of the pairs that fail their minimum ratio. */
  failing: readonly string[];
  /** Plain stylesheet text a team can paste into its styles. */
  css: string;
}

const prefix = '--war-empty-state-';

export const warEmptyStateTokenDefaults: Readonly<Record<string, string>> = {
  [`${prefix}background`]: 'var(--war-color-surface)',
  [`${prefix}color`]: 'var(--war-color-on-surface)',
  [`${prefix}border`]: 'var(--war-color-border)',
  [`${prefix}padding`]: 'var(--war-space-md)',
  [`${prefix}gap`]: 'var(--war-space-sm)',
  [`${prefix}radius`]: '0',
  [`${prefix}elevation`]: 'var(--war-elevation-none)',
  [`${prefix}illustration-color`]: 'currentColor',
  [`${prefix}font-size`]: 'var(--war-font-size-md)',
  [`${prefix}font-weight`]: 'inherit',
  [`${prefix}font-family`]: 'inherit',
  [`${prefix}line-height`]: 'inherit',
  [`${prefix}max-width`]: '65ch',
  [`${prefix}sticky-offset`]: '0px',
};

type Rgb = readonly [number, number, number];

/** Parses #rgb or #rrggbb. Returns undefined for anything else. */
export function parseHexColor(value: unknown): Rgb | undefined {
  if (typeof value !== 'string') return undefined;
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return undefined;
  let hex = match[1] as string;
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two #hex colours, or 0 when either is invalid. */
export function contrastRatio(a: string, b: string): number {
  const x = parseHexColor(a);
  const y = parseHexColor(b);
  if (!x || !y) return 0;
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p) as [number, number];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

function mix(a: Rgb, b: Rgb, amount: number): Rgb {
  return [0, 1, 2].map((i) => (a[i] as number) * (1 - amount) + (b[i] as number) * amount) as unknown as Rgb;
}

const white: Rgb = [255, 255, 255];
const black: Rgb = [0, 0, 0];

/** Darkens or lightens `from` toward `toward` until it reaches `ratio` on `bg`. */
function reach(from: Rgb, toward: Rgb, bg: Rgb, ratio: number): Rgb {
  let result = from;
  for (let step = 0; step <= 20; step++) {
    result = mix(from, toward, step / 20);
    if (contrastRatio(toHex(result), toHex(bg)) >= ratio) break;
  }
  return result;
}

function check(
  pair: string,
  foreground: Rgb,
  background: Rgb,
  required: number,
): WarEmptyStateContrast {
  const ratio = contrastRatio(toHex(foreground), toHex(background));
  return {
    pair,
    foreground: toHex(foreground),
    background: toHex(background),
    ratio,
    required,
    passes: ratio >= required,
  };
}

const safeValue = (value: string | undefined): string | undefined =>
  value !== undefined && /^[\w\s.,%()'"#-]+$/.test(value) ? value.trim() : undefined;

/**
 * Builds a complete theme from a few brand values. Invalid colours fall back
 * to a neutral blue and are reported through `failing` as "brand". Output is
 * plain `--war-empty-state-*` tokens.
 */
export function createTheme(brand: WarEmptyStateBrand): WarEmptyStateTheme {
  const parsed = parseHexColor(brand?.color);
  const main = parsed ?? ([37, 99, 235] as Rgb);
  const background = mix(main, white, 0.92);
  const text = reach(mix(main, black, 0.6), black, background, 7);
  const border = mix(main, white, 0.6);
  // Illustration and border are graphics: 3:1 on the background.
  const art = reach(main, black, background, 3);
  const contrast = [
    check('text on background', text, background, 4.5),
    check('illustration on background', art, background, 3),
    check('brand on background', main, background, 3),
    check('border on background', border, background, 3),
  ];
  const tokens: Record<string, string> = {
    [`${prefix}background`]: toHex(background),
    [`${prefix}color`]: toHex(text),
    [`${prefix}border`]: toHex(border),
    [`${prefix}illustration-color`]: toHex(art),
    [`${prefix}radius`]: safeValue(brand?.radius) ?? '0.5rem',
  };
  const font = safeValue(brand?.font);
  if (font) tokens[`${prefix}font-family`] = font;
  const failing = contrast.filter((c) => !c.passes).map((c) => c.pair);
  if (!parsed) failing.unshift('brand');
  return { tokens, contrast, failing, css: tokensToCss(tokens) };
}

export function tokensToCss(tokens: Readonly<Record<string, string>>, selector = 'war-empty-state'): string {
  const body = Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

export interface WarEmptyStateTokenExport {
  tokens: Record<string, string>;
  /** Contrast data for the exported theme, when one was supplied. */
  contrast: readonly WarEmptyStateContrast[];
  text: string;
}

/** Exports every token (defaults, overridden by `theme`) as plain text. */
export function exportTokens(theme?: Pick<WarEmptyStateTheme, 'tokens' | 'contrast'>): WarEmptyStateTokenExport {
  const tokens = { ...warEmptyStateTokenDefaults, ...(theme?.tokens ?? {}) };
  const contrast = theme?.contrast ?? [];
  const lines = Object.entries(tokens).map(([name, value]) => `${name}: ${value}`);
  for (const c of contrast)
    lines.push(`/* ${c.pair}: ${c.ratio}:1 (min ${c.required}) ${c.passes ? 'pass' : 'FAIL'} */`);
  return { tokens, contrast, text: lines.join('\n') };
}

/**
 * Applies tokens without inline styles: a constructed style sheet when the
 * root supports it, otherwise a <style> carrying the CSP nonce. Returns a
 * function that removes the rule again.
 */
export function applyTokens(
  root: Document | ShadowRoot,
  tokens: Readonly<Record<string, string>>,
  options: { nonce?: string; selector?: string } = {},
): () => void {
  const text = tokensToCss(tokens, options.selector);
  const doc = (root.nodeType === 9 ? root : root.ownerDocument) as Document;
  const Sheet = doc.defaultView?.CSSStyleSheet;
  if (Sheet && 'adoptedStyleSheets' in root) {
    try {
      const sheet = new Sheet();
      sheet.replaceSync(text);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return () => {
        root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== sheet);
      };
    } catch {
      /* fall through to a nonce style element */
    }
  }
  const style = doc.createElement('style');
  if (options.nonce) style.nonce = options.nonce;
  style.textContent = text;
  (root.nodeType === 9 ? doc.head : root).append(style);
  return () => style.remove();
}

const themes = ['light', 'dark', 'auto', 'high-contrast'] as const;
export type WarEmptyStateThemeName = (typeof themes)[number];

/**
 * Marks a region with a theme. Only sets `data-theme` on that element, so
 * there are no global side effects. Invalid names remove the marker.
 */
export function provideTheme(region: Element, theme: string | undefined): void {
  if ((themes as readonly string[]).includes(theme as string)) region.setAttribute('data-theme', theme as string);
  else region.removeAttribute('data-theme');
}

/**
 * Finds the nearest theme for an element: its own `theme`, else the closest
 * `[data-theme]` ancestor across shadow roots. Portalled parts that carry
 * `data-theme-owner="<id>"` inherit from that owner instead of their own
 * location in the page.
 */
export function resolveScopedTheme(element: Element): WarEmptyStateThemeName | undefined {
  const own = element.getAttribute('theme');
  if ((themes as readonly string[]).includes(own as string)) return own as WarEmptyStateThemeName;
  let node: Element | null = element;
  const ownerId = element.getAttribute('data-theme-owner');
  if (ownerId) {
    const owner = (element.getRootNode() as Document | ShadowRoot).getElementById?.(ownerId);
    if (owner) node = owner;
  }
  while (node) {
    const value = node.getAttribute('data-theme');
    if ((themes as readonly string[]).includes(value as string)) return value as WarEmptyStateThemeName;
    const parent: Element | null = node.parentElement;
    node = parent ?? ((node.getRootNode() as ShadowRoot).host ?? null);
  }
  return undefined;
}
