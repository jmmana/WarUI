export interface SparklineOptions {
  readonly width?: number;
  readonly height?: number;
  readonly padding?: number;
  /** 'line' draws a connected path; 'area' closes it to the baseline. */
  readonly type?: 'line' | 'area';
}

/**
 * SVG path data for a series. Null and NaN values break the line (a gap, not a zero). A single
 * point gives a dot-length path; a constant series is drawn in the middle.
 */
export function sparklinePath(
  values: readonly (number | null | undefined)[],
  options: SparklineOptions = {},
): string {
  const width = options.width ?? 100;
  const height = options.height ?? 24;
  const pad = options.padding ?? 2;
  const nums = values.filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v),
  );
  if (nums.length === 0) return '';
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const x = (i: number) =>
    values.length === 1
      ? width / 2
      : pad + (i / (values.length - 1)) * (width - 2 * pad);
  const y = (v: number) =>
    max === min
      ? height / 2
      : height - pad - ((v - min) / (max - min)) * (height - 2 * pad);
  const f = (n: number) => String(Math.round(n * 100) / 100);
  const segments: { i: number; v: number }[][] = [];
  let current: { i: number; v: number }[] = [];
  values.forEach((v, i) => {
    if (typeof v === 'number' && !Number.isNaN(v)) current.push({ i, v });
    else if (current.length) {
      segments.push(current);
      current = [];
    }
  });
  if (current.length) segments.push(current);
  return segments
    .map((seg) => {
      if (seg.length === 1)
        return `M${f(x(seg[0]!.i))} ${f(y(seg[0]!.v))}h0.01`;
      const line = seg
        .map((p, k) => `${k === 0 ? 'M' : 'L'}${f(x(p.i))} ${f(y(p.v))}`)
        .join('');
      return options.type === 'area'
        ? `${line}L${f(x(seg[seg.length - 1]!.i))} ${f(height - pad)}L${f(x(seg[0]!.i))} ${f(height - pad)}Z`
        : line;
    })
    .join('');
}

/** Accessible summary of a series, since the picture alone says nothing to a screen reader. */
export function sparklineSummary(
  values: readonly (number | null | undefined)[],
): string {
  const nums = values.filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v),
  );
  if (nums.length === 0) return 'No data';
  const first = nums[0]!;
  const last = nums[nums.length - 1]!;
  const trend = last > first ? 'rising' : last < first ? 'falling' : 'flat';
  return `${String(nums.length)} points, ${trend}, from ${String(first)} to ${String(last)}, minimum ${String(Math.min(...nums))}, maximum ${String(Math.max(...nums))}`;
}
