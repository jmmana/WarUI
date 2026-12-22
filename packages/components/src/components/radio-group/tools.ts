/** Theming and diagnostics helpers; loaded on demand by the element. */
import { styles as appearanceStyles } from './features/appearance.js';

function luminance(color: string): number | undefined {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color.trim());
  if (!match) return undefined;
  const [r = 0, g = 0, b = 0] = match.slice(1).map((part) => {
    const channel = parseInt(part, 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two six-digit hex colours; 0 when not comparable. */
export function contrastRatio(a: string, b: string): number {
  const first = luminance(a);
  const second = luminance(b);
  if (first === undefined || second === undefined) return 0;
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Builds plain tokens from a few brand values and checks their contrast. */
export function createRadioGroupTheme(brand: {
  primary: string;
  onPrimary: string;
  radius?: string;
}) {
  const ratio = contrastRatio(brand.primary, brand.onPrimary);
  return {
    tokens: {
      '--war-color-primary': brand.primary,
      '--war-color-on-primary': brand.onPrimary,
      ...(brand.radius ? { '--war-radius-sm': brand.radius } : {}),
    } as Record<string, string>,
    ratio,
    accessible: ratio >= 4.5,
  };
}

/** Names of every token the group reads, found in its own style sheets. */
export function tokenNames(css: string): string[] {
  return [...new Set(css.match(/--war-[\w-]+/g) ?? [])].sort();
}

/** Token names of the given core styles plus the variant and theme styles. */
export function listGroupTokenNames(coreCss: string): string[] {
  return tokenNames(coreCss + appearanceStyles.cssText);
}
