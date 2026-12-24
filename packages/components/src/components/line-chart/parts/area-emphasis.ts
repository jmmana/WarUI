import type { LineChartHost } from '../line-chart-host.js';

const original = new WeakMap<SVGPathElement, string>();
const wired = new WeakSet<LineChartHost>();
const told = new WeakMap<LineChartHost, string | null>();

/** The series drawn under the pointer: the hit layer covers the plot, so look through it. */
function getFocusedSeries(root: ShadowRoot, event: Event): string | null {
  const { clientX, clientY } = event as PointerEvent;
  // Fills over a canvas take no pointer, so they are asked where it is.
  for (const path of root.querySelectorAll<SVGPathElement>(
    '.above-layer [data-fill] path',
  )) {
    const matrix = path.getScreenCTM?.()?.inverse();
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix);
    if (matrix && path.isPointInFill(point))
      return path.closest('[data-fill]')!.getAttribute('data-fill');
  }
  const stack = root.elementsFromPoint?.(clientX, clientY) ?? [];
  for (const node of [...stack, event.target as Element]) {
    const group = node.closest('[data-fill], svg[part="svg"] g.series');
    const id =
      group?.getAttribute('data-fill') ?? group?.getAttribute('data-series');
    if (id) return id;
  }
  return null;
}

/** Puts a series in focus while the mouse is over it; a tap switches it on and off. */
function setPlotListeners(chart: LineChartHost): void {
  const root = chart.shadowRoot;
  if (!root || wired.has(chart)) return;
  wired.add(chart);
  const isOff = () => !chart.emphasis || chart.emphasis.enabled === false;
  const isPlot = (e: Event) =>
    !!(e.target as Element).closest('svg[part="svg"]');
  root.addEventListener('pointermove', (e) => {
    if (isOff() || !isPlot(e)) return;
    if ((e as PointerEvent).pointerType === 'touch') return;
    chart.emphasized = getFocusedSeries(root, e) ?? undefined;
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
    const id = getFocusedSeries(root, e) ?? undefined;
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
    for (const path of group.querySelectorAll<SVGPathElement>('path')) {
      // The opacity the fill was drawn with comes back when the focus leaves.
      const active = isActive ? options?.activeOpacity : undefined;
      if (active !== undefined) {
        if (!original.has(path)) original.set(path, path.style.fillOpacity);
        path.style.fillOpacity = String(active);
      } else if (original.has(path)) {
        path.style.fillOpacity = original.get(path)!;
        original.delete(path);
      }
    }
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
