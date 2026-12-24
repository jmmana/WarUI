/**
 * Where the rows a virtual list never rendered would be, worked out from the
 * rows it did: a mouse wheel or a jump during a drag skips whole stretches.
 */
import type { LassoRect } from './lasso-geometry.js';
import type { Key } from './selection-apply.js';

/** Returns `rects` plus an estimate for every key of `keys` that it lacks. */
export function getLassoRects(
  keys: readonly Key[],
  rects: ReadonlyMap<string, LassoRect>,
  getSize: (key: Key) => number | undefined,
): ReadonlyMap<string, LassoRect> {
  const measured = keys.flatMap((key, index) => {
    const rect = rects.get(String(key));
    return rect ? [{ index, rect }] : [];
  });
  const [first] = measured;
  if (!first || measured.length === keys.length) return rects;
  const columns = measured.filter(
    (row) => Math.abs(row.rect.top - first.rect.top) < 1,
  ).length;
  const height =
    measured.reduce((sum, row) => sum + row.rect.bottom - row.rect.top, 0) /
    measured.length;
  return columns > 1
    ? getGridRects(keys, rects, measured, columns)
    : getListRects(keys, rects, (key) => getSize(key) ?? height);
}

/** Returns the estimates of a single column: sizes added up from the nearest measured row. */
function getListRects(
  keys: readonly Key[],
  rects: ReadonlyMap<string, LassoRect>,
  getSize: (key: Key) => number,
): ReadonlyMap<string, LassoRect> {
  const all = new Map(rects);
  const fill = (step: 1 | -1): void => {
    let near: LassoRect | undefined;
    const start = step === 1 ? 0 : keys.length - 1;
    for (let i = start; i >= 0 && i < keys.length; i += step) {
      const id = String(keys[i]);
      const known = all.get(id);
      if (known) near = known;
      else if (near) {
        const size = getSize(keys[i]!);
        const top = step === 1 ? near.bottom : near.top - size;
        near = { ...near, top, bottom: top + size };
        all.set(id, near);
      }
    }
  };
  fill(1);
  fill(-1);
  return all;
}

/** Returns the estimates of a grid: same column, rows a constant pitch apart. */
function getGridRects(
  keys: readonly Key[],
  rects: ReadonlyMap<string, LassoRect>,
  measured: readonly { index: number; rect: LassoRect }[],
  columns: number,
): ReadonlyMap<string, LassoRect> {
  const all = new Map(rects);
  const first = measured[0]!;
  const line = (index: number) => Math.floor(index / columns);
  const last = measured.at(-1)!;
  const height = first.rect.bottom - first.rect.top;
  const pitch =
    line(last.index) > line(first.index)
      ? (last.rect.top - first.rect.top) /
        (line(last.index) - line(first.index))
      : height;
  const byColumn = new Map(
    measured.map((row) => [row.index % columns, row.rect]),
  );
  keys.forEach((key, index) => {
    const column = byColumn.get(index % columns);
    if (all.has(String(key)) || !column) return;
    const top = first.rect.top + (line(index) - line(first.index)) * pitch;
    all.set(String(key), { ...column, top, bottom: top + height });
  });
  return all;
}
