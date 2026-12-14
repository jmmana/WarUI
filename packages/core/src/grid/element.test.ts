import { afterEach, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { defineWarGrid, type WarGridElement } from './element.js';

type El = WarGridElement;
const tag = defineWarGrid();
const rows = [
  { id: 1, name: 'b' },
  { id: 2, name: 'a' },
];
const make = () => {
  const el = document.createElement(tag) as El;
  el.rowData = rows;
  return el;
};
const cells = (el: Element) => el.querySelectorAll('[role=gridcell]');
const header = (el: Element, text: string) =>
  [...el.querySelectorAll<HTMLElement>('[role=columnheader]')].find((cell) =>
    cell.textContent?.startsWith(text),
  );
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

afterEach(() => document.body.replaceChildren());

it('registers twice without throwing', () => {
  expect(defineWarGrid()).toBe('war-grid');
  expect(() => defineWarGrid()).not.toThrow();
});

it('keeps attributes and properties in sync, property winning', () => {
  const el = make();
  el.setAttribute('theme', 'dark');
  expect(el.theme).toBe('dark');
  el.theme = 'light';
  expect(el.getAttribute('theme')).toBe('light');
  expect(el.dataset['warTheme']).toBe('light');
  el.setAttribute('row-height', '40');
  expect(el.rowHeight).toBe(40);
  el.rowHeight = 30;
  expect(el.getAttribute('row-height')).toBe('30');
  expect(el.style.getPropertyValue('--war-grid-row-height')).toBe('30px');
  el.setAttribute('selection-mode', '');
  expect(el.selectionMode).toBe('single');
  el.height = 240;
  expect(el.getAttribute('height')).toBe('240');
});

it('applies properties set before upgrade over attributes', () => {
  const pre = document.createElement('war-grid-late');
  (pre as unknown as Record<string, unknown>)['theme'] = 'dark';
  pre.setAttribute('theme', 'light');
  customElements.define(
    'war-grid-late',
    class extends (customElements.get(tag) as CustomElementConstructor) {},
  );
  document.body.append(pre);
  expect((pre as unknown as El).theme).toBe('dark');
  expect(pre.getAttribute('theme')).toBe('dark');
});

it('renders a real grid in the light DOM, without a shadow root', () => {
  const el = make();
  el.setAttribute('label', 'Letters');
  document.body.append(el);
  expect(el.shadowRoot).toBeNull();
  const grid = el.querySelector('[role=grid]');
  expect(grid?.getAttribute('aria-label')).toBe('Letters');
  expect(grid?.getAttribute('aria-rowcount')).toBe('3');
  expect(cells(el)).toHaveLength(4);
  expect(header(el, 'name')?.getAttribute('aria-sort')).toBe('none');
  expect(el.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
});

it('disposes on disconnect and restores on reconnect', () => {
  const el = make();
  document.body.append(el);
  expect(cells(el)).toHaveLength(4);
  expect(el.api?.getRowCount()).toBe(2);
  const api = el.api;
  el.remove();
  expect(el.querySelector('[role=grid]')).toBeNull();
  expect(el.api).toBeUndefined();
  expect(api?.isDisposed()).toBe(true);
  document.body.append(el);
  expect(cells(el)).toHaveLength(4);
});

it('dispatches bubbling composed events', () => {
  const el = make();
  el.selectionMode = 'single';
  document.body.append(el);
  const click = vi.fn();
  const change = vi.fn();
  document.addEventListener('war-cell-click', click);
  document.addEventListener('war-selection-change', change);
  cells(el)[3]?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  const event = click.mock.calls[0]?.[0] as CustomEvent;
  expect(event.composed).toBe(true);
  expect(event.detail).toMatchObject({
    rowIndex: 1,
    columnId: 'name',
    value: 'a',
  });
  expect((change.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({
    rowIndices: [1],
  });
  document.removeEventListener('war-cell-click', click);
  document.removeEventListener('war-selection-change', change);
});

it('does not select rows unless a selection mode is set', () => {
  const el = make();
  document.body.append(el);
  (cells(el)[0] as HTMLElement).click();
  expect(el.api?.getState().selection.rowIds).toEqual([]);
  expect(el.querySelector('[aria-selected]')).toBeNull();
  el.selectionMode = 'multiple';
  expect(
    el.querySelector('[role=grid]')?.getAttribute('aria-multiselectable'),
  ).toBe('true');
});

it('sorts from the header and reports it', async () => {
  const el = make();
  document.body.append(el);
  const sorted = vi.fn();
  el.addEventListener('war-sort-change', sorted);
  header(el, 'name')?.click();
  await flush();
  expect(header(el, 'name')?.getAttribute('aria-sort')).toBe('ascending');
  expect(cells(el)[1]?.textContent).toBe('a');
  expect((sorted.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    sort: [{ columnId: 'name', direction: 'asc' }],
  });
});

it('keeps sorting when rowData is replaced', async () => {
  const el = make();
  el.columns = [
    { id: 'id', field: 'id', header: 'Id' },
    { id: 'name', field: 'name', header: 'Name' },
  ];
  el.config = { getRowId: (row) => String(row['id']) };
  document.body.append(el);
  const api = el.api;
  header(el, 'Name')?.click();
  el.rowData = [
    { id: 9, name: 'z' },
    { id: 8, name: 'c' },
    { id: 7, name: 'm' },
  ];
  await flush();
  expect(el.api).toBe(api);
  expect(el.api?.getRowCount()).toBe(3);
  expect([...cells(el)].map((cell) => cell.textContent)).toEqual([
    '8',
    'c',
    '7',
    'm',
    '9',
    'z',
  ]);
});

it('honors getRowId from a config assigned after connection', () => {
  const el = document.createElement(tag) as El;
  document.body.append(el);
  const getRowId = vi.fn((row: Record<string, unknown>) => row['id'] as number);
  el.config = { rowData: rows, getRowId };
  expect(getRowId).toHaveBeenCalled();
  expect(el.api?.getRowCount()).toBe(2);
});

it('uses header names and widths from a serializable config', () => {
  const el = document.createElement(tag) as El;
  el.config = {
    rowData: rows,
    columns: [{ id: 'name', field: 'name', headerName: 'Letter' }],
  };
  document.body.append(el);
  expect(header(el, 'Letter')).toBeDefined();
});

it('reports an invalid config with war-error instead of throwing', () => {
  const el = document.createElement(tag) as El;
  const failed = vi.fn();
  el.addEventListener('war-error', failed);
  document.body.append(el);
  el.config = { columns: [{ id: 'a' }, { id: 'a' }], rowData: [] };
  expect(failed).toHaveBeenCalled();
  expect(
    (failed.mock.calls[0]?.[0] as CustomEvent<{ message: string }>).detail
      .message,
  ).toContain('column.duplicate');
});

it('edits editable columns and pins pinned ones', async () => {
  const el = make();
  el.columns = [
    { id: 'id', field: 'id', header: 'Id', pinned: 'left' },
    { id: 'name', field: 'name', header: 'Name', editable: true },
  ];
  el.config = { getRowId: (row) => String(row['id']) };
  document.body.append(el);
  const edited = vi.fn();
  el.addEventListener('war-cell-edit', edited);
  expect(header(el, 'Id')?.classList.contains('pinned-left')).toBe(true);
  expect(el.startEditing('1', 'id')).toBe(false);
  expect(el.startEditing('1', 'name')).toBe(true);
  const input = el.querySelector<HTMLInputElement>('input.wg-editor');
  if (!input) throw new Error('no editor');
  input.value = 'q';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(el.stopEditing()).toBe(true);
  await flush();
  expect((edited.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({
    rowId: '1',
    columnId: 'name',
    newValue: 'q',
    header: 'Name',
  });
});

it('shows an external grid and never disposes it', async () => {
  const grid = createGrid({
    batching: 'sync',
    rows,
    columns: [{ id: 'name', field: 'name', header: 'Name' }],
  });
  const el = document.createElement(tag) as El;
  el.grid = grid as never;
  document.body.append(el);
  expect(el.api).toBe(grid);
  expect(cells(el)).toHaveLength(2);
  const frame = el.view?.element;
  const next = createGrid({
    batching: 'sync',
    rows: [{ id: 3, name: 'c' }],
    columns: [{ id: 'name', field: 'name', header: 'Name' }],
  });
  el.grid = next as never;
  await flush();
  expect(el.view?.element).toBe(frame);
  expect(cells(el)).toHaveLength(1);
  el.remove();
  expect(grid.isDisposed()).toBe(false);
  expect(next.isDisposed()).toBe(false);
});

it('passes renderer hooks through viewOptions', () => {
  const el = make();
  el.viewOptions = {
    cellClass: (_row, columnId) => (columnId === 'name' ? 'loud' : undefined),
    emptyText: 'Nothing here',
  };
  document.body.append(el);
  expect(el.querySelectorAll('.wg-cell.loud')).toHaveLength(2);
  el.rowData = [];
  expect(el.querySelector('.wg-overlay')?.textContent).toBe('Nothing here');
});

it('moves focus into the grid', () => {
  const el = make();
  document.body.append(el);
  el.focus();
  expect(el.contains(document.activeElement)).toBe(true);
  expect(document.activeElement?.getAttribute('role')).toBe('gridcell');
});

const people = Array.from({ length: 23 }, (_, id) => ({
  id,
  name: id % 2 ? `Odd ${id}` : `Even ${id}`,
  city: ['Lima', 'Quito', 'Bogota'][id % 3],
}));
const peopleGrid = () => {
  const el = document.createElement(tag) as El;
  el.columns = [
    { id: 'id', field: 'id', header: 'Id' },
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'city', field: 'city', header: 'City' },
  ];
  el.config = { getRowId: (row) => String(row['id']) };
  el.rowData = people;
  return el;
};

it('pages rows with page-size and reports page changes', async () => {
  const el = peopleGrid();
  el.setAttribute('page-size', '10');
  document.body.append(el);
  const paged = vi.fn();
  el.addEventListener('war-page-change', paged);
  expect(el.pageSize).toBe(10);
  await flush();
  expect(el.querySelectorAll('.wg-body [role=row]')).toHaveLength(10);
  const nav = el.querySelector('nav[aria-label="Pagination"]');
  expect(nav?.textContent).toContain('Page 1 of 3');
  nav?.querySelector<HTMLElement>('button[aria-label="Next page"]')?.click();
  await flush();
  expect(el.pageIndex).toBe(1);
  expect(el.querySelector('[role=gridcell]')?.textContent).toBe('10');
  expect((paged.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    pageIndex: 1,
    pageSize: 10,
    pageCount: 3,
  });
  el.pageIndex = 2;
  await flush();
  expect(el.querySelectorAll('.wg-body [role=row]')).toHaveLength(3);
  el.pageSize = undefined;
  await flush();
  expect(el.querySelector('nav')).toBeNull();
  expect(el.api?.getVisibleRows()).toHaveLength(23);
});

it('filters with a box per column and keeps typing focus', async () => {
  const el = peopleGrid();
  el.filterable = true;
  document.body.append(el);
  const changed = vi.fn();
  el.addEventListener('war-filter-change', changed);
  const box = el.querySelector<HTMLInputElement>(
    'input[aria-label="Filter City"]',
  );
  if (!box) throw new Error('no filter box');
  box.focus();
  box.value = 'lim';
  box.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
  expect(el.api?.getVisibleRows()).toHaveLength(8);
  expect(el.filterModel).toEqual({ city: 'lim' });
  expect((changed.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    filterModel: { city: 'lim' },
    quickFilter: '',
    rowCount: 8,
  });
  expect(el.querySelector('input[aria-label="Filter City"]')).toBe(box);
  expect(document.activeElement).toBe(box);
  // Clicking or typing in a filter box never sorts the column.
  box.click();
  expect(el.api?.getSortModel()).toEqual([]);
  el.filterModel = {};
  await flush();
  expect(box.value).toBe('');
  expect(el.api?.getVisibleRows()).toHaveLength(23);
});

it('combines the quick filter, column filters and paging', async () => {
  const el = peopleGrid();
  el.pageSize = 5;
  el.quickFilter = 'odd';
  el.filterModel = { city: 'quito' };
  document.body.append(el);
  await flush();
  // Odd ids with id % 3 === 1: 1, 7, 13, 19.
  expect(
    [...el.querySelectorAll('.wg-body [role=row]')].map(
      (row) => row.firstElementChild?.textContent,
    ),
  ).toEqual(['1', '7', '13', '19']);
  expect(el.querySelector('nav')?.textContent).toContain('Page 1 of 1');
  el.setAttribute('quick-filter', '');
  await flush();
  expect(el.querySelector('nav')?.textContent).toContain('Page 1 of 2');
});

it('ignores equal values, so a framework re-render keeps the grid and its state', async () => {
  const el = peopleGrid();
  document.body.append(el);
  el.viewOptions = {};
  const api = el.api;
  const frame = el.view?.element;
  header(el, 'Name')?.click();
  await flush();
  // Same content, new objects: what an inline JSX or template literal produces.
  el.columns = [
    { id: 'id', field: 'id', header: 'Id' },
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'city', field: 'city', header: 'City' },
  ];
  el.rowData = people;
  el.viewOptions = {};
  expect(el.api).toBe(api);
  expect(el.view?.element).toBe(frame);
  expect(el.api?.getSortModel()).toEqual([
    { columnId: 'name', direction: 'asc' },
  ]);
  el.columns = [{ id: 'id', field: 'id', header: 'Id' }];
  expect(el.api).not.toBe(api);
});

it('registers a second tag name with its own class', () => {
  expect(defineWarGrid({ tagName: 'war-grid-alias' })).toBe('war-grid-alias');
  const alias = document.createElement('war-grid-alias') as El;
  alias.rowData = rows;
  document.body.append(alias);
  expect(cells(alias)).toHaveLength(4);
});

it('shows the row range without keyboard hints unless viewOptions.footer asks', () => {
  const el = make();
  document.body.append(el);
  const hints = () => el.querySelector<HTMLElement>('.wg-foot > :last-child');
  expect(el.querySelector<HTMLElement>('.wg-foot')?.hidden).toBe(false);
  expect(hints()?.hidden).toBe(true);
  el.viewOptions = { footer: true };
  expect(hints()?.hidden).toBe(false);
  el.viewOptions = { footer: false };
  expect(el.querySelector<HTMLElement>('.wg-foot')?.hidden).toBe(true);
});

it('types the detail of its own events and still takes any other listener', () => {
  type Quote = { id: string; total: number };
  const el = document.createElement(tag) as WarGridElement<Quote>;
  const seen: unknown[] = [];
  el.addEventListener('war-cell-edit', (event) => {
    // Compiles only when `row` is a Quote.
    const total: number | undefined = event.detail.row?.total;
    seen.push(total, event.detail.rowId);
  });
  el.addEventListener('war-before-cell-edit', (event) => {
    if (event.detail.newValue === 0) event.preventDefault();
  });
  const onSort = (event: CustomEvent<{ sort: readonly unknown[] }>) =>
    void seen.push(event.detail.sort.length);
  el.addEventListener('war-sort-change', onSort);
  el.removeEventListener('war-sort-change', onSort);
  el.addEventListener('click', (event) => void seen.push(event.clientX));
  el.addEventListener('war-export', (event) => void seen.push(event.type));
  el.columns = [{ id: 'total', field: 'total', editable: true }];
  el.rowData = [{ id: 'q1', total: 1 }];
  el.gridOptions = { getRowId: (row) => row.id };
  document.body.append(el);
  el.dispatchEvent(new CustomEvent('war-export'));
  el.api!.setSort([{ columnId: 'total', direction: 'asc' }]);
  expect(seen).toEqual(['war-export']);
});

it('knows rows by their id field when every row has a distinct one', () => {
  const el = document.createElement(tag) as El;
  el.columns = [{ id: 'name', field: 'name' }];
  el.selectionMode = 'multiple';
  // Rows often arrive after the grid is on the page.
  document.body.append(el);
  el.rowData = [
    { id: 'q7', name: 'b' },
    { id: 'q9', name: 'a' },
  ];
  expect(el.api!.getRowNode('q9')?.data).toMatchObject({ name: 'a' });
  el.api!.setSelection(['q9']);
  // A refreshed list in another order keeps the selection on the same row.
  el.rowData = [
    { id: 'q9', name: 'a' },
    { id: 'q8', name: 'c' },
    { id: 'q7', name: 'b' },
  ];
  expect(el.api!.getSelection()).toMatchObject({ ids: ['q9'] });
  expect(el.api!.getRowNode('q8')?.data).toMatchObject({ name: 'c' });
});

it('falls back to positions when ids are missing or repeated, and getRowId wins', () => {
  const el = document.createElement(tag) as El;
  el.columns = [{ id: 'name', field: 'name' }];
  el.rowData = [
    { id: 1, name: 'b' },
    { id: 1, name: 'a' },
  ];
  document.body.append(el);
  expect(el.querySelectorAll('[role=gridcell]')).toHaveLength(2);
  expect(el.api!.getRowNode('1')?.data).toMatchObject({ name: 'a' });
  const own = document.createElement(tag) as El;
  own.columns = [{ id: 'name', field: 'name' }];
  own.gridOptions = { getRowId: (row) => `n-${String(row['name'])}` };
  own.rowData = [{ id: 1, name: 'b' }];
  document.body.append(own);
  expect(own.api!.getRowNode('n-b')?.data).toMatchObject({ id: 1 });
});
