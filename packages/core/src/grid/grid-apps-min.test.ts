import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { createGridFilterModel } from './filter-model.js';
import { mountGridPager } from './pager-view.js';
import { createServerQuery, type ServerQueryRequest } from './server-query.js';
import { createSortAnnouncer } from './sort-announcer.js';

const rows = [
  { id: 'a', name: 'Ada', team: 'red' },
  { id: 'b', name: 'Bob', team: 'blue' },
];
const make = (manualSorting = false) =>
  createGrid({
    batching: 'sync',
    rows,
    manualSorting,
    defaultColDef: { sortable: true },
    getRowId: (row) => row.id,
    columns: [
      { id: 'name', field: 'name', header: 'Name' },
      { id: 'team', field: 'team', header: 'Team' },
    ],
  });
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('grid apps minimum', () => {
  it('GRID-A09-F14 keeps rows in place when sorting is manual', () => {
    const grid = make(true);
    grid.setSort([{ columnId: 'name', direction: 'desc' }]);
    expect(grid.getSortModel()).toHaveLength(1);
    expect(grid.getVisibleRows().map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('GRID-A10-F09, F16, F21 filters by set, quick search and model', () => {
    const grid = make();
    const filters = createGridFilterModel(grid);
    let changes = 0;
    filters.subscribe(() => changes++);
    expect(filters.getDistinctValues('team')).toEqual(['blue', 'red']);
    filters.setColumn('team', { type: 'set', values: ['blue'] });
    expect(grid.getRowCount()).toBe(1);
    filters.setColumn('team', { type: 'set', values: [] });
    expect(grid.getRowCount()).toBe(0);
    filters.setModel({ quick: 'ada red' });
    expect(grid.getRowCount()).toBe(1);
    filters.setModel({});
    expect(grid.getRowCount()).toBe(2);
    expect(changes).toBe(4);
    expect(() => filters.setColumn('nope', undefined)).toThrow();
  });

  it('GRID-A04-F09, F10, A19-F13 requests sort, filter and page', async () => {
    const grid = make(true);
    const filters = createGridFilterModel(grid, { manual: true });
    const requests: ServerQueryRequest[] = [];
    const query = createServerQuery(grid, {
      filters,
      pageSize: 2,
      load: (request) => {
        requests.push(request);
        return Promise.resolve({ rows, totalCount: 5 });
      },
    });
    await flush();
    query.goToPage(9);
    await flush();
    expect(requests.at(-1)?.pageIndex).toBe(2);
    grid.toggleSort('name');
    filters.setQuickSearch('zzz');
    await flush();
    expect(requests.at(-1)).toMatchObject({
      pageIndex: 0,
      sort: [{ columnId: 'name', direction: 'asc' }],
      filter: { quick: 'zzz' },
    });
    expect(requests.at(-2)?.signal.aborted).toBe(true);
    expect(grid.getRowCount()).toBe(2);
    query.dispose();
  });

  it('GRID-A19-F04 names the pager and announces pages', () => {
    let page = 0;
    const host = document.createElement('div');
    mountGridPager(host, {
      getPageIndex: () => page,
      getPageCount: () => 2,
      goToPage: (n) => (page = n),
      getPager: () => ({
        pageLabel: `Page ${page + 1} of 2`,
        rangeLabel: 'Rows',
        canFirst: page > 0,
        canPrevious: page > 0,
        canNext: page < 1,
        canLast: page < 1,
      }),
    });
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Pagination',
    );
    host.querySelector<HTMLElement>('[aria-label="Next page"]')?.click();
    expect(host.querySelector('[role=status]')?.textContent).toContain(
      'Page 2 of 2',
    );
    expect(
      host
        .querySelector('[aria-label="Next page"]')
        ?.getAttribute('aria-disabled'),
    ).toBe('true');
  });

  it('GRID-A23-F08 announces sort changes', () => {
    const grid = make();
    const host = document.createElement('div');
    createSortAnnouncer(grid, host);
    grid.toggleSort('name');
    grid.flush();
    expect(host.textContent).toBe('Sorted by Name, ascending');
    expect(grid.getAriaSort('name')).toBe('ascending');
    grid.setSort([]);
    expect(host.textContent).toBe('Sorting removed');
  });
});
