/** What the fills tell people who cannot rely on their colours. */
import type { LineChartHost } from '../line-chart-host.js';
import { getCrossoverText } from './area-crossover.js';
import { applyFillFallback } from './area-fallback.js';
import { renderIntervalKeys } from './area-keys.js';

/** What the fills show, in sentences: baselines, pairs, ranges, crossings. */
function getSentences(chart: LineChartHost): string[] {
  const { series } = chart.resolved;
  const say = chart.localize.message.bind(chart.localize);
  const own = series.flatMap((s) => {
    if (!s.visible) return [];
    if (s.def?.type === 'range')
      return [say('lineChartRangeBand', { series: s.name })];
    const a = s.area;
    if (!a) return [];
    const target = series.find((t) => t.id === a.between && t.visible);
    if (target)
      return [
        say('lineChartShadedBetween', { series: s.name, target: target.name }),
      ];
    // A threshold has its own words at each point.
    return typeof a.baseline === 'number' && !a.threshold
      ? [say('lineChartFilledFrom', { series: s.name, value: a.baseline })]
      : [];
  });
  const crossed = getCrossoverText(chart).map((values) =>
    say('lineChartCrossings', values),
  );
  return [...own, ...crossed];
}

/** The sentences, in the text a screen reader finds next to the chart. */
function renderSummary(chart: LineChartHost): void {
  const root = chart.shadowRoot!;
  const text = getSentences(chart).join(' ');
  let summary = root.querySelector('.fill-summary');
  if (!text) return summary?.remove();
  if (!summary) {
    summary = root.ownerDocument.createElement('p');
    summary.className = 'sr-only fill-summary';
    root.append(summary);
  }
  if (summary.textContent !== text) summary.textContent = text;
}

/** After each render: the summary, the interval keys and the forced colours. */
export function applyFillAccess(chart: LineChartHost): void {
  renderSummary(chart);
  renderIntervalKeys(chart);
  applyFillFallback(chart);
}
