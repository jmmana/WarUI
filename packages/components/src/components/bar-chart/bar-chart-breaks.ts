/** Value axis breaks: a removed or compressed range with a visible glyph. */
export interface WarBarChartAxisBreak {
  from: number;
  to: number;
  /** Pixels of gap kept where the range was removed. Default 12. */
  gapSize?: number;
  style?: 'zigzag' | 'straight' | 'wave';
  /** `remove` drops the range, `compress` keeps it at `compressRatio`. */
  mode?: 'remove' | 'compress';
  /** Share of the original length kept in compress mode. Default 0.1. */
  compressRatio?: number;
}

/** Sorts, drops empty breaks and merges overlapping ones; `merged` reports merges. */
export function normalizeBreaks(
  breaks: readonly WarBarChartAxisBreak[] | undefined,
  low: number,
  high: number,
): { breaks: WarBarChartAxisBreak[]; merged: boolean } {
  const sorted = (breaks ?? [])
    .filter(
      (b) => Number.isFinite(b.from) && Number.isFinite(b.to) && b.to > b.from,
    )
    .map((b) => ({
      ...b,
      from: Math.max(low, b.from),
      to: Math.min(high, b.to),
    }))
    .filter((b) => b.to > b.from)
    .sort((a, b) => a.from - b.from);
  const out: WarBarChartAxisBreak[] = [];
  let merged = false;
  for (const b of sorted) {
    const last = out.at(-1);
    if (last && b.from <= last.to) {
      last.to = Math.max(last.to, b.to);
      merged = true;
    } else out.push({ ...b });
  }
  return { breaks: out, merged };
}

/**
 * Maps a value to a continuous coordinate. A removed range collapses to
 * `gap` units, a compressed one is scaled by its ratio.
 */
export function breakUnit(
  breaks: readonly WarBarChartAxisBreak[],
  gapUnits: number,
) {
  const kept = (b: WarBarChartAxisBreak) =>
    b.mode === 'compress'
      ? (b.to - b.from) * (b.compressRatio ?? 0.1)
      : gapUnits;
  return (value: number): number => {
    let shift = 0;
    for (const b of breaks) {
      if (value >= b.to) shift += b.to - b.from - kept(b);
      else if (value > b.from) {
        if (b.mode === 'compress')
          shift += (value - b.from) * (1 - (b.compressRatio ?? 0.1));
        else
          shift +=
            value - b.from - (value - b.from) * (kept(b) / (b.to - b.from));
      }
    }
    return value - shift;
  };
}

/** Ticks outside removed ranges; compress mode keeps one tick per range edge. */
export function breakTicks(
  ticks: number[],
  breaks: readonly WarBarChartAxisBreak[],
): number[] {
  return ticks.filter(
    (t) => !breaks.some((b) => b.mode !== 'compress' && t > b.from && t < b.to),
  );
}

/** Proposes the largest gap between sorted values when it is over half of the domain. */
export function suggestBreak(
  values: readonly number[],
): { from: number; to: number } | undefined {
  const sorted = [...new Set(values.filter(Number.isFinite))].sort(
    (a, b) => a - b,
  );
  if (sorted.length < 2) return undefined;
  const span = Math.max(sorted.at(-1)!, 0) - Math.min(sorted[0]!, 0);
  let best: { from: number; to: number } | undefined;
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i]! - sorted[i - 1]!;
    if (!best || gap > best.to - best.from)
      best = { from: sorted[i - 1]!, to: sorted[i]! };
  }
  return best && best.to - best.from > span / 2 ? best : undefined;
}

/** SVG path of a break glyph across `length` px, starting at (x, y). */
export function glyphPath(
  style: WarBarChartAxisBreak['style'],
  x: number,
  y: number,
  length: number,
  horizontal: boolean,
): string {
  const steps = Math.max(2, Math.round(length / 8));
  const along = length / steps;
  const parts = [`M${x} ${y}`];
  for (let i = 1; i <= steps; i++) {
    const wiggle = style === 'straight' ? 0 : i % 2 ? 3 : -3;
    parts.push(
      horizontal
        ? `L${x + wiggle} ${y + i * along}`
        : `L${x + i * along} ${y + wiggle}`,
    );
  }
  return parts.join(' ');
}
