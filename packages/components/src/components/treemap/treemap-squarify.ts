/** The default tiling of the treemap, and the strip split it is built on. */
import type { WarTreemapRect } from './treemap-layout.js';

/** Total of the values. */
export const getSum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Splits along one axis in proportion to the values. */
export function getStripRects(
  values: number[],
  r: WarTreemapRect,
  across: boolean,
): WarTreemapRect[] {
  const total = getSum(values) || 1;
  let at = 0;
  return values.map((v) => {
    const share = v / total;
    const start = at;
    at += share;
    return across
      ? { ...r, x: r.x + start * r.width, width: share * r.width }
      : { ...r, y: r.y + start * r.height, height: share * r.height };
  });
}

/** Rows of tiles kept as close to the wanted ratio as possible. */
export function getSquarifiedRects(
  values: number[],
  box: WarTreemapRect,
  ratio: number,
): WarTreemapRect[] {
  const out: WarTreemapRect[] = [];
  const total = getSum(values) || 1;
  const areas = values.map((v) => (v / total) * box.width * box.height);
  const r = { ...box };
  let from = 0;
  const worst = (row: number[], side: number) => {
    const s = getSum(row);
    const thick = s / side;
    return Math.max(
      ...row.map((a) => {
        const long = a / thick / thick;
        return Math.max(long / ratio, ratio / long);
      }),
    );
  };
  while (from < areas.length) {
    const side = Math.max(1e-6, Math.min(r.width, r.height));
    let to = from + 1;
    while (
      to < areas.length &&
      worst(areas.slice(from, to + 1), side) <=
        worst(areas.slice(from, to), side)
    )
      to++;
    const row = areas.slice(from, to);
    const thick = getSum(row) / side;
    if (r.width >= r.height) {
      out.push(...getStripRects(row, { ...r, width: thick }, false));
      r.x += thick;
      r.width -= thick;
    } else {
      out.push(...getStripRects(row, { ...r, height: thick }, true));
      r.y += thick;
      r.height -= thick;
    }
    from = to;
  }
  return out;
}

