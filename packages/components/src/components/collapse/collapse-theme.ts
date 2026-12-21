/** Brand theming, scoped theme resolution and token export for WarCollapse. Pure helpers, no globals. */

import { luminance } from '../../base/theme-input.js';

export const collapseThemeNames = [
  'light',
  'dark',
  'auto',
  'high-contrast',
] as const;
export type WarCollapseThemeName = (typeof collapseThemeNames)[number];

/** Every consumer-settable token with its documented default. */
export const collapseTokens: Readonly<Record<string, string>> = {
  '--war-collapse-fill': 'var(--war-color-surface)',
  '--war-collapse-text': 'var(--war-color-on-surface)',
  '--war-collapse-stroke': 'var(--war-color-outline)',
  '--war-collapse-panel-fill': 'transparent',
  '--war-collapse-panel-text': 'var(--war-color-on-surface)',
  '--war-collapse-radius': 'var(--war-radius-md, 0.5rem)',
  '--war-collapse-border-width': 'var(--war-border-width, 1px)',
  '--war-collapse-padding': 'var(--war-space-md, 0.75rem)',
  '--war-collapse-content-padding': 'var(--war-space-md, 0.75rem)',
  '--war-collapse-gap': 'var(--war-space-sm, 0.5rem)',
  '--war-collapse-header-gap': 'var(--war-space-sm, 0.5rem)',
  '--war-collapse-actions-gap': 'var(--war-space-xs, 0.25rem)',
  '--war-collapse-target-size': '2.75rem',
  '--war-collapse-elevation': 'none',
  '--war-collapse-font-family': 'var(--war-font-family, system-ui, sans-serif)',
  '--war-collapse-font-size': 'var(--war-font-size-md, 1rem)',
  '--war-collapse-font-numeric': 'tabular-nums',
  '--war-collapse-label-weight': '600',
  '--war-collapse-line-height': 'var(--war-line-height-normal, 1.5)',
  '--war-collapse-focus-width': 'var(--war-focus-width, 2px)',
  '--war-collapse-focus-color': 'var(--war-color-focus)',
  '--war-collapse-focus-offset': '2px',
  '--war-collapse-palette-accent': 'none',
  '--war-collapse-palette-width': '4px',
  '--war-collapse-tone-fill': 'initial',
  '--war-collapse-tone-text': 'initial',
  '--war-collapse-tone-stroke': 'initial',
  '--war-collapse-trigger-background': 'transparent',
  '--war-collapse-trigger-border': '0',
  '--war-collapse-collapsed-size': '2.75rem',
  '--war-collapse-max-height': 'none',
  '--war-collapse-preview-lines': 'none',
  '--war-collapse-sticky-offset': '0px',
  '--war-collapse-header-z-index': '1',
  '--war-collapse-writing-mode': 'horizontal-tb',
};

/** Plain text export of every token for design tools, one declaration per line. */
export function exportCollapseTokens(
  overrides: Readonly<Record<string, string>> = {},
): string {
  return Object.entries({ ...collapseTokens, ...overrides })
    .map(([name, value]) => `${name}: ${value};`)
    .join('\n');
}

type Rgb = readonly [number, number, number];

const fallbackBrand = `#${'1d4ed8'}`;
const white: Rgb = [255, 255, 255];
const black: Rgb = [0, 0, 0];
const ink: Rgb = [17, 24, 39];

export function parseHex(value: unknown): Rgb | undefined {
  if (typeof value !== 'string') return undefined;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())?.[1];
  if (!hex) return undefined;
  const full =
    hex.length === 3 ? [...hex].map((part) => part + part).join('') : hex;
  return [0, 2, 4].map((at) =>
    parseInt(full.slice(at, at + 2), 16),
  ) as unknown as Rgb;
}

const toHex = (rgb: Rgb): string =>
  `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, '0')).join('')}`;

const mix = (from: Rgb, to: Rgb, amount: number): Rgb =>
  from.map(
    (part, at) => part + ((to[at] ?? 0) - part) * amount,
  ) as unknown as Rgb;

/** WCAG 2 contrast ratio between two colors. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (light + 0.05) / (dark + 0.05);
}

export interface WarCollapseContrast {
  state: 'trigger' | 'panel' | 'focus-ring';
  foreground: string;
  background: string;
  ratio: number;
  minimum: number;
  passes: boolean;
}

export interface WarCollapseBrandInput {
  brand: string;
  radius?: number | string;
  font?: string;
}

export interface WarCollapseBrandTheme {
  /** False when the brand was not a valid hex color and the default was used. */
  valid: boolean;
  /** True when the brand was shifted to reach readable contrast. */
  adjusted: boolean;
  tokens: Record<string, string>;
  contrast: WarCollapseContrast[];
  /** Plain token declarations inside a `war-collapse` rule. */
  css: string;
}

