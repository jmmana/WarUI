// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
  qty: number;
  price: number;
}
type Sheet = WarGridElement<Row>['spreadsheet'];

const mount = (spreadsheet: Sheet = true) => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'qty', field: 'qty', header: 'Qty', editable: true },
    { id: 'price', field: 'price', header: 'Price', editable: true },
  ];
  grid.rowData = [1, 2, 3, 4].map((id) => ({
    id,
    name: `n${id}`,
    qty: id,
    price: id * 10,
  }));
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.spreadsheet = spreadsheet;
  document.body.append(grid);
  return grid;
};
const cell = (grid: Element, row: number, col: number) =>
  grid.querySelector<HTMLElement>(`[data-row="${row}"] [data-col="${col}"]`)!;
const pointer = (
  target: Element,
  type: string,
  init: PointerEventInit & { clientY?: number } = {},
) =>
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, button: 0, ...init }),
  );
const clip = (
  grid: Element,
  type: string,
  formats: Record<string, string> = {},
) => {
  const data = new Map(Object.entries(formats));
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      getData: (kind: string) => data.get(kind) ?? '',
      setData: (kind: string, value: string) => data.set(kind, value),
    },
  });
  cell(grid, 0, 0).dispatchEvent(event);
  return data;
};
const values = (grid: WarGridElement<Row>, id: 'qty' | 'price') =>
  grid.api!.getVisibleRows().map((row) => row[id]);

afterEach(() => document.body.replaceChildren());

describe('range from code and headers (GRID-A12-F04, F05)', () => {
  it('selects, reads and clears a range through rangeApi', () => {
    const grid = mount();
    const events: number[] = [];
    grid.addEventListener('war-range-change', (e) =>
      events.push(
        (e as CustomEvent<{ cells: number } | undefined>).detail?.cells ?? 0,
      ),
    );
    grid.rangeApi!.select({ top: 0, left: 1, bottom: 2, right: 2 });
    expect(grid.rangeApi!.get()).toEqual({
      rowIds: ['1', '2', '3'],
      columnIds: ['qty', 'price'],
    });
    expect(events).toEqual([6]);
    expect(cell(grid, 1, 2).classList.contains('wg-range')).toBe(true);
    grid.rangeApi!.select({ top: 9, left: 9 });
    expect(grid.rangeApi!.get()).toEqual({
      rowIds: ['4'],
      columnIds: ['price'],
    });
    grid.rangeApi!.clear();
    expect(grid.rangeApi!.get()).toBeUndefined();
  });

  it('is gone with the spreadsheet', () => {
    const grid = mount();
    grid.spreadsheet = undefined;
    expect(grid.rangeApi).toBeUndefined();
  });

  it('selects a whole column with Ctrl+click on its header and extends with Shift', () => {
    const grid = mount();
    const heads = grid.querySelectorAll<HTMLElement>('.wg-hcell');
    pointer(heads[1]!, 'pointerdown', { ctrlKey: true });
    expect(grid.rangeApi!.get()?.rowIds).toHaveLength(4);
    expect(grid.rangeApi!.get()?.columnIds).toEqual(['qty']);
    pointer(heads[2]!, 'pointerdown', { ctrlKey: true, shiftKey: true });
    expect(grid.rangeApi!.get()?.columnIds).toEqual(['qty', 'price']);
  });

  it('leaves a plain header click to sorting', () => {
    const grid = mount();
    pointer(grid.querySelector('.wg-hcell')!, 'pointerdown');
    expect(grid.rangeApi!.get()).toBeUndefined();
  });

  it('can switch the header selection off', () => {
    const grid = mount({ headerSelect: false });
    pointer(grid.querySelectorAll('.wg-hcell')[1]!, 'pointerdown', {
      ctrlKey: true,
    });
    expect(grid.rangeApi!.get()).toBeUndefined();
  });
});

