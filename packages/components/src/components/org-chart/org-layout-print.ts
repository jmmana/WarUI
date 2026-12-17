import type { WarOrgChartNode } from './org-tree.js';

import type { WarOrgChartPlaced, WarOrgChartOrientation } from './org-layout-tree.js';

/** Executes connectorPath. */
export function connectorPath(
  from: WarOrgChartPlaced,
  to: WarOrgChartPlaced,
  style: 'elbow' | 'straight' | 'curve',
  orientation: WarOrgChartOrientation,
  rtl: boolean,
): string {
  const vertical = orientation === 'top-down' || orientation === 'bottom-up';
  const f = (n: number) => Math.round(n * 10) / 10;
  if (to.stacked) {
    const ax = rtl ? from.x + from.width - 12 : from.x + 12;
    const bx = rtl ? to.x + to.width : to.x;
    const cy = to.y + to.height / 2;
    return `M${f(ax)} ${f(from.y + from.height)}V${f(cy)}H${f(bx)}`;
  }
  let a: [number, number];
  let b: [number, number];
  if (vertical) {
    const down = to.y > from.y;
    a = [from.x + from.width / 2, down ? from.y + from.height : from.y];
    b = [to.x + to.width / 2, down ? to.y : to.y + to.height];
  } else {
    const right = to.x > from.x;
    a = [right ? from.x + from.width : from.x, from.y + from.height / 2];
    b = [right ? to.x : to.x + to.width, to.y + to.height / 2];
  }
  const [ax, ay] = a.map(f) as [number, number];
  const [bx, by] = b.map(f) as [number, number];
  if (style === 'straight') return `M${ax} ${ay}L${bx} ${by}`;
  if (vertical) {
    const mid = f((ay + by) / 2);
    return style === 'curve'
      ? `M${ax} ${ay}C${ax} ${mid} ${bx} ${mid} ${bx} ${by}`
      : `M${ax} ${ay}V${mid}H${bx}V${by}`;
  }
  const mid = f((ax + bx) / 2);
  return style === 'curve'
    ? `M${ax} ${ay}C${mid} ${ay} ${mid} ${by} ${bx} ${by}`
    : `M${ax} ${ay}H${mid}V${by}H${bx}`;
}

export type WarOrgChartPaper = 'a4' | 'a3' | 'letter' | 'legal';

/** Paper sizes in CSS pixels at 96 dpi, portrait. */
const PAPER: Record<WarOrgChartPaper, [number, number]> = {
  a4: [794, 1123],
  a3: [1123, 1587],
  letter: [816, 1056],
  legal: [816, 1344],
};

export interface WarOrgChartPage {
  column: number;
  row: number;
  /** Chart area printed on this page. */
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Splits a chart of `width` by `height` pixels over pages. Neighbouring pages
 * overlap by `overlap` pixels so a printed poster can be aligned; with
 * `fit` the whole chart goes on one page.
 */
export function printPages(
  chart: { width: number; height: number },
  options: {
    paper?: WarOrgChartPaper;
    landscape?: boolean;
    margin?: number;
    overlap?: number;
    fit?: boolean;
  } = {},
): WarOrgChartPage[] {
  const [short, long] = PAPER[options.paper ?? 'a4'];
  const margin = options.margin ?? 24;
  const overlap = options.overlap ?? 16;
  const pageWidth = (options.landscape === false ? short : long) - margin * 2;
  const pageHeight = (options.landscape === false ? long : short) - margin * 2;
  if (options.fit)
    return [
      {
        column: 0,
        row: 0,
        x: 0,
        y: 0,
        width: chart.width,
        height: chart.height,
      },
    ];
  const stepX = Math.max(1, pageWidth - overlap);
  const stepY = Math.max(1, pageHeight - overlap);
  const columns = Math.max(1, Math.ceil((chart.width - overlap) / stepX));
  const rows = Math.max(1, Math.ceil((chart.height - overlap) / stepY));
  const pages: WarOrgChartPage[] = [];
  for (let row = 0; row < rows; row += 1)
    for (let column = 0; column < columns; column += 1)
      pages.push({
        column,
        row,
        x: column * stepX,
        y: row * stepY,
        width: Math.min(pageWidth, chart.width - column * stepX),
        height: Math.min(pageHeight, chart.height - row * stepY),
      });
  return pages;
}

/**
 * Size of a node for its labels: vertical writing swaps the axes, and taller
 * line heights add room so text is never clipped.
 */
export function warOrgChartLabelBox(
  lines: string[],
  mode: 'horizontal' | 'vertical',
  lineHeight: number,
  base: { width: number; height: number },
  maxLines = 4,
): { width: number; height: number } {
  const factor = Math.max(1, lineHeight);
  const shown = Math.max(1, Math.min(lines.length, maxLines));
  const longest = Math.max(...lines.slice(0, shown).map((l) => l.length), 1);
  if (mode === 'vertical')
    return {
      width: Math.max(Math.min(base.width, 80), shown * 14 * factor + 22),
      height: Math.min(260, Math.max(base.height, longest * 7 + 24)),
    };
  return {
    width: base.width,
    height: Math.max(base.height, shown * 14 * factor + 20),
  };
}
