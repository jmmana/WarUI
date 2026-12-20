import {
  applyLinkPull,
  updateColumnSpacing,
} from './sankey-relax.js';
import type {
  SankeyLinkInput,
  SankeyNodeLayout,
  SankeyOptions,
} from './sankey-layout.js';

/** Links, columns and flags the relaxation passes read. */
export interface SankeyRelaxInput {
  nodes: Map<string, SankeyNodeLayout>;
  columns: SankeyNodeLayout[][];
  forward: Map<string, SankeyLinkInput[]>;
  flow: SankeyLinkInput[];
  back: Set<string>;
  layers: number;
  o: SankeyOptions;
}

/** Relaxes the columns back and forth to cut crossings. */
export function applySankeyRelaxation(input: SankeyRelaxInput): void {
  const { nodes, columns, forward, flow, back, layers, o } = input;
  const byTarget = new Map<string, SankeyLinkInput[]>();
  for (const l of flow)
    byTarget.set(l.target, [...(byTarget.get(l.target) ?? []), l]);
  for (const column of columns) updateColumnSpacing(column, o);
  for (let i = 0; i < o.iterations; i++) {
    const alpha = 0.99 ** i;
    for (let c = layers - 2; c >= 0; c--) {
      for (const n of columns[c]!)
        applyLinkPull(
          nodes,
          n,
          forward.get(n.key)?.filter((l) => !back.has(l.id)) ?? [],
          'target',
          alpha,
        );
      updateColumnSpacing(columns[c]!, o);
    }
    for (let c = 1; c < layers; c++) {
      for (const n of columns[c]!)
        applyLinkPull(nodes, n, byTarget.get(n.key) ?? [], 'source', alpha);
      updateColumnSpacing(columns[c]!, o);
    }
  }
}
