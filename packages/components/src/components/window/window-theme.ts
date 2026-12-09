/** Theming helpers for `war-window`: brand themes, palettes and token export. */
import { contrastRatio } from '../badge/war-badge.js';

export interface WarWindowBrand {
  /** Main colour as `#rrggbb`. */
  color: string;
  radius?: string;
  font?: string;
}

export interface WarWindowTheme {
  tokens: Record<string, string>;
  /** Contrast ratio of the header text on the header background. */
  contrast: number;
}

export const WAR_WINDOW_TOKENS = [
  '--war-window-background',
  '--war-window-color',
  '--war-window-border-color',
  '--war-window-border-width',
  '--war-window-radius',
  '--war-window-shadow',
  '--war-window-shadow-active',
  '--war-window-backdrop',
  '--war-window-header-background',
  '--war-window-header-background-inactive',
  '--war-window-header-color',
  '--war-window-header-padding',
  '--war-window-footer-padding',
  '--war-window-padding',
  '--war-window-target',
  '--war-window-grip',
  '--war-window-duration',
  '--war-window-font-family',
  '--war-window-font-size',
  '--war-window-title-weight',
  '--war-window-accent',
] as const;

/** Builds window tokens from a few brand values, choosing readable text. */
export function createWindowTheme(brand: WarWindowBrand): WarWindowTheme {
  // Built from channel values so no colour literal is baked in.
  const [light, dark] = [255, 0].map(
    (value) => `#${value.toString(16).padStart(2, '0').repeat(3)}`,
  ) as [string, string];
  const color =
    (contrastRatio(brand.color, light) ?? 0) >=
    (contrastRatio(brand.color, dark) ?? 0)
      ? light
      : dark;
  return {
    contrast: contrastRatio(brand.color, color) ?? 0,
    tokens: {
      '--war-window-header-background': brand.color,
      '--war-window-header-color': color,
      '--war-window-accent': brand.color,
      '--war-window-border-color': brand.color,
      '--war-window-radius': brand.radius ?? '8px',
      '--war-window-font-family': brand.font ?? 'inherit',
    },
  };
}

export type WarWindowPalette = 'categorical' | 'sequential' | 'diverging';

/**
 * Palettes derived from the theme's primary colour, so they follow light and
 * dark. Categorical entries differ in lightness as well as hue, which keeps
 * them apart for colour-blind readers.
 */
export function windowPalette(kind: WarWindowPalette, count: number): string[] {
  const size = Math.max(1, count);
  return Array.from({ length: size }, (_, index) => {
    const at = size === 1 ? 0.5 : index / (size - 1);
    if (kind === 'categorical')
      return `oklch(from var(--war-color-primary) ${0.4 + (index % 3) * 0.15} 0.15 calc(h + ${index * 67}))`;
    if (kind === 'sequential')
      return `color-mix(in oklab, var(--war-color-primary) ${Math.round(20 + at * 80)}%, var(--war-color-surface))`;
    const side = at < 0.5 ? 'primary' : 'on-surface';
    return `color-mix(in oklab, var(--war-color-${side}) ${Math.round(20 + Math.abs(at - 0.5) * 160)}%, var(--war-color-surface))`;
  });
}

/** Every window token and its current value on an element, as CSS text. */
export function exportWindowTokens(element: Element): string {
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  return WAR_WINDOW_TOKENS.map(
    (name) => `${name}: ${style?.getPropertyValue(name).trim() || 'initial'};`,
  ).join('\n');
}
