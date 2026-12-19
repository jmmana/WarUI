import type { WarSliderSamplingMethod, WarSliderDataSummary } from './slider-reliability-types.js';
import { resolveAccuracyNote } from './slider-series-sampling.js';

/** Downsamples or windows marks/stops arrays while preserving endpoints and active value. */
export function sampleSliderItems<T extends { rawValue?: number; index?: number }>(
  items: readonly T[],
  maxPoints: number,
  method: WarSliderSamplingMethod = 'auto',
  options: {
    windowing?: boolean;
    activeValue?: number;
  } = {},
): {
  items: T[];
  summary: WarSliderDataSummary;
} {
  const totalPoints = items.length;
  const limit =
    Number.isFinite(maxPoints) && maxPoints >= 2 ? Math.floor(maxPoints) : 200;
  const effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'> =
    method === 'auto' ? 'uniform' : method;

  if (effectiveMethod === 'none' || totalPoints <= limit) {
    return {
      items: [...items],
      summary: {
        totalPoints,
        renderedPoints: totalPoints,
        hiddenPoints: 0,
        method: effectiveMethod,
        windowed: false,
        windowStart: 0,
        windowEnd: totalPoints,
        accuracyNote: resolveAccuracyNote(effectiveMethod, false),
      },
    };
  }

  const activeIdx = findActiveItemIndex(items, options.activeValue);

  if (options.windowing) {
    return sampleItemWindow<T>(limit, activeIdx, totalPoints, items, effectiveMethod);
  }

  return samplePickedItems<T>(totalPoints, activeIdx, limit, items, effectiveMethod);
}

function samplePickedItems<T extends { rawValue?: number; index?: number; }>(totalPoints: number, activeIdx: number, limit: number, items: readonly T[], effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'>) {
  const pickedIndices = new Set<number>([0, totalPoints - 1, activeIdx]);
  const denom = Math.max(1, limit - 1);
  for (let i = 0; i < limit && pickedIndices.size < limit; i += 1) {
    const idx = Math.min(
      totalPoints - 1,
      Math.round((i / denom) * (totalPoints - 1))
    );
    pickedIndices.add(idx);
  }
  const sortedIndices = Array.from(pickedIndices).sort((a, b) => a - b);
  const out = sortedIndices.map((idx) => items[idx]!);
  return {
    items: out,
    summary: {
      totalPoints,
      renderedPoints: out.length,
      hiddenPoints: Math.max(0, totalPoints - out.length),
      method: effectiveMethod,
      windowed: false,
      windowStart: 0,
      windowEnd: totalPoints,
      accuracyNote: resolveAccuracyNote(effectiveMethod, false),
    },
  };
}

function sampleItemWindow<T extends { rawValue?: number; index?: number; }>(limit: number, activeIdx: number, totalPoints: number, items: readonly T[], effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'>) {
  const half = Math.floor(limit / 2);
  let start = Math.max(0, activeIdx - half);
  let end = start + limit;
  if (end > totalPoints) {
    end = totalPoints;
    start = Math.max(0, end - limit);
  }
  const sliced = items.slice(start, end);
  return {
    items: sliced,
    summary: {
      totalPoints,
      renderedPoints: sliced.length,
      hiddenPoints: Math.max(0, totalPoints - sliced.length),
      method: effectiveMethod,
      windowed: true,
      windowStart: start,
      windowEnd: end,
      accuracyNote: resolveAccuracyNote(effectiveMethod, true),
    },
  };
}

/** Finds the index of the item closest to the active value. */
function findActiveItemIndex<T extends { rawValue?: number; index?: number }>(
  items: readonly T[],
  activeValue: number | undefined,
): number {
  const totalPoints = items.length;
  let activeIdx = 0;
  if (typeof activeValue === 'number' && Number.isFinite(activeValue)) {
    let bestDist = Infinity;
    for (let i = 0; i < totalPoints; i += 1) {
      const candidate = items[i]?.rawValue ?? items[i]?.index ?? i;
      const dist = Math.abs(candidate - activeValue);
      if (dist < bestDist) {
        bestDist = dist;
        activeIdx = i;
      }
    }
  }
  return activeIdx;
}
