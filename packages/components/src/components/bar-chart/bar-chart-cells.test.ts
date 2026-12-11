import { afterEach, describe, expect, it } from 'vitest';
import { CellChartList } from './bar-chart-cells.js';

afterEach(() => document.body.replaceChildren());

const make = (extra: object = {}) => {
  const renders: { rowIndex: number; recycled: boolean }[] = [];
  const list = new CellChartList({
    rowCount: 20000,
    rowHeight: 30,
    height: 300,
    buffer: 2,
    values: (row) => [row % 7, (row * 3) % 11, row % 13],
    onCellChartRender: (info) =>
      renders.push({ rowIndex: info.rowIndex, recycled: info.recycled }),
    ...extra,
  });
  document.body.append(list.element);
  return { list, renders };
};
const scrollTo = (list: CellChartList, top: number) => {
  list.element.scrollTop = top;
  list.element.dispatchEvent(new Event('scroll'));
};

describe('cell charts at scale', () => {
  it('draws only the visible rows and the buffer', () => {
    const { list } = make();
    expect(list.live).toBeLessThanOrEqual(10 + 2 + 2 + 1);
    expect(list.renderCount).toBe(list.live);
  });
  it('the render count grows only with newly visible rows', () => {
    const { list } = make();
    const before = list.renderCount;
    scrollTo(list, 30 * 5);
    expect(list.renderCount - before).toBeLessThanOrEqual(5);
  });
  it('recycled cells show the data of their new row, never the previous one', () => {
    const { list, renders } = make();
    scrollTo(list, 30 * 10000);
    const [first, last] = list.range();
    const cells = [
      ...list.element.querySelectorAll<HTMLElement>(
        '[role="listitem"]:not([hidden])',
      ),
    ];
    expect(cells).toHaveLength(last - first + 1);
    for (const cell of cells) {
      const row = list.rowOf(cell);
      expect(row).toBeGreaterThanOrEqual(first);
      expect(row).toBeLessThanOrEqual(last);
      expect(cell.style.transform).toBe(`translateY(${row * 30}px)`);
      const bars = [...cell.querySelectorAll('rect')];
      expect(bars).toHaveLength(0);
    }
    expect(renders.some((r) => r.recycled)).toBe(true);
    expect(new Set(cells.map((c) => list.rowOf(c))).size).toBe(cells.length);
  });
  it('svg renderer draws one rect per value of the current row, after recycling', () => {
    const { list } = make({ params: { renderer: 'svg' } });
    scrollTo(list, 30 * 5000);
    for (const cell of list.element.querySelectorAll<HTMLElement>(
      '[role="listitem"]:not([hidden])',
    )) {
      const row = list.rowOf(cell);
      const heights = [...cell.querySelectorAll('rect')].map((r) =>
        Number(r.getAttribute('height')),
      );
      expect(heights).toHaveLength(3);
      const values = [row % 7, (row * 3) % 11, row % 13];
      const max = Math.max(1, ...values);
      heights.forEach((h, i) =>
        expect(h).toBeCloseTo((values[i]! / max) * 26, 5),
      );
    }
  });
  it('lazy false draws every row and recycle false creates new cells', () => {
    const eager = new CellChartList({
      rowCount: 50,
      rowHeight: 20,
      height: 100,
      values: () => [1],
      params: { lazy: false },
    });
    expect(eager.live).toBe(50);
    const { list, renders } = make({ params: { recycle: false } });
    scrollTo(list, 30 * 2000);
    expect(renders.every((r) => !r.recycled)).toBe(true);
  });
});
