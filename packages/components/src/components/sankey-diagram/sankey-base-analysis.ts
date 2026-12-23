import type { WarSankeyDiagramMetric, WarSankeyDiagramLink, WarSankeyDiagramUsage } from './sankey-types.js';
import { countCrossings } from './sankey-layout.js';
import { getSankeyHost } from './sankey-host.js';
import { SankeyBaseMarks } from './sankey-base-marks.js';

/** Metrics, paths, sensitivity and summary of the sankey diagram. */
export abstract class SankeyBaseAnalysis extends SankeyBaseMarks {
  // Analysis

  getMetrics(): WarSankeyDiagramMetric[] {
    const host = getSankeyHost(this);
    return this.marks.map((m) => host.metricOf(m.key));
  }


  /** Links into a node (or all links) from the largest. */
  getTopContributors(key?: string, count = 5): WarSankeyDiagramLink[] {
    const host = getSankeyHost(this);
    return host.links
      .filter((l) => !key || l.target === key)
      .sort((a, b) => b.value - a.value)
      .slice(0, count)
      .map((l) => ({ ...l }));
  }


  /** The node that keeps the smallest share of what comes in. */
  getBottleneck(): WarSankeyDiagramMetric | undefined {
    return this.getMetrics()
      .filter((m) => m.loss > 0 && m.incoming > 0 && m.outgoing > 0)
      .sort((a, b) => b.loss / b.incoming - a.loss / a.incoming)[0];
  }


  /** Links whose value is more than `spread` deviations from the mean. */
  getAnomalies(spread = 1.4): string[] {
    const host = getSankeyHost(this);
    const values = host.links.map((l) => l.value);
    if (values.length < 4) return [];
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(
      values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length,
    );
    return host.links
      .filter((l) => sd > 0 && Math.abs(l.value - mean) > spread * sd)
      .map((l) => l.id);
  }


  /** How the nodes downstream of a link change if its value changes by `percent`. */
  sensitivity(
    linkId: string,
    percent: number,
  ): { key: string; label: string; change: number }[] {
    const host = getSankeyHost(this);
    const link = host.links.find((l) => l.id === linkId);
    if (!link) return [];
    const changes = new Map<string, number>();
    const spread = (key: string, delta: number, seen: Set<string>) => {
      changes.set(key, (changes.get(key) ?? 0) + delta);
      if (seen.has(key)) return;
      seen.add(key);
      const outs = host.links.filter((l) => l.source === key);
      const total = outs.reduce((s, l) => s + l.value, 0);
      for (const o of outs)
        spread(o.target, total ? (delta * o.value) / total : 0, seen);
    };
    spread(link.target, link.value * (percent / 100), new Set([link.source]));
    return [...changes].map(([key, change]) => ({
      key,
      label: host.nameOf(key),
      change: Math.round(change * 100) / 100,
    }));
  }


  /** Number of different routes from one node to another. */
  countPaths(from: string, to: string): number {
    const host = getSankeyHost(this);
    const memo = new Map<string, number>();
    const go = (key: string, trail: Set<string>): number => {
      if (key === to) return 1;
      if (memo.has(key)) return memo.get(key)!;
      let n = 0;
      for (const l of host.links)
        if (l.source === key && !trail.has(l.target))
          n += go(l.target, new Set([...trail, key]));
      memo.set(key, n);
      return n;
    };
    return go(from, new Set());
  }


  /** Totals of the node values per group. */
  getGroupTotals(): Record<string, number> {
    const totals: Record<string, number> = {};
    for (const m of this.marks)
      totals[m.series ?? 'none'] = (totals[m.series ?? 'none'] ?? 0) + m.value;
    return totals;
  }


  /** A few sentences about the biggest flow and the biggest loss. */
  getSummary(): string {
    const host = getSankeyHost(this);
    const top = this.getTopContributors(undefined, 1)[0];
    const total = host.links
      .filter((l) => !host.links.some((o) => o.target === l.source))
      .reduce((s, l) => s + l.value, 0);
    const loss = this.getBottleneck();
    return [
      `${this.countText(this.marks.length)} and ${host.links.length} links carry ${this.formatValue(total)} in total.`,
      top
        ? `The largest flow is ${host.nameOf(top.source)} to ${host.nameOf(top.target)}, ${this.formatValue(top.value)}.`
        : '',
      loss
        ? `${loss.label} loses ${this.formatValue(loss.loss)} (${this.formatPercent((loss.loss / loss.incoming) * 100, 0)} of what enters it).`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  }


  /** Number of ribbon pairs that cross in the current layout. */
  getCrossings(): number {
    const host = getSankeyHost(this);
    return host.layout ? countCrossings(host.layout) : 0;
  }


  /** Where every node and link was placed, in pixels. */
  getLayout(): {
    nodes: { key: string; layer: number; u: number; v: number; size: number }[];
    links: { id: string; width: number }[];
  } {
    const host = getSankeyHost(this);
    return {
      nodes: (host.layout?.nodes ?? []).map(({ key, layer, u, v, size }) => ({
        key,
        layer,
        u: Math.round(u),
        v: Math.round(v),
        size: Math.round(size * 10) / 10,
      })),
      links: (host.layout?.links ?? []).map((l) => ({
        id: l.id,
        width: Math.round(l.width * 10) / 10,
      })),
    };
  }


  getUsage(): WarSankeyDiagramUsage {
    const host = getSankeyHost(this);
    return { ...host.usage };
  }
}
