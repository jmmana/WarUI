// Configuration warnings and interaction modes.
import { conflicts, experimentalUse } from './bar-chart-warnings.js';
import { modeFor, modeNames, runMode, type InteractionContext } from './bar-chart-modes.js';
import { getDirection } from './bar-chart-series-style.js';
import { getSelectionKey, setHoveredBar } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Re-renders when the device ratio changes, for example between monitors. */
export function syncRatioWatch(chart: BarChartHost): void {
  chart.ratioQuery?.removeEventListener('change', chart.ratioWatch);
  const dpr = globalThis.devicePixelRatio;
  if (!dpr || !globalThis.matchMedia) return;
  chart.ratioQuery = globalThis.matchMedia(`(resolution: ${dpr}dppx)`);
  chart.ratioQuery.addEventListener('change', chart.ratioWatch);
}

/** Resolves the warnings of the chart. */
export function resolveWarnings(chart: BarChartHost): void {
  const used = new Set<string>();
  const both = new Set<string>();
  if (chart.barRadius !== undefined) {
    used.add('barRadius');
    if (chart.cornerRadius && chart.cornerRadius !== chart.barRadius)
      both.add('barRadius');
  }
  const found = [
    ...conflicts({
      layout: chart.layout,
      stacked: chart.stacked,
      valueAxis: chart.valueAxis,
      barPadding: chart.barPadding,
      label: chart.label,
      ariaLabelledby: chart.getAttribute('aria-labelledby') ?? undefined,
      seriesAxes: (chart.series ?? []).map((item, i) => ({
        label: item.label ?? String(item.key ?? i),
        stack: item.stack,
        axis: item.valueAxisId,
      })),
      axisIds: (chart.valueAxes ?? []).map((a) => a.id),
      layoutIssues: chart.layoutIssues,
    }),
    ...chart.tracker.check(used, both, chart.silenceDeprecations),
    ...experimentalUse(
      [
        chart.transforms?.length ? 'transforms' : '',
        chart.remote ? 'remote' : '',
        chart.valueAxis?.domainMode ? 'valueAxis.domainMode' : '',
        chart.valueAxis?.breaks?.length ? 'valueAxis.breaks' : '',
      ].filter(Boolean),
      chart.experimental,
    ),
  ];
  const level = chart.warningLevel ?? 'warn';
  const fresh = chart.hub.update(found, {
    level,
    suppress: chart.suppressWarnings,
    onWarning: chart.onWarning,
  });
  for (const warning of fresh) chart.emit('warning', warning);
}

/** Runs the configured modes at a plot position, for the pointer or the keyboard. */
export function applyMode(chart: BarChartHost, position: { x: number; y: number } | undefined, source: 'pointer' | 'keyboard'): void {
  const names = modeNames(chart.interaction?.mode, chart.tooltipOptions?.mode);
  if (!names.hover && !names.tooltip) return;
  const context: InteractionContext = {
    pointer: position,
    source,
    intersect: chart.interaction?.intersect === true,
    horizontal: getDirection(chart) === 'horizontal',
    plot: chart.plotBox,
    shapes: chart.shapes.map((shape) => ({
      key: getSelectionKey(chart, shape),
      category: shape.category,
      series: shape.series,
      value: shape.value,
      x: shape.x,
      y: shape.y,
      width: shape.width,
      height: shape.height,
    })),
  };
  const run = (name: string | undefined) => {
    const fn = modeFor(name);
    if (name && !fn) emitModeWarning(chart, name, 'unknown mode');
    return fn
      ? runMode(fn, context, (value) =>
          emitModeWarning(chart, name!,
            `returned ${typeof value === 'string' || typeof value === 'number' ? String(value) : 'an invalid value'}`,
          ),
        )
      : [];
  };
  const hover = run(names.hover);
  const tooltip = names.tooltip === names.hover ? hover : run(names.tooltip);
  chart.modeKeys = new Set(hover);
  chart.tooltipKeys = tooltip;
  const first = chart.shapes.find(
    (s) => getSelectionKey(chart, s) === (tooltip[0] ?? hover[0]),
  );
  setHoveredBar(chart, first?.id);
  chart.requestUpdate();
}

/** Warns once about a series whose layout role cannot be honoured. */
export function emitRoleWarning(chart: BarChartHost, series: string, why: string): void {
  const tag = `role:${series}:${why}`;
  if (chart.modeWarned.has(tag)) return;
  chart.modeWarned.add(tag);
  chart.emit('warning', {
    code: 'BARC-W010',
    message: `Series "${series}": ${why}.`,
    level: 'warn',
  });
}

/** Reports the mode warning of the chart. */
export function emitModeWarning(chart: BarChartHost, mode: string, why: string): void {
  const tag = `${mode}:${why}`;
  if (chart.modeWarned.has(tag)) return;
  chart.modeWarned.add(tag);
  const warning = {
    code: 'BARC-W009',
    message: `Interaction mode "${mode}": ${why}. It was treated as an empty result.`,
    level: 'warn',
  };
  chart.emit('warning', warning);
}
