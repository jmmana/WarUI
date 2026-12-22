import type { LineChartHost } from '../line-chart-host.js';
import { lineChartNearest } from '../line-chart-markers.js';
import { applySelectionClear, togglePoint } from '../line-chart-selection.js';

/** Svg point for the line chart. */
function getSvgPoint(
  chart: LineChartHost,
  clientX: number,
  clientY: number,
  svgEl: SVGSVGElement,
): { x: number; y: number } {
  const box = svgEl.getBoundingClientRect();
  const k = box.width ? chart.chartWidth / box.width : 1;
  return { x: (clientX - box.left) * k, y: (clientY - box.top) * k };
}

/** On click for the line chart. */
export function handleClick(chart: LineChartHost, event: MouseEvent): void {
  const mode = chart.markers?.selection;
  if (!mode || mode === 'none') return;
  const pt = getSvgPoint(
    chart,
    event.clientX,
    event.clientY,
    event.currentTarget as unknown as SVGSVGElement,
  );
  const hit = lineChartNearest(
    chart.markPos,
    pt.x,
    pt.y,
    chart.markers?.hitRadius ?? 12,
  );
  if (hit) togglePoint(chart, hit.seriesId, hit.index);
  else if (mode === 'single') applySelectionClear(chart);
}

/** Announce for the line chart. */
function emitAnnouncement(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  const s = chart.resolved.series.find((x) => x.id === seriesId);
  const p = s?.points[index];
  if (!s || !p) return;
  chart.announcement = `${s.name}, ${p.category}: ${p.value ?? ''}`;
}

/** Index at for the line chart. */
function getIndexAt(
  chart: LineChartHost,
  clientX: number,
  svgEl: SVGSVGElement,
): number | undefined {
  const n = chart.resolved.categories.length;
  if (!n) return undefined;
  const box = svgEl.getBoundingClientRect();
  const scale = box.width ? chart.chartWidth / box.width : 1;
  const x = (clientX - box.left) * scale - chart.plot.left;
  const edge = chart.xAxis?.placement === 'edge';
  const i =
    edge && n > 1
      ? Math.round((x / chart.plot.width) * (n - 1))
      : Math.floor((x / chart.plot.width) * n);
  return Math.max(0, Math.min(n - 1, i));
}

/** On move for the line chart. */
export function handleMove(chart: LineChartHost, event: PointerEvent): void {
  if (chart.tooltipMode === 'none') return;
  const mk = chart.markers;
  if (mk && (mk.hitRadius !== undefined || mk.snap === false)) {
    const pt = getSvgPoint(
      chart,
      event.clientX,
      event.clientY,
      event.currentTarget as unknown as SVGSVGElement,
    );
    const hit = lineChartNearest(
      chart.markPos,
      pt.x,
      pt.y,
      mk.snap === false ? (mk.hitRadius ?? 8) : undefined,
    );
    chart.active = hit?.index;
    return;
  }
  chart.active =
    getIndexAt(
      chart,
      event.clientX,
      event.currentTarget as unknown as SVGSVGElement,
    ) ?? undefined;
}

/** On key for the line chart. */
export function handleKey(chart: LineChartHost, event: KeyboardEvent): void {
  if (!chart.keyboard) return;
  const n = chart.resolved.categories.length;
  if (!n) return;
  const rtl = chart.direction === 'rtl';
  const cur = chart.active ?? -1;
  let next: number | undefined;
  if (event.key === 'ArrowRight') next = Math.min(n - 1, cur + (rtl ? -1 : 1));
  else if (event.key === 'ArrowLeft')
    next = Math.max(0, (cur < 0 ? n : cur) + (rtl ? 1 : -1));
  else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    const vis = chart.resolved.series.filter((x) => x.visible);
    if (!vis.length) return;
    const at = vis.findIndex((x) => x.id === chart.keySeries);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const pick = vis[(at + step + vis.length * 2) % vis.length]!;
    chart.keySeries = pick.id;
    event.preventDefault();
    if (chart.active === undefined) chart.active = 0;
    emitAnnouncement(chart, pick.id, chart.active);
    return;
  } else if (event.key === 'Enter' || event.key === ' ') {
    const sid =
      chart.keySeries ?? chart.resolved.series.find((x) => x.visible)?.id;
    if (sid && chart.active !== undefined && chart.markers?.selection) {
      event.preventDefault();
      togglePoint(chart, sid, chart.active);
    }
    return;
  } else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = n - 1;
  else if (event.key === 'Escape') {
    chart.active = undefined;
    return;
  } else return;
  event.preventDefault();
  chart.active = Math.max(0, Math.min(n - 1, next));
  chart.keySeries ??= chart.resolved.series.find((x) => x.visible)?.id;
  if (chart.keySeries) emitAnnouncement(chart, chart.keySeries, chart.active);
}
