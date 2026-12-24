import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';

const joined = new WeakSet<ResolvedSeries>();

/** The series a link ends on; undefined for a missing id or a circle. */
function getLinkTarget(
  series: readonly ResolvedSeries[],
  from: ResolvedSeries,
): ResolvedSeries | undefined {
  const seen = new Set([from.id]);
  let at = from;
  while (at.def?.linkedTo !== undefined) {
    const next = series.find((s) => s.id === at.def!.linkedTo);
    if (!next || seen.has(next.id)) return undefined;
    seen.add(next.id);
    at = next;
  }
  return at;
}

/**
 * Joins each band series with `linkedTo` to its line: it takes the colour and,
 * unless `legend.groupLinked` is false, the line draws the band as its own.
 * Safe to call again on the same resolved series.
 */
export function applyLinkedBands(chart: LineChartHost): void {
  const { series, issues } = chart.resolved;
  const legend = chart.legend;
  const isGrouped = typeof legend !== 'object' || legend.groupLinked !== false;
  for (const child of series) {
    const id = child.def?.linkedTo;
    if (id === undefined || joined.has(child) || !child.bands.length) continue;
    joined.add(child);
    const target = getLinkTarget(series, child);
    if (!target) {
      // A circle is ignored; a missing id is worth telling.
      if (!series.some((s) => s.id === id))
        issues.push({
          code: 'missing-link',
          message: `Series "${child.id}" is linked to "${id}", which does not exist.`,
        });
      continue;
    }
    const color = child.explicitColor ?? target.color;
    child.color = color;
    if (!isGrouped) {
      child.explicitColor = color;
      continue;
    }
    target.bands = [
      ...target.bands,
      ...child.bands.map((b) => ({
        ...b,
        color: b.color ?? color,
        isLinked: true,
      })),
    ];
    child.isLinked = true;
    child.visible = false;
  }
}