describe('range options (GRID-A12-F27, F40, F41, F50)', () => {
  it('speaks the range in a live region', () => {
    const grid = mount({ announce: true });
    grid.rangeApi!.select({ top: 0, left: 1, bottom: 1, right: 2 });
    const live = grid.querySelector('.wg-range-live')!;
    expect(live.getAttribute('role')).toBe('status');
    expect(live.textContent).toBe('2 rows, 2 columns, 4 cells: Qty to Price');
    grid.rangeApi!.clear();
    expect(live.textContent).toBe('');
  });

  it('keeps a drag on the rows of its first column', () => {
    const grid = mount({ axis: 'rows' });
    pointer(cell(grid, 0, 1), 'pointerdown');
    pointer(cell(grid, 2, 2), 'pointerover');
    document.dispatchEvent(new PointerEvent('pointerup'));
    expect(grid.rangeApi!.get()).toEqual({
      rowIds: ['1', '2', '3'],
      columnIds: ['qty'],
    });
  });

  it('keeps a Shift+arrow range on one axis too', () => {
    const grid = mount({ axis: 'columns' });
    pointer(cell(grid, 1, 1), 'pointerdown');
    document.dispatchEvent(new PointerEvent('pointerup'));
    cell(grid, 1, 1).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(grid.rangeApi!.get()?.rowIds).toEqual(['2']);
  });

  it('highlights the headers of the columns in the range', () => {
    const grid = mount({ highlightHeaders: true });
    grid.rangeApi!.select({ top: 0, left: 1, bottom: 1, right: 2 });
    const marked = [...grid.querySelectorAll('.wg-hcell')].map((h) =>
      h.classList.contains('wg-range-head'),
    );
    expect(marked).toEqual([false, true, true]);
    grid.rangeApi!.clear();
    expect(grid.querySelector('.wg-range-head')).toBeNull();
  });

  it('scrolls while a drag is near the edge, by the speed given', () => {
    const grid = mount({ autoScroll: { edge: 40, speed: 10 } });
    const body = grid.querySelector<HTMLElement>('[role=grid]')!;
    body.getBoundingClientRect = () =>
      ({ top: 0, bottom: 100, left: 0, right: 300 }) as DOMRect;
    pointer(cell(grid, 0, 1), 'pointerdown');
    pointer(cell(grid, 1, 1), 'pointerover', { clientX: 150, clientY: 95 });
    expect(body.scrollTop).toBe(10);
    pointer(cell(grid, 2, 1), 'pointerover', { clientX: 150, clientY: 50 });
    expect(body.scrollTop).toBe(10);
  });
});

describe('Excel and Google Sheets interop (GRID-A12-F12, F13)', () => {
  it('copies an HTML table next to the text', () => {
    const grid = mount();
    grid.rangeApi!.select({ top: 0, left: 1, bottom: 1, right: 2 });
    const data = clip(grid, 'copy');
    expect(data.get('text/plain')).toBe('1\t10\n2\t20');
    expect(data.get('text/html')).toBe(
      '<table><tr><td>1</td><td>10</td></tr><tr><td>2</td><td>20</td></tr></table>',
    );
  });

  it('does not run or keep markup of the copied cells', () => {
    const grid = mount();
    grid.rowData = [
      { id: 1, name: '<img src=x onerror=alert(1)>', qty: 1, price: 1 },
    ];
    grid.rangeApi!.select({ top: 0, left: 0 });
    grid.rangeApi!.select({ top: 0, left: 0, right: 1 });
    const html = clip(grid, 'copy').get('text/html')!;
    expect(html).not.toContain('<img');
    expect(html).toContain('&#60;img');
  });

  it('pastes an HTML-only table, such as the one Google Sheets sends', () => {
    const grid = mount();
    grid.rangeApi!.select({ top: 0, left: 1 });
    clip(grid, 'paste', {
      'text/html':
        '<google-sheets-html-origin><table><tr><td>7</td><td>8</td></tr><tr><td>9</td><td>10</td></tr></table></google-sheets-html-origin>',
    });
    expect(values(grid, 'qty').slice(0, 2)).toEqual([7, 9]);
    expect(values(grid, 'price').slice(0, 2)).toEqual([8, 10]);
  });

  it('prefers the text of Excel and reads its CRLF rows and quoted cells', () => {
    const grid = mount();
    grid.rangeApi!.select({ top: 0, left: 1 });
    clip(grid, 'paste', {
      'text/plain': '5\t6\r\n7\t8\r\n',
      'text/html': '<table><tr><td>0</td></tr></table>',
    });
    expect(values(grid, 'qty').slice(0, 2)).toEqual([5, 7]);
  });

  it('ignores the HTML when interop is off', () => {
    const grid = mount({ interop: false });
    grid.rangeApi!.select({ top: 0, left: 1 });
    clip(grid, 'paste', { 'text/html': '<table><tr><td>7</td></tr></table>' });
    expect(values(grid, 'qty')[0]).toBe(1);
    expect(clip(grid, 'copy').has('text/html')).toBe(false);
  });
});

describe('range deletion (GRID-A12-F20)', () => {
  it('clears the editable cells of a range and leaves the others', () => {
    const grid = mount();
    grid.rangeApi!.select({ top: 0, left: 1, bottom: 2, right: 2 });
    cell(grid, 0, 1).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(values(grid, 'qty').slice(0, 3).join('')).toBe('');
    expect(values(grid, 'price')[3]).toBe(40);
  });
});

describe('range marquee (GRID-A12-F49)', () => {
  it('marks the edges of the range, one outline around it', () => {
    const grid = mount({ marquee: true });
    grid.rangeApi!.select({ top: 0, left: 1, bottom: 1, right: 2 });
    const edges = (row: number, col: number) =>
      [...cell(grid, row, col).classList]
        .filter((c) => c.startsWith('wg-range-edge-'))
        .sort();
    expect(edges(0, 1)).toEqual(['wg-range-edge-start', 'wg-range-edge-top']);
    expect(edges(1, 2)).toEqual(['wg-range-edge-bottom', 'wg-range-edge-end']);
    expect(edges(0, 0)).toEqual([]);
    grid.rangeApi!.clear();
    expect(edges(0, 1)).toEqual([]);
  });
});
