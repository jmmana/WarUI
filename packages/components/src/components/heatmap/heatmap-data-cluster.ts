import { getPearson as pearson } from './heatmap-data-variants.js';

export type WarHeatmapLinkage = 'average' | 'single' | 'complete';

export interface WarHeatmapMerge {
  a: number;
  b: number;
  distance: number;
}

/** Agglomerative clustering; returns the leaf order and the merges. */
export function getCluster(
  vectors: (number | null)[][],
  linkage: WarHeatmapLinkage,
  distance: 'euclidean' | 'correlation',
): { order: number[]; merges: WarHeatmapMerge[] } {
  const clean = vectors.map((v) => v.map((n) => n ?? 0));
  const between = (i: number, j: number) =>
    distance === 'correlation'
      ? 1 - (pearson(clean[i]!, clean[j]!) ?? 0)
      : Math.hypot(...clean[i]!.map((v, k) => v - clean[j]![k]!));
  const groups = clean.map((_, i) => ({ id: i, leaves: [i] }));
  const merges: WarHeatmapMerge[] = [];
  while (groups.length > 1) {
    let best = { i: 0, j: 1, d: Infinity };
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++) {
        const all = groups[i]!.leaves.flatMap((a) =>
          groups[j]!.leaves.map((b) => between(a, b)),
        );
        const d =
          linkage === 'single'
            ? Math.min(...all)
            : linkage === 'complete'
              ? Math.max(...all)
              : all.reduce((s, n) => s + n, 0) / all.length;
        if (d < best.d) best = { i, j, d };
      }
    const a = groups[best.i]!;
    const b = groups[best.j]!;
    merges.push({ a: a.id, b: b.id, distance: best.d });
    groups.splice(best.j, 1);
    groups[best.i] = {
      id: clean.length + merges.length - 1,
      leaves: [...a.leaves, ...b.leaves],
    };
  }
  return { order: groups[0]?.leaves ?? [], merges };
}
