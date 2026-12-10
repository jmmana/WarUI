export type FillMode = 'copy' | 'series' | 'formats-only';

/** Splits "Item 7" into a prefix, the number and a suffix. */
function splitNumber(
  text: string,
): { prefix: string; n: number; width: number; suffix: string } | undefined {
  const m = /^(.*?)(\d+)(\D*)$/s.exec(text);
  return m
    ? { prefix: m[1]!, n: Number(m[2]), width: m[2]!.length, suffix: m[3]! }
    : undefined;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Values dragged out of a seed. Numbers continue the step of the last two seeds (or +1), text with a
 * number counts up ("Item 1" to "Item 2"), month and weekday names cycle, anything else repeats.
 * `reverse` fills upward or leftward, so the series runs backwards.
 */
export function fillSeries(
  seed: readonly (string | number)[],
  count: number,
  mode: FillMode = 'series',
  reverse = false,
): (string | number)[] {
  if (seed.length === 0 || count <= 0) return [];
  const out: (string | number)[] = [];
  const dir = reverse ? -1 : 1;
  const ordered = reverse ? [...seed].reverse() : [...seed];
  if (mode === 'copy' || mode === 'formats-only') {
    for (let i = 0; i < count; i++) out.push(ordered[i % ordered.length]!);
    return out;
  }
  const last = ordered[ordered.length - 1]!;
  if (seed.every((v) => typeof v === 'number')) {
    const nums = ordered as number[];
    const step =
      nums.length > 1 ? nums[nums.length - 1]! - nums[nums.length - 2]! : dir;
    for (let i = 1; i <= count; i++)
      out.push(Number(((last as number) + step * i).toPrecision(15)));
    return out;
  }
  const text = String(last);
  for (const list of [MONTHS, DAYS]) {
    const idx = list.findIndex((m) => m.toLowerCase() === text.toLowerCase());
    if (idx >= 0) {
      for (let i = 1; i <= count; i++)
        out.push(
          list[(((idx + dir * i) % list.length) + list.length) % list.length]!,
        );
      return out;
    }
  }
  const parts = splitNumber(text);
  if (parts) {
    for (let i = 1; i <= count; i++)
      out.push(
        `${parts.prefix}${String(Math.max(0, parts.n + dir * i)).padStart(parts.width, '0')}${parts.suffix}`,
      );
    return out;
  }
  for (let i = 0; i < count; i++) out.push(ordered[i % ordered.length]!);
  return out;
}

/** 'Clear on reverse': dragging the handle back inside the range empties the cells that leave it. */
export function cellsToClear(
  rangeLength: number,
  dragLength: number,
): number[] {
  if (dragLength >= rangeLength) return [];
  const out: number[] = [];
  for (let i = Math.max(0, dragLength); i < rangeLength; i++) out.push(i);
  return out;
}
