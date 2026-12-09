// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';
import type { WarGridServerRequest } from './element-server.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
}

const all: Row[] = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  name: `row ${i}`,
}));
const page = ({ pageIndex, pageSize }: WarGridServerRequest) => ({
  rows: all.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
  totalCount: all.length,
});

const mount = (
  load: (request: WarGridServerRequest) => ReturnType<typeof page>,
) => {
  defineWarGrid();
  const calls: WarGridServerRequest[] = [];
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [{ id: 'name', field: 'name', header: 'Name' }];
  grid.serverData = {
    pageSize: 10,
    debounceMs: 0,
    load: (request) => {
      calls.push(request);
      return new Promise((done) => done(load(request)));
    },
  };
  document.body.append(grid);
  return { grid, calls };
};
const names = (grid: WarGridElement<Row>) =>
  grid.api!.getVisibleRows().map((row) => row.name);

afterEach(() => document.body.replaceChildren());

describe('serverData on <war-grid> (GRID-A04)', () => {
  it('loads a page, moves between pages and reports the total', async () => {
    const { grid, calls } = mount(page);
    await vi.waitFor(() => expect(grid.serverState?.loading).toBe(false));
    expect(names(grid)[0]).toBe('row 0');
    expect(grid.serverState?.totalCount).toBe(30);
    grid.pageIndex = 2;
    await vi.waitFor(() => expect(names(grid)[0]).toBe('row 20'));
    expect(calls.at(-1)?.pageIndex).toBe(2);
  });

  it('sends sort and filters to the server from the first page', async () => {
    const { grid, calls } = mount(page);
    await vi.waitFor(() => expect(grid.serverState?.loading).toBe(false));
    grid.pageIndex = 1;
    grid.filterModel = { name: 'row 1' };
    await vi.waitFor(() =>
      expect(calls.at(-1)?.filterModel).toEqual({ name: 'row 1' }),
    );
    expect(calls.at(-1)?.pageIndex).toBe(0);
    // The server's answer is shown as it is, without filtering again.
    await vi.waitFor(() => expect(names(grid)).toHaveLength(10));
    grid.api!.setSort([{ columnId: 'name', direction: 'desc' }]);
    await vi.waitFor(() => expect(calls.at(-1)?.sort).toHaveLength(1));
  });

  it('shows an error with a retry that loads again', async () => {
    let fail = true;
    const errors = vi.fn();
    const { grid } = mount((request) => {
      if (fail) throw new Error('offline');
      return page(request);
    });
    grid.addEventListener('war-error', errors);
    const root = grid.shadowRoot ?? grid;
    await vi.waitFor(() =>
      expect(root.querySelector('[role="alert"]')).not.toBeNull(),
    );
    expect(errors).toHaveBeenCalledTimes(1);
    fail = false;
    root.querySelector<HTMLButtonElement>('.wg-server-overlay button')!.click();
    await vi.waitFor(() => expect(names(grid)[0]).toBe('row 0'));
  });
});
