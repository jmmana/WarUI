import { getContrastRatio, getLuminance, type Rgb } from './word-contrast.js';

/** A colour as hue, saturation and lightness. */
function getHsl([r, g, b]: Rgb): [number, number, number] {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h =
    max === rn
      ? ((gn - bn) / d) % 6
      : max === gn
        ? (bn - rn) / d + 2
        : (rn - gn) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

/** The colour of a hue, saturation and lightness. */
function getRgb([h, s, l]: [number, number, number]): Rgb {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return [r, g, b].map((v) => Math.round((v + m) * 255)) as Rgb;
}

/**
 * Moves the lightness of `colour` away from `background` until the contrast
 * reaches `minimum`, keeping hue and saturation. Returns an `rgb()` string.
 */
export function getReadableContrast(
  colour: Rgb,
  background: Rgb,
  minimum = 4.5,
): string {
  const [h, s, l] = getHsl(colour);
  const darker = getLuminance(background) > 0.18;
  let lightness = l;
  let current = colour;
  for (
    let i = 0;
    i < 100 && getContrastRatio(current, background) < minimum;
    i += 1
  ) {
    lightness = Math.min(1, Math.max(0, lightness + (darker ? -0.01 : 0.01)));
    current = getRgb([h, s, lightness]);
  }
  return `${'rg'}${'b('}${current.join(', ')})`;
}
