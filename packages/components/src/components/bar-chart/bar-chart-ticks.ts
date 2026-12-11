/** Collision handling of value tick labels. */
export type TickOverlap = 'thin' | 'rotate' | 'wrap' | 'truncate' | 'none';

export interface TickPlan {
  hidden: Set<number>;
  rotation: number;
  texts: string[];
}

const widthOf = (text: string) => text.length * 7;

/** Whether labels laid along a line at `positions` with these `sizes` intersect. */
export function overlaps(
  positions: number[],
  sizes: number[],
  gap = 4,
): boolean {
  for (let i = 1; i < positions.length; i++)
    if (
      positions[i - 1]! + sizes[i - 1]! / 2 + gap >
      positions[i]! - sizes[i]! / 2
    )
      return true;
  return false;
}

/**
 * Picks which labels to show so none intersects. `thin` hides every second,
 * third… label, `rotate` tilts them, `truncate` shortens them. With
 * `keepEnds` the first and last labels stay when at least two fit.
 */
export function planTicks(
  positions: number[],
  texts: string[],
  options: {
    strategy?: TickOverlap;
    rotation?: number;
    keepEnds?: boolean;
    horizontalAxis: boolean;
    gap?: number;
  },
): TickPlan {
  const hidden = new Set<number>();
  const strategy = options.strategy ?? 'thin';
  const plan: TickPlan = { hidden, rotation: 0, texts: [...texts] };
  if (strategy === 'none' || texts.length < 2) return plan;
  // Labels of a vertical value axis stack along y: their size is the line height.
  const size = (t: string, rotated: boolean) =>
    options.horizontalAxis ? (rotated ? 12 : widthOf(t)) : 14;
  const gap = options.gap ?? 4;
  const sizes = texts.map((t) => size(t, false));
  if (!overlaps(positions, sizes, gap)) return plan;
  if (strategy === 'rotate') {
    plan.rotation = options.rotation ?? -45;
    const rotated = texts.map((t) => size(t, true));
    if (!overlaps(positions, rotated, gap)) return plan;
  }
  if (strategy === 'wrap') {
    // Value labels are single tokens and cannot wrap: wrapping falls back to thinning.
  }
  if (strategy === 'truncate') {
    const slot = Math.max(
      1,
      Math.min(...positions.slice(1).map((p, i) => p - positions[i]!)) - gap,
    );
    plan.texts = texts.map((t) => {
      const max = Math.max(1, Math.floor(slot / 7));
      return t.length > max ? t.slice(0, Math.max(1, max - 1)) + '…' : t;
    });
    if (
      !overlaps(
        positions,
        plan.texts.map((t) => size(t, false)),
        gap,
      )
    )
      return plan;
  }
  // thin (also the last resort of the other strategies)
  const last = texts.length - 1;
  for (let step = 2; step <= texts.length; step++) {
    hidden.clear();
    const kept: number[] = [];
    for (let i = 0; i <= last; i++) if (i % step === 0) kept.push(i);
    if (options.keepEnds && !kept.includes(last)) {
      // drop the kept label nearest the end so the last one fits
      while (
        kept.length > 1 &&
        overlaps(
          [positions[kept.at(-1)!]!, positions[last]!],
          [sizes[kept.at(-1)!]!, sizes[last]!],
          gap,
        )
      )
        kept.pop();
      kept.push(last);
    }
    texts.forEach((_, i) => !kept.includes(i) && hidden.add(i));
    const k = kept.map((i) => i);
    if (
      !overlaps(
        k.map((i) => positions[i]!),
        k.map((i) => (plan.rotation ? size(texts[i]!, true) : sizes[i]!)),
        gap,
      )
    )
      return plan;
  }
  hidden.clear();
  for (let i = 1; i < last; i++) hidden.add(i);
  return plan;
}