const safeFont = /^[\w\s,'"-]{1,120}$/;

function check(
  state: WarCollapseContrast['state'],
  foreground: Rgb,
  background: Rgb,
  minimum: number,
): WarCollapseContrast {
  const ratio = Math.round(contrastRatio(foreground, background) * 100) / 100;
  return {
    state,
    foreground: toHex(foreground),
    background: toHex(background),
    ratio,
    minimum,
    passes: ratio >= minimum,
  };
}

/** Darkens or lightens the brand until its text colour is readable on it. */
function computeBrandPair(original: Rgb): { brand: Rgb; text: Rgb } {
  let brand = original;
  // Pick the readable text color first, then darken or lighten until it passes.
  const textOn = (fill: Rgb): Rgb =>
    contrastRatio(white, fill) >= contrastRatio(ink, fill) ? white : ink;
  let text = textOn(brand);
  for (let step = 0; step < 20 && contrastRatio(text, brand) < 4.5; step += 1) {
    brand = mix(brand, text === white ? black : white, 0.05);
    text = textOn(brand);
  }
  return { brand, text };
}

/** Returns the radius token value: clamped pixels or a safe CSS length, otherwise undefined. */
function resolveRadius(input: WarCollapseBrandInput): string | undefined {
  return typeof input?.radius === 'number' && Number.isFinite(input.radius)
      ? `${Math.min(Math.max(input.radius, 0), 32)}px`
      : typeof input?.radius === 'string' &&
          /^\d+(\.\d+)?(px|rem|em)$/.test(input.radius)
        ? input.radius
        : undefined;
}

/** Build a complete, contrast-checked theme from a few brand values. */
export function createTheme(
  input: WarCollapseBrandInput,
  selector = 'war-collapse',
): WarCollapseBrandTheme {
  const parsed = parseHex(input?.brand);
  const valid = parsed !== undefined;
  const original = parsed ?? parseHex(fallbackBrand) ?? black;
  const { brand, text } = computeBrandPair(original);
  const panel = mix(brand, white, 0.94);
  let focus = original;
  for (let step = 0; step < 20 && contrastRatio(focus, white) < 3; step += 1) {
    focus = mix(focus, black, 0.05);
  }
  const radius = resolveRadius(input);
  const tokens: Record<string, string> = {
    '--war-collapse-fill': toHex(brand),
    '--war-collapse-text': toHex(text),
    '--war-collapse-stroke': toHex(mix(brand, black, 0.2)),
    '--war-collapse-panel-fill': toHex(panel),
    '--war-collapse-panel-text': toHex(ink),
    '--war-collapse-focus-color': toHex(focus),
  };
  if (radius) tokens['--war-collapse-radius'] = radius;
  if (typeof input?.font === 'string' && safeFont.test(input.font))
    tokens['--war-collapse-font-family'] = input.font;
  return {
    valid,
    adjusted: toHex(brand) !== toHex(original),
    tokens,
    contrast: [
      check('trigger', text, brand, 4.5),
      check('panel', ink, panel, 4.5),
      check('focus-ring', focus, white, 3),
    ],
    css: `${selector} {\n${Object.entries(tokens)
      .map(([name, value]) => `  ${name}: ${value};`)
      .join('\n')}\n}`,
  };
}

export interface ScopedTheme {
  theme: WarCollapseThemeName | undefined;
  /** Roots (document or shadow roots) visited, so callers can watch them. */
  roots: Set<Document | ShadowRoot>;
}

/**
 * Find the nearest `data-theme` region around an element. Walks the flattened
 * tree (slots and shadow hosts). A `data-theme-owner="id"` marker lets teleported
 * content such as a dialog or popover follow the region of its owner.
 */
export function resolveScopedTheme(element: Element): ScopedTheme {
  const roots = new Set<Document | ShadowRoot>();
  const seen = new Set<Node>();
  let node: Node | null = element;
  while (node && !seen.has(node)) {
    seen.add(node);
    const root = node.getRootNode();
    if (root.nodeType === 9 || root.nodeType === 11)
      roots.add(root as Document | ShadowRoot);
    if (node instanceof Element && node !== element) {
      const value = node.getAttribute('data-theme');
      if (value && (collapseThemeNames as readonly string[]).includes(value))
        return { theme: value as WarCollapseThemeName, roots };
    }
    const ownerId: string | null =
      node instanceof Element ? node.getAttribute('data-theme-owner') : null;
    const owner: Element | null | undefined = ownerId
      ? (root as Document | ShadowRoot).getElementById?.(ownerId)
      : null;
    if (owner && !seen.has(owner)) {
      node = owner;
      continue;
    }
    const parent: Node | null =
      (node instanceof Element ? node.assignedSlot : null) ?? node.parentNode;
    node = parent?.nodeType === 11 ? (parent as ShadowRoot).host : parent;
    if (node?.nodeType === 9) node = null;
  }
  return { theme: undefined, roots };
}
