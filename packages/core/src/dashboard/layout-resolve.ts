/**
 * Deterministic layout resolution (DASH-A01-F23).
 *
 * Framework-free and DOM-free. All geometry is integer grid math; pixel
 * conversion happens only at render time.
 *
 * Contract. For the same set of items and options, `resolveLayout` returns the
 * same output on every platform, whatever the order of the input array.
 *
 * Tie-breaking specification:
 *   1. Ids are compared by Unicode code point, not by UTF-16 code unit. A
 *      numeric id is converted with `String(id)` first, so `10` sorts before
 *      `2`, and `1` and `'1'` are the same id (a duplicate).
 *   2. Reading order is the sort key (y, x, id).
 *   3. Resolution: every item is normalized (w within 1..columns, h >= 1,
 *      x within 0..columns - w, y >= 0). `static` items are placed first, in
 *      reading order, then all other items in reading order. Each item takes
 *      the smallest y' >= y that does not collide with the items already
 *      placed. x never changes during resolution.
 *   4. With `compact: 'vertical'`, non-static items are visited in reading
 *      order and float up to the lowest y' that clears the items already
 *      settled (static items are settled from the start).
 *   5. The output is sorted by reading order.
 *
 * Errors. Non-safe-integer coordinates, duplicate ids and results that would
 * leave the safe integer range throw a `RangeError`.
 *
 * Canonical serialization used by `layoutHash`. Items sorted by reading order
 * are written as `JSON.stringify(String(id)),x,y,w,h,static,allowOverlap,z`
 * joined with `;`. Flags are `1` or `0`, and a missing `z` is `0`. Other user
 * fields are ignored. The text is hashed with two 32-bit FNV-1a passes over
 * UTF-16 code units (different offset bases) and written as 16 hex digits.
 * The hash is for change detection, not for security.
 *
 * Versioning policy. `engineVersion` MUST change whenever a change alters the
 * output of `resolveLayout`, the sort keys, the id comparison, or the
 * `layoutHash` serialization. Bug fixes that only change invalid-input
 * handling do not require a bump. Bump the trailing integer by one.
 */

import {
  collides,
  type CollisionConfig,
  type LayoutItem,
} from './collision-modes.js';

export const engineVersion = 'dash-layout/1';

const compareNumbers = (a: number, b: number) => (a < b ? -1 : a > b ? 1 : 0);

/** Compares ids by Unicode code point. Numeric ids are stringified first. */
export function compareIds(a: string | number, b: string | number): number {
  const left = String(a)[Symbol.iterator]();
  const right = String(b)[Symbol.iterator]();
  for (;;) {
    const l = left.next();
    const r = right.next();
    if (l.done) return r.done ? 0 : -1;
    if (r.done) return 1;
    const diff = (l.value.codePointAt(0) ?? 0) - (r.value.codePointAt(0) ?? 0);
    if (diff !== 0) return diff < 0 ? -1 : 1;
  }
}

/** Reading order: (y, x, id). */
export const byReadingOrder = (a: LayoutItem, b: LayoutItem): number =>
  compareNumbers(a.y, b.y) ||
  compareNumbers(a.x, b.x) ||
  compareIds(a.id, b.id);

function checkItems(layout: readonly LayoutItem[]): void {
  const seen = new Set<string>();
  for (const item of layout) {
    if (![item.x, item.y, item.w, item.h].every((v) => Number.isSafeInteger(v)))
      throw new RangeError('Layout coordinates must be safe integers');
    const id = String(item.id);
    if (seen.has(id)) throw new RangeError(`Duplicate id: ${id}`);
    seen.add(id);
  }
}

function dropY(
  item: LayoutItem,
  placed: readonly LayoutItem[],
  cfg: CollisionConfig,
): number {
  const blocker = (y: number) =>
    placed.find((other) => collides({ ...item, y }, other, cfg));
  let y = item.y;
  for (let hit = blocker(y); hit; hit = blocker(y)) y = hit.y + hit.h;
  if (!Number.isSafeInteger(y + item.h))
    throw new RangeError('Layout exceeds the safe integer range');
  return y;
}

/**
 * Pure and deterministic. Does not mutate the input; extra user fields are
 * copied untouched. The collision mode is not consulted: resolution always
 * uses the push-down rule described above.
 */
export function resolveLayout<T extends LayoutItem>(
  layout: readonly T[],
  options: CollisionConfig,
): T[] {
  const { columns } = options;
  if (!Number.isSafeInteger(columns) || columns < 1)
    throw new RangeError('columns must be a positive integer');
  checkItems(layout);
  const fitted = layout
    .map((item): T => {
      const w = Math.min(Math.max(item.w, 1), columns);
      return {
        ...item,
        w,
        h: Math.max(item.h, 1),
        x: Math.min(Math.max(item.x, 0), columns - w),
        y: Math.max(item.y, 0),
      };
    })
    .sort(byReadingOrder);
  const placed: T[] = [];
  for (const item of [
    ...fitted.filter((i) => i.static),
    ...fitted.filter((i) => !i.static),
  ])
    placed.push({ ...item, y: dropY(item, placed, options) });
  if (options.compact !== 'vertical') return placed.sort(byReadingOrder);
  const settled = placed.filter((i) => i.static);
  for (const item of placed.filter((i) => !i.static).sort(byReadingOrder)) {
    const y = settled.reduce(
      (floor, o) =>
        o.y + o.h <= item.y && collides({ ...item, y: o.y, h: o.h }, o, options)
          ? Math.max(floor, o.y + o.h)
          : floor,
      0,
    );
    settled.push({ ...item, y });
  }
  return settled.sort(byReadingOrder);
}

function fnv1a(text: string, seed: number): string {
  let hash = seed;
  for (let index = 0; index < text.length; index++)
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** Stable hash of a layout, independent of input order. See file header. */
export function layoutHash(layout: readonly LayoutItem[]): string {
  checkItems(layout);
  const text = [...layout]
    .sort(byReadingOrder)
    .map((item) =>
      [
        JSON.stringify(String(item.id)),
        item.x,
        item.y,
        item.w,
        item.h,
        item.static ? 1 : 0,
        item.allowOverlap ? 1 : 0,
        item.z ?? 0,
      ].join(','),
    )
    .join(';');
  return fnv1a(text, 0x811c9dc5) + fnv1a(text, 0x9747b28c);
}