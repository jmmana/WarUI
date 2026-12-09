// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';
import type {
  WarGridServerChange,
  WarGridServerData,
  WarGridServerRequest,
} from './element-server.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
}

const all: Row[] = Array.from({ length: 95 }, (_, i) => ({
  id: i,
  name: `row ${i}`,
}));

const mount = (extra: Partial<WarGridServerData<Row>>) => {
  defineWarGrid();
  const calls: WarGridServerRequest[] = [];
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [{ id: 'name', field: 'name', header: 'Name' }];
  grid.serverData = {
    blockSize: 30,
    debounceMs: 0,
    flushMs: 0,
    load: (request) => {
      calls.push(request);
      const start = request.pageIndex * request.pageSize;
      return Promise.resolve({
        rows: all.slice(start, start + request.pageSize),
        totalCount: all.length,
      });
    },
    ...extra,
  };
  document.body.append(grid);
  return { grid, calls };
};
const settled = (grid: WarGridElement<Row>) =>
  vi.waitFor(() => {
    expect(grid.serverState?.loading).toBe(false);
    expect(grid.serverState?.loadedCount).toBeGreaterThan(0);
  });
const scrollTo = (grid: WarGridElement<Row>, row: number) => {
  const scroller = grid.view!.gridElement;
  scroller.scrollTop = row * 36;
  scroller.dispatchEvent(new Event('scroll'));
};

afterEach(() => document.body.replaceChildren());

describe('infinite and windowed serverData (GRID-A04)', () => {
  it('appends the next block while scrolling, without a pager', async () => {
    const { grid, calls } = mount({ mode: 'infinite' });
    await settled(grid);
    expect(grid.serverState?.loadedCount).toBe(30);
    expect(grid.querySelector('.wg-pager')).toBeNull();
    scrollTo(grid, 12);
    await vi.waitFor(() => expect(grid.serverState?.loadedCount).toBe(60));
    expect(calls.map((call) => call.pageIndex)).toEqual([0, 1]);
  });

  it('applies pushed updates, additions and removals', async () => {
    let push!: (change: WarGridServerChange<Row>) => void;
    const closed = vi.fn();
    const { grid } = mount({
      mode: 'infinite',
      subscribe: (next) => {
        push = next;
        return closed;
      },
    });
    await settled(grid);
    push({ update: [{ id: 1, name: 'changed' }] });
    push({ add: [{ id: 500, name: 'new' }], remove: [0] });
    await vi.waitFor(() =>
      expect(
        grid
          .api!.getVisibleRows()
          .slice(0, 2)
          .map((row) => row.name),
      ).toEqual(['new', 'changed']),
    );
    expect(grid.serverState?.totalCount).toBe(95);
    grid.remove();
    expect(closed).toHaveBeenCalled();
  });

  it('sizes the window to the total and loads only the blocks in view', async () => {
    const { grid, calls } = mount({ mode: 'window', maxCachedBlocks: 1 });
    await settled(grid);
    expect(grid.view!.gridElement.getAttribute('aria-rowcount')).toBe('96');
    scrollTo(grid, 80);
    await vi.waitFor(() =>
      expect(calls.map((call) => call.pageIndex)).toContain(2),
    );
    await settled(grid);
    expect(calls.map((call) => call.pageIndex)).not.toContain(1);
  });

  it('starts over when the sort changes', async () => {
    const { grid, calls } = mount({ mode: 'window' });
    await settled(grid);
    grid.api!.setSort([{ columnId: 'name', direction: 'desc' }]);
    await vi.waitFor(() =>
      expect(calls.at(-1)?.sort[0]?.direction).toBe('desc'),
    );
    expect(calls.at(-1)?.pageIndex).toBe(0);
  });
});
