import { ChartBinding, chartDataOf, chartTypeReason, suggestChartType } from './pivot-chart.js';
import type { WarPivotGridChartData, WarPivotGridChartDataOptions, WarPivotGridChartPoint } from './pivot-chart.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { createElementAdapter } from './pivot-grid-render.js';
import type { WarPivotGridChartBindSpec } from './pivot-grid-state-types.js';

/** Emits the data change and applies the suggested chart type when allowed. */
function applyChartData(host: PivotGridHost, binding: ChartBinding, data: WarPivotGridChartData): void {
  host.emit('chart-data-change', { data });
  if (
    host.chartTypeOptions?.autoSuggest &&
    !host.chartTypeManual &&
    host.chartTypeValue !== suggestChartType(data)
  ) {
    const t = suggestChartType(data);
    if (host.getChartTypeStatus().find((s) => s.type === t)?.allowed) {
      host.chartTypeValue = t;
      binding.setType(t);
      host.emit('chart-type-change', { type: t, manual: false });
    }
  }
}

/** Executes bindChart for WarPivotGrid. */
export function syncBindChart(host: PivotGridHost, spec: WarPivotGridChartBindSpec): { dispose(): void; readonly binding: ChartBinding; } {
  const adapter = spec.adapter ?? createElementAdapter(spec.element);
  const listeners: {
    target: EventTarget;
    type: string;
    fn: EventListener;
  }[] = [];
  const initial =
    spec.chartType ??
    host.chartTypeValue ??
    (host.chartTypeOptions?.autoSuggest
      ? host.getSuggestedChartType()
      : 'bar');
  const onError = (error: unknown, op: string) =>
    host.emit('chart-error', { error: String(error), op });
  const binding = new ChartBinding(
    adapter,
    () => host.getChartData(spec.mapping),
    spec.debounceMs ?? 50,
    initial,
    onError,
    (data) => applyChartData(host, binding, data),
  );
  host.chartBindings.push({ binding, spec, listeners });
  const on = (type: string, fn: EventListener) => {
    host.addEventListener(type, fn);
    listeners.push({ target: host, type, fn });
  };
  if (host.chartTypeValue === undefined) host.chartTypeValue = initial;
  if ((spec.pointClickAction ?? 'select') !== 'none')
    adapter.onPointSelect?.((point) => host.onChartPoint(point, spec));
  if (spec.syncSelection)
    on('war-selection-change', () => {
      if (!host.syncing) host.highlightChartPoints();
    });
  return { binding, dispose: () => host.unbindChart(binding) };
}

/** Executes unbindChart for WarPivotGrid. */
export function closeUnbindChart(host: PivotGridHost, binding?: ChartBinding): void {
  const keep: typeof host.chartBindings = [];
  for (const b of host.chartBindings) {
    if (binding && b.binding !== binding) {
      keep.push(b);
      continue;
    }
    for (const l of b.listeners) l.target.removeEventListener(l.type, l.fn);
    b.listeners.length = 0;
    b.binding.dispose();
  }
  host.chartBindings = keep;
}

/** Executes getChartBindingStats for WarPivotGrid. */
export function getChartBindingStats(host: PivotGridHost): { bindings: number; listeners: number } {
  return {
    bindings: host.chartBindings.length,
    listeners: host.chartBindings.reduce((n, b) => n + b.listeners.length, 0),
  };
}

/** Executes highlightChartPoints for WarPivotGrid. */
export function handleHighlightChartPoints(host: PivotGridHost, points?: readonly WarPivotGridChartPoint[],): WarPivotGridChartPoint[] {
  const data = host.getChartData();
  const lis = host.chartTable?.lis ?? [];
  const chosen =
    points ??
    data.series
      .flatMap((s) => s.points)
      .filter((p) => {
        const li = lis[p.source.row];
        return (
          li !== undefined &&
          host.ranges.some(
            (g) =>
              li >= g.r1 &&
              li <= g.r2 &&
              p.source.column >= g.c1 &&
              p.source.column <= g.c2,
          )
        );
      });
  host.syncing = true;
  try {
    for (const b of host.chartBindings) b.binding.highlight(chosen);
  } finally {
    host.syncing = false;
  }
  return [...chosen];
}

