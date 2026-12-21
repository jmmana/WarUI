import type { WarPivotGridFilter } from './pivot-filter-types.js';

export interface PivotCandidate {
  path: readonly string[];
  label: string;
  value: number | null;
}


const createRankComparator =
  (direction: 'top' | 'bottom') => (a: PivotCandidate, b: PivotCandidate) => {
    const d = (a.value as number) - (b.value as number);
    if (d !== 0) return direction === 'top' ? -d : d;
    return a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
  };


type TopSumFilter = Extract<WarPivotGridFilter, { type: 'topSum' }>;

/** Members ranked until their running sum reaches the threshold. */
function getTopSumCandidates(
  f: TopSumFilter,
  eligible: readonly PivotCandidate[],
  direction: 'top' | 'bottom',
): PivotCandidate[] {
  const negatives = f.negativeValues ?? 'exclude';
  const pool = eligible.filter(
    (c) => negatives === 'include' || (c.value as number) >= 0,
  );
  const sorted = [...pool].sort(createRankComparator(direction));
  const total = pool.reduce((a, c) => a + (c.value as number), 0);
  const limit =
    f.thresholdKind === 'percentOfTotal'
      ? (f.threshold / 100) * total
      : f.threshold;
  const out: PivotCandidate[] = [];
  let cum = 0;
  for (const c of sorted) {
    const next = cum + (c.value as number);
    if (f.includeCrossingMember !== false) {
      if (cum >= limit && out.length) break;
      out.push(c);
      cum = next;
    } else {
      if (next > limit) break;
      out.push(c);
      cum = next;
    }
  }
  return out;
}

/** The members that survive a top/bottom filter among `group`. */
export function getRankedCandidates(
  f: Extract<WarPivotGridFilter, { type: 'topN' | 'topPercent' | 'topSum' }>,
  group: readonly PivotCandidate[],
): PivotCandidate[] {
  const direction = f.direction ?? 'top';
  const eligible = group.filter(
    (c) => typeof c.value === 'number' && !Number.isNaN(c.value),
  );
  if (f.type === 'topSum') return getTopSumCandidates(f, eligible, direction);
  let count: number;
  if (f.type === 'topN') count = Math.floor(f.count);
  else {
    const round = f.rounding ?? 'round';
    const exact = (f.percent / 100) * eligible.length;
    count = Math[round](exact);
    count = Math.max(count, f.minCount ?? 0);
  }
  const sorted = [...eligible].sort(createRankComparator(direction));
  if (f.type === 'topN' && f.tiePolicy === 'includeTies' && count > 0) {
    const cut = sorted[Math.min(count, sorted.length) - 1];
    return sorted.filter((c) =>
      direction === 'top'
        ? (c.value as number) >= (cut?.value as number)
        : (c.value as number) <= (cut?.value as number),
    );
  }
  return sorted.slice(0, count);
}
