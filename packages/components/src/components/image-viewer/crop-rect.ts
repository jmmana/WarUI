/** The largest centred rectangle of a ratio such as `16/9` or `1` inside a picture. */
export function getCropRect(
  width: number,
  height: number,
  ratio: string | number,
): { x: number; y: number; width: number; height: number } {
  const [a, b = '1'] = String(ratio).split('/');
  const wanted = Number(a) / Number(b);
  if (!Number.isFinite(wanted) || wanted <= 0)
    return { x: 0, y: 0, width, height };
  let w = width;
  let h = w / wanted;
  if (h > height) {
    h = height;
    w = h * wanted;
  }
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  return {
    x: Math.round((width - w) / 2),
    y: Math.round((height - h) / 2),
    width: w,
    height: h,
  };
}
