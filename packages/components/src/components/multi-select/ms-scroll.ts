/** Scroll, range and type-ahead helpers for WarMultiSelect lists (pure). */

/** Inclusive index range between two positions, clamped to the list size. */
export function multiSelectRange(
  a: number,
  b: number,
  size: number,
): readonly number[] {
  if (size <= 0) return [];
  const lo = Math.max(0, Math.min(a, b));
  const hi = Math.min(size - 1, Math.max(a, b));
  const out: number[] = [];
  for (let i = lo; i <= hi; i++) out.push(i);
  return out;
}

/** Next index whose label starts with the prefix, searching after `from` and wrapping. -1 when none. */
export function multiSelectTypeAhead(
  labels: readonly string[],
  prefix: string,
  from: number,
  locale?: string,
): number {
  if (prefix === '' || labels.length === 0) return -1;
  const fold = (t: string): string =>
    locale ? t.toLocaleLowerCase(locale) : t.toLowerCase();
  const p = fold(prefix);
  // a repeated single letter cycles; a longer prefix may match the current item
  const start = prefix.length > 1 ? from : from + 1;
  for (let n = 0; n < labels.length; n++) {
    const i = (((start + n) % labels.length) + labels.length) % labels.length;
    if (fold(labels[i] ?? '').startsWith(p)) return i;
  }
  return -1;
}

/** Accumulates typed characters and forgets them after `ms` of silence. */
export class MultiSelectTypeBuffer {
  private text = '';
  private last = Number.NEGATIVE_INFINITY;
  constructor(
    private readonly ms = 700,
    private readonly now: () => number = () => Date.now(),
  ) {}
  push(char: string): string {
    const t = this.now();
    if (t - this.last > this.ms) this.text = '';
    this.last = t;
    this.text += char;
    return this.text;
  }
}

export interface MultiSelectTimingEntry {
  op: string;
  ms: number;
  size: number;
}

/** Times a synchronous operation and reports it through the optional callback. */
export function multiSelectTime<T>(
  op: string,
  size: number,
  report: ((entry: MultiSelectTimingEntry) => void) | undefined,
  run: () => T,
  clock: () => number = () => performance.now(),
): T {
  if (!report) return run();
  const t0 = clock();
  const out = run();
  report({ op, ms: clock() - t0, size });
  return out;
}
