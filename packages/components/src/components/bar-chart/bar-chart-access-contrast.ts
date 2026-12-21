/** WCAG contrast of the `war-bar-chart` accessibility audit. */
/** Linearises one sRGB channel. */
const linearizeChannel = (value: number) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG contrast of two computed `rgb(...)` colors; undefined if unreadable. */
export function contrast(a: string, b: string): number | undefined {
  const light = (color: string) => {
    const hex = /^\s*#([\da-f]{6})$/i.exec(color)?.[1];
    const parts = hex
      ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
      : color.startsWith('rgb')
        ? color.match(/[\d.]+/g)?.map(Number)
        : undefined;
    if (!parts || parts.length < 3) return NaN;
    if (parts[3] === 0) return NaN;
    return (
      0.2126 * linearizeChannel(parts[0]!) +
      0.7152 * linearizeChannel(parts[1]!) +
      0.0722 * linearizeChannel(parts[2]!)
    );
  };
  const [x, y] = [light(a), light(b)];
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  return Number.isNaN(ratio) ? undefined : ratio;
}
