import type { LineChartHost } from '../line-chart-host.js';

export interface LineEmphasis {
  /** `false` turns the plot hover, the tap and `war-series-focus` off. */
  enabled?: boolean;
  /** Opacity of the fills that are not in focus. */
  dimOpacity?: number;
  /** Fill opacity of the series in focus. */
  activeOpacity?: number;
}

const wired = new WeakSet<LineChartHost>();
const told = new WeakMap<LineChartHost, string | null>();

/** The series under a pointer event of the plot, if it is over one. */
function getFocusedSeries(event: Event): string | null {
  const target = event.target as Element;
  if (!target.closest('svg[part="svg"]')) return null;
  const group = target.closest('[data-fill], g.series');
  return (
    group?.getAttribute('data-fill') ??
    group?.getAttribute('data-series') ??
    null
  );
}

/** Puts a series in focus while the mouse is over it; a tap switches it on and off. */
function setPlotListeners(chart: LineChartHost): void {
  const root = chart.shadowRoot;
  if (!root || wired.has(chart)) return;
  wired.add(chart);
  const isOff = () => !chart.emphasis || chart.emphasis.enabled === false;
  const isPlot = (e: Event) =>
    !!(e.target as Element).closest('svg[part="svg"]');
  root.addEventListener('pointerover', (e) => {
    if (isOff() || !isPlot(e)) return;
    if ((e as PointerEvent).pointerType === 'touch') return;
    chart.emphasized = getFocusedSeries(e) ?? undefined;
  });
  root.addEventListener('pointerout', (e) => {
    const next = (e as PointerEvent).relatedTarget as Element | null;
    if (isOff() || !isPlot(e) || next?.closest('svg[part="svg"]')) return;
    if ((e as PointerEvent).pointerType === 'touch') return;
    chart.emphasized = undefined;
  });
  root.addEventListener('pointerdown', (e) => {
    if (isOff() || !isPlot(e)) return;
    if ((e as PointerEvent).pointerType !== 'touch') return;
    const id = getFocusedSeries(e) ?? undefined;
    chart.emphasized = id === chart.emphasized ? undefined : id;
  });
}

/** Writes the chosen opacities on the fills; an empty style gives the originals back. */
function renderFillOpacity(chart: LineChartHost): void {
  const options =
    chart.emphasis?.enabled === false ? undefined : chart.emphasis;
  const focus = chart.emphasized;
  for (const group of chart.shadowRoot!.querySelectorAll<SVGGElement>(
    'g[data-fill]',
  )) {
    const isActive = group.getAttribute('data-fill') === focus;
    const dim = focus !== undefined && !isActive ? options?.dimOpacity : '';
    group.style.opacity = String(dim ?? '');
    for (const path of group.querySelectorAll<SVGPathElement>('path'))
      path.style.fillOpacity = String(
        (isActive ? options?.activeOpacity : '') ?? '',
      );
  }
}

/** After each render: listens to the plot, paints the focus and reports a new one. */
export function applyFillEmphasis(chart: LineChartHost): void {
  setPlotListeners(chart);
  renderFillOpacity(chart);
  if (!chart.emphasis || chart.emphasis.enabled === false) return;
  const id = chart.emphasized ?? null;
  if (id === (told.get(chart) ?? null)) return;
  told.set(chart, id);
  chart.emit('series-focus', { seriesId: id });
}
