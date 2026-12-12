export type LineRange = number | { start: number; end: number };

/**
 * Parses `"2,4-6"`, `[2, {start: 4, end: 6}]` or a single number into a sorted set of 1-based line
 * numbers (CODEV-A16-F03). Invalid parts are ignored and ranges are capped to `maxLine`.
 */
export function parseLineRanges(
  input: string | number | readonly LineRange[] | null | undefined,
  maxLine = Number.MAX_SAFE_INTEGER,
): Set<number> {
  const out = new Set<number>();
  const add = (a: number, b: number): void => {
    const s = Math.max(1, Math.floor(a));
    const e = Math.min(maxLine, Math.floor(b));
    if (!Number.isFinite(s) || !Number.isFinite(e)) return;
    for (let n = s; n <= e && out.size < 100_000; n++) out.add(n);
  };
  if (input === null || input === undefined) return out;
  if (typeof input === 'number') {
    add(input, input);
  } else if (typeof input === 'string') {
    for (const part of input.split(',')) {
      const m = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
      if (!m) continue;
      add(Number(m[1]), Number(m[2] ?? m[1]));
    }
  } else {
    for (const r of input) {
      if (typeof r === 'number') add(r, r);
      else if (r && typeof r === 'object') add(Number(r.start), Number(r.end));
    }
  }
  return out;
}
