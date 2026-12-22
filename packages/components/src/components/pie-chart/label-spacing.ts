/* Vertical spacing of the outside labels of a pie chart. */

/** Moves label rows apart so none overlap, keeping them inside `[top, bottom]`. */
export function getSpread(
  wanted: readonly number[],
  gap: number,
  top: number,
  bottom: number,
): number[] {
  const order = wanted
    .map((y, i) => [y, i] as const)
    .sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(wanted.length);
  let floor = top;
  for (const [y, i] of order) {
    out[i] = Math.max(y, floor);
    floor = out[i] + gap;
  }
  let ceiling = bottom;
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k]![1];
    out[i] = Math.min(out[i]!, ceiling);
    ceiling = out[i] - gap;
  }
  return out;
}
