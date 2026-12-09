// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = Record<string, unknown>;

beforeAll(() => {
  defineWarGrid();
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 500,
  });
});
afterEach(() => document.body.replaceChildren());

function mount() {
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = Array.from({ length: 100 }, (_, i) => ({
    id: `c${i}`,
    field: `c${i}`,
    width: 100,
    ...(i === 99 && { pinned: 'right' as const }),
  }));
  grid.rowData = [{ id: 1 }];
  grid.columnVirtualization = true;
  document.body.append(grid);
  return grid;
}

const columnsIn = (grid: Element, role: string) =>
  [...grid.querySelectorAll(`[role=${role}]`)].map((cell) =>
    Number(cell.getAttribute('aria-colindex')),
  );

describe('<war-grid column-virtualization>', () => {
  it('draws the columns in view, the overscan and the pinned one', () => {
    const grid = mount();
    const expected = [1, 2, 3, 4, 5, 6, 7, 100];
    expect(columnsIn(grid, 'columnheader')).toEqual(expected);
    expect(columnsIn(grid, 'gridcell')).toEqual(expected);
    expect(grid.view?.gridElement.getAttribute('aria-colcount')).toBe('100');
    expect(grid.hasAttribute('column-virtualization')).toBe(true);
  });

  it('follows the horizontal scroll and keeps cells aligned', () => {
    const grid = mount();
    const scroller = grid.view!.gridElement;
    scroller.scrollLeft = 5000;
    grid.refresh();
    const cells = columnsIn(grid, 'gridcell');
    // The active first column stays so the grid keeps its tab stop.
    expect(cells.slice(0, 3)).toEqual([1, 49, 50]);
    const second = grid.querySelectorAll<HTMLElement>('[role=gridcell]')[1]!;
    expect(second.style.marginInlineStart).toBe('4700px');
  });

  it('draws every column when turned off', () => {
    const grid = mount();
    grid.columnVirtualization = false;
    expect(columnsIn(grid, 'gridcell')).toHaveLength(100);
  });
});
