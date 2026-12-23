/** The draggable start of an area or band limited with `xRange`. */
import type { LineXRange } from '../line-chart-fill-types.js';
import type { LineChartHost } from '../line-chart-host.js';

const SVG = 'http://www.w3.org/2000/svg';
/** Where the user left each start, by series; the option stays untouched. */
const moved = new WeakMap<object, Map<string, number>>();
/** The pixel of each category, as last drawn. */
const scales = new WeakMap<object, (index: number) => number>();

/** The range of one fill, starting where the user left its handle. */
export function applyMovedStart(
  chart: object,
  id: string,
  range: LineXRange | undefined,
  categories: readonly string[],
  xAt: (index: number) => number,
): LineXRange | undefined {
  scales.set(chart, xAt);
  const index = moved.get(chart)?.get(id);
  return range && index !== undefined ? [categories[index]!, range[1]] : range;
}

function setStart(chart: LineChartHost, id: string, index: number): void {
  const last = chart.resolved.categories.length - 1;
  const all = moved.get(chart) ?? new Map<string, number>();
  moved.set(chart, all.set(id, Math.max(0, Math.min(last, index))));
  chart.requestUpdate('linePart', 0);
}

/** A slider for the keyboard and the pointer at the start of one range. */
function createHandle(chart: LineChartHost, id: string): SVGGElement {
  const doc = chart.shadowRoot!.ownerDocument;
  const handle = doc.createElementNS(SVG, 'g');
  for (const [name, value] of [
    ['class', 'range-handle'],
    ['part', 'range-handle'],
    ['data-series', id],
    ['role', 'slider'],
    ['tabindex', '0'],
    ['style', 'cursor:ew-resize;touch-action:none'],
  ] as const)
    handle.setAttribute(name, value);
  const line = doc.createElementNS(SVG, 'rect');
  line.setAttribute('width', '6');
  line.setAttribute('rx', '3');
  line.setAttribute('style', 'fill:currentColor;fill-opacity:0.6');
  handle.append(line);
  const current = () => Number(handle.getAttribute('aria-valuenow'));
  handle.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
    const last = chart.resolved.categories.length - 1;
    const to =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? last
          : e.key in step
            ? current() + step[e.key as keyof typeof step]
            : undefined;
    if (to === undefined) return;
    // The arrows move the handle, not the focused point of the chart.
    e.preventDefault();
    e.stopPropagation();
    setStart(chart, id, to);
  });
  handle.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    handle.setPointerCapture?.(e.pointerId);
  });
  handle.addEventListener('pointermove', (e) => {
    if (!handle.hasPointerCapture?.(e.pointerId)) return;
    const svg = handle.ownerSVGElement!;
    const box = svg.getBoundingClientRect();
    const x = (e.clientX - box.left) * (svg.viewBox.baseVal.width / box.width);
    const xAt = scales.get(chart)!;
    const gaps = chart.resolved.categories.map((_, i) => Math.abs(xAt(i) - x));
    setStart(chart, id, gaps.indexOf(Math.min(...gaps)));
  });
  return handle;
}

/** After each render: one handle per visible series that has a range start. */
export function applyRangeHandles(chart: LineChartHost): void {
  const root = chart.shadowRoot!;
  const svg = root.querySelector('svg[part="svg"]');
  if (!svg) return;
  const { categories, series } = chart.resolved;
  const wanted = new Set<Element>();
  for (const s of series) {
    const range = s.area?.xRange ?? s.bands.find((b) => b.xRange)?.xRange;
    if (!s.visible || !range || range[0] === null) continue;
    const index =
      moved.get(chart)?.get(s.id) ??
      categories.findIndex((c) => String(c) === String(range[0]));
    if (index < 0) continue;
    let handle = svg.querySelector(`.range-handle[data-series="${s.id}"]`);
    if (!handle) handle = createHandle(chart, s.id);
    const { top, height } = chart.plotBox;
    const x = scales.get(chart)!(index);
    const text = String(categories[index]);
    handle.setAttribute('aria-label', s.name);
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', String(categories.length - 1));
    handle.setAttribute('aria-valuenow', String(index));
    handle.setAttribute('aria-valuetext', text);
    const line = handle.firstElementChild!;
    line.setAttribute('x', String(x - 3));
    line.setAttribute('y', String(top));
    line.setAttribute('height', String(height));
    svg.append(handle);
    wanted.add(handle);
  }
  for (const old of svg.querySelectorAll('.range-handle'))
    if (!wanted.has(old)) old.remove();
}
