import { contrastRatio, mix, parseHex, readableOn } from './color.js';
import { themes } from './palette.js';

export interface BrandInput {
  /** Main brand colour as `#rgb` or `#rrggbb`. */
  color: string;
  /** Corner radius such as `0.5rem`, `8px` or `0`. */
  radius?: string;
  /** Font family list made of plain family names. */
  font?: string;
  /** Base theme the brand is applied to (default `light`). */
  scheme?: 'light' | 'dark';
}

export interface ContrastCheck {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
}

export interface BrandTheme {
  /** Plain `--war-*` custom properties, ready to paste into a stylesheet. */
  tokens: Record<string, string>;
  /** Contrast of every brand combination; failing ones have `pass: false`. */
  contrast: ContrastCheck[];
  /** True when every combination passes. */
  ok: boolean;
  /** The tokens as one CSS rule for `scope` (default `:root`). */
  css(scope?: string): string;
}

const TEXT_RATIO = 4.5;
const GRAPHIC_RATIO = 3;

function shiftUntilReadable(
  color: string,
  background: string,
  toward: string,
): string {
  let current = color;
  for (let step = 0; step <= 20; step += 1) {
    current = mix(color, toward, step / 20);
    if ((contrastRatio(current, background) ?? 0) >= TEXT_RATIO) break;
  }
  return current;
}

/**
 * Builds a complete theme from a few brand values. Unspecified colours come
 * from the built-in theme; every brand combination is checked for contrast and
 * failing ones are reported, never hidden. The result is plain tokens.
 */
export function createTheme(brand: BrandInput): BrandTheme {
  const color = brand.color.trim().toLowerCase();
  const rgb = parseHex(color);
  if (!rgb) throw new TypeError(`Invalid brand colour: ${brand.color}`);
  const hex = mix(color, color, 0);
  const scheme = brand.scheme ?? 'light';
  const base = themes[scheme];
  const dark = scheme === 'dark';
  const container = mix(hex, base.surface, dark ? 0.7 : 0.85);
  const onContainer = shiftUntilReadable(
    hex,
    container,
    dark ? '#ffffff' : '#000000',
  );
  const onPrimary = readableOn(hex);
  const tokens: Record<string, string> = {
    '--war-color-primary': hex,
    '--war-color-on-primary': onPrimary,
    '--war-color-primary-container': container,
    '--war-color-on-primary-container': onContainer,
    '--war-color-focus-ring': hex,
  };
  if (brand.radius !== undefined) {
    if (!/^(?:0|\d+(?:\.\d+)?(?:px|rem|em))$/.test(brand.radius.trim()))
      throw new TypeError(`Invalid radius: ${brand.radius}`);
    tokens['--war-radius-md'] = brand.radius.trim();
  }
  if (brand.font !== undefined) {
    if (!/^[\w\s,'"-]+$/.test(brand.font))
      throw new TypeError(`Invalid font: ${brand.font}`);
    tokens['--war-font-family'] = brand.font.trim();
  }
  const pairs: [string, string, string, number][] = [
    ['on-primary on primary', onPrimary, hex, TEXT_RATIO],
    ['on-primary-container on primary-container', onContainer, container, TEXT_RATIO],
    ['primary on surface (outline, focus ring)', hex, base.surface, GRAPHIC_RATIO],
    ['on-surface on surface', base['on-surface'], base.surface, TEXT_RATIO],
  ];
  const contrast = pairs.map(([name, foreground, background, required]) => {
    const ratio = Math.round((contrastRatio(foreground, background) ?? 0) * 100) / 100;
    return { name, foreground, background, ratio, required, pass: ratio >= required };
  });
  return {
    tokens,
    contrast,
    ok: contrast.every((check) => check.pass),
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}