/** Executes onChartPoint for WarPivotGrid. */
export function handleChartPoint(host: PivotGridHost, point: WarPivotGridChartPoint, spec: WarPivotGridChartBindSpec,): void {
  if (host.syncing) return;
  const li = host.chartTable?.lis[point.source.row];
  const detail = {
    point,
    cell: {
      rowPath: point.source.rowPath,
      columnPath: point.source.columnPath,
      row: li,
      column: point.source.column,
    },
  };
  host.emit('chart-point-select', detail);
  const action = spec.pointClickAction ?? 'select';
  if (action === 'drill') host.chartDrillDown(point.source.rowPath);
  else if (action === 'select' && li !== undefined) {
    host.syncing = true;
    try {
      host.selectCell(li, point.source.column, false, false);
    } finally {
      host.syncing = false;
    }
  }
}

/** Executes chartDrillDown for WarPivotGrid. */
export function handleChartDrillDown(host: PivotGridHost, path: readonly string[]): boolean {
  if (!path.length) return false;
  host.expandMember(path, 'rows');
  host.emit('chart-drill', { path });
  return true;
}

/** Executes getChartData for WarPivotGrid. */
export function getChartData(host: PivotGridHost, options: WarPivotGridChartDataOptions = {},): WarPivotGridChartData {
  const base = host.readTable({});
  host.chartTable = base;
  const table = host.shapeTable(base, {}, 'visible');
  return chartDataOf(table, table.fieldIds, {
    ...host.chartDataOptions,
    ...options,
  });
}

/** Executes getSuggestedChartType for WarPivotGrid. */
export function getSuggestedChartType(host: PivotGridHost): string {
  return suggestChartType(host.getChartData());
}

/** Computes chartType for WarPivotGrid. */
export function getChartType(host: PivotGridHost): string | undefined {
  return host.chartTypeValue;
}

/** Executes getChartTypeStatus for WarPivotGrid. */
export function getChartTypeStatus(host: PivotGridHost): { type: string; allowed: boolean; reason?: string }[] {
  const data = host.getChartData();
  const list = host.chartTypeOptions?.allowed ?? [
    'bar',
    'column',
    'line',
    'area',
    'pie',
    'scatter',
  ];
  const supported = host.chartBindings.flatMap((b) => [
    ...b.binding.adapter.supportedTypes,
  ]);
  return list.map((type) => {
    const reason =
      chartTypeReason(type, data) ??
      (supported.length && !supported.includes(type)
        ? 'The bound chart does not support host type.'
        : undefined);
    return reason
      ? { type, allowed: false, reason }
      : { type, allowed: true };
  });
}

/** Executes setChartType for WarPivotGrid. */
export function setChartType(host: PivotGridHost, type: string, manual = true): boolean {
  const status = host.getChartTypeStatus().find((s) => s.type === type);
  if (!status || !status.allowed) {
    host.emit('chart-type-rejected', {
      type,
      reason: status?.reason ?? 'Unknown chart type.',
    });
    return false;
  }
  if (host.chartTypeValue === type) return true;
  host.chartTypeValue = type;
  if (manual) host.chartTypeManual = true;
  for (const b of host.chartBindings) b.binding.setType(type);
  host.emit('chart-type-change', { type, manual });
  host.requestUpdate();
  return true;
}

/** Executes resetChartType for WarPivotGrid. */
export function handleResetChartType(host: PivotGridHost): void {
  host.chartTypeManual = false;
  if (host.chartTypeOptions?.autoSuggest)
    host.setChartType(host.getSuggestedChartType(), false);
}
