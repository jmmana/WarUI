import { renderSvgTitle } from '../../../base/svg-title.js';
import { svg, type SVGTemplateResult } from 'lit';
import type { WarChartMark } from '../../chart-kit/chart-types.js';
import type { Frame, WarScatterChart } from '../war-scatter-chart.js';

/** Renders the point counts as a grid of heat cells. */
export function renderHeat(host: WarScatterChart, marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
  const columns = host.heatCells;
  const size = (f.right - f.left) / columns;
  const cells = new Map<string, { i: number; j: number; count: number }>();
  for (const m of marks) {
    const i = Math.floor((f.x.to(m.x!) - f.left) / size);
    const j = Math.floor((f.y.to(m.y!) - f.top) / size);
    const cell = cells.get(`${i},${j}`) ?? { i, j, count: 0 };
    cell.count++;
    cells.set(`${i},${j}`, cell);
  }
  const max = Math.max(1, ...[...cells.values()].map((c) => c.count));
  return [...cells.values()].map(
    (c) =>
      svg`<rect part="cell" x=${f.left + c.i * size} y=${f.top + c.j * size} width=${size} height=${size} style="fill:var(--war-color-primary);opacity:${0.15 + (0.85 * c.count) / max}">${renderSvgTitle(c.count)}</rect>`,
  );
}

export function histograms(marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
  const bins = 16;
  const count = (
    pixel: (m: WarChartMark) => number,
    from: number,
    to: number,
  ) => {
    const out = new Array<number>(bins).fill(0);
    for (const m of marks) {
      const i = Math.floor(((pixel(m) - from) / (to - from)) * bins);
      out[Math.max(0, Math.min(bins - 1, i))]!++;
    }
    return out;
  };
  const xs = count((m) => f.x.to(m.x!), f.left, f.right);
  const ys = count((m) => f.y.to(m.y!), f.top, f.bottom);
  const w = (f.right - f.left) / bins;
  const h = (f.bottom - f.top) / bins;
  const style = 'fill:var(--war-color-primary);opacity:0.5';
  return [
    ...xs.map((n, i) => {
      const size = (n / Math.max(...xs)) * 28;
      return svg`<rect part="marginal" x=${f.left + i * w + 1} y=${f.top - 3 - size} width=${w - 2} height=${size} style=${style}></rect>`;
    }),
    ...ys.map((n, i) => {
      const size = (n / Math.max(...ys)) * 28;
      return svg`<rect part="marginal" x=${f.right + 3} y=${f.top + i * h + 1} width=${size} height=${h - 2} style=${style}></rect>`;
    }),
  ];
}

// Names published in 2.0.0.
export { renderHeat as heat };
