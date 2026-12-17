import type { LineChartHost } from './line-chart-host.js';
import type { ResolvedSeries } from './line-chart-core.js';
import { type TemplateResult, nothing, svg } from 'lit';
import { lineChartNearest, lineChartPointKey } from './line-chart-markers.js';

/** Shows the shared tooltip at a category index, or hides it. */
export function setActive(
  chart: LineChartHost,
  index: number | undefined,
): void {
  chart.active = index;
}

/** Render hover for the line chart. */
export function renderHover(
  chart: LineChartHost,
  s: ResolvedSeries,
  x: number,
  y: number,
  index: number,
): TemplateResult {
  const h = s.markers.hover ?? {};
  const r = (h.size ?? 10) / 2;
  const focus = chart.keySeries === s.id;
  return svg`${h.halo ? svg`<circle class="halo" cx=${x} cy=${y} r=${r + h.halo} fill=${h.fill ?? s.color} opacity="0.25"></circle>` : nothing}<circle class="marker active-marker ${focus ? 'focus-marker' : ''}" data-series=${s.id} data-index=${index} cx=${x} cy=${y} r=${r} fill=${h.fill ?? s.color} stroke=${h.stroke ?? nothing} stroke-width=${h.strokeWidth ?? nothing}></circle>`;
}

/** Selected points as `{ seriesId, index }`. */
export function getSelectedPoints(
  chart: LineChartHost,
): { seriesId: string; index: number }[] {
  return [...chart.selectedKeys].map((k) => {
    const at = k.lastIndexOf('|');
    return { seriesId: k.slice(0, at), index: Number(k.slice(at + 1)) };
  });
}

/** Set selection for the line chart. */
export function setSelection(chart: LineChartHost, next: Set<string>): void {
  chart.selectedKeys = next;
  chart.emit('selection-change', { points: getSelectedPoints(chart) });
}

/** Selects a point; `single` mode replaces the selection, `multiple` adds to it. */
export function applyPointSelect(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  const mode = chart.markers?.selection ?? 'single';
  if (mode === 'none') return;
  const key = lineChartPointKey(seriesId, index);
  const next =
    mode === 'multiple' ? new Set(chart.selectedKeys) : new Set<string>();
  next.add(key);
  setSelection(chart, next);
}

/** Deselect point for the line chart. */
export function applyPointDeselect(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  const next = new Set(chart.selectedKeys);
  if (next.delete(lineChartPointKey(seriesId, index)))
    setSelection(chart, next);
}

/** Clear selection for the line chart. */
export function applySelectionClear(chart: LineChartHost): void {
  if (chart.selectedKeys.size) setSelection(chart, new Set());
}

/** Toggle point for the line chart. */
export function togglePoint(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  if (chart.selectedKeys.has(lineChartPointKey(seriesId, index)))
    applyPointDeselect(chart, seriesId, index);
  else applyPointSelect(chart, seriesId, index);
}

/** Svg point for the line chart. */
export function getSvgPoint(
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
export function emitAnnouncement(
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
export function getIndexAt(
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

/** On leave for the line chart. */
export function handleLeave(chart: LineChartHost): void {
  chart.keySeries = undefined;
  chart.active = undefined;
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
