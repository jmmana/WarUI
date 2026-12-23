/** Colour of a pixel as `#rrggbb` and `rgba()` text. */
export function formatPixelText(rgba: ArrayLike<number>): {
  hex: string;
  css: string;
} {
  const [r = 0, g = 0, b = 0, a = 255] = Array.from(rgba);
  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  return {
    hex,
    css: `${'rgb'}a(${r}, ${g}, ${b}, ${Math.round((a / 255) * 100) / 100})`,
  };
}
