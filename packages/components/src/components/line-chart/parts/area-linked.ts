import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';

/** The series a link ends on; undefined for a missing id or a circle. */
function getLinkTarget(
  series: readonly ResolvedSeries[],
  from: ResolvedSeries,
): ResolvedSeries | undefined {
  const seen = new Set([from.id]);
  let at = from;
  while (at.linkedTo !== undefined) {
    const next = series.find((s) => s.id === at.linkedTo);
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
    if (child.linkedTo === undefined || child.isJoined || !child.bands.length)
      continue;
    child.isJoined = true;
    const target = getLinkTarget(series, child);
    if (!target) {
      // A circle is ignored; a missing id is worth telling.
      if (!series.some((s) => s.id === child.linkedTo))
        issues.push({
          code: 'missing-link',
          message: `Series "${child.id}" is linked to "${child.linkedTo}", which does not exist.`,
        });
      continue;
    }
    const color = child.explicitColor ?? target.color;
    child.color = color;
    if (!isGrouped) continue;
    target.bands = [
      ...target.bands,
      ...child.bands.map((b) => ({ ...b, color: b.color ?? color })),
    ];
    child.isLinked = true;
    child.visible = false;
  }
}
