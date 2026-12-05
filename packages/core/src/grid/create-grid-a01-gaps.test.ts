import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';

interface Row {
  id: string;
  qty: number;
}
const rows = Array.from({ length: 20 }, (_, i) => ({
  id: String(i + 1),
  qty: 20 - i,
}));
const make = (extra: object = {}) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id', sortable: true, width: 80 },
      { id: 'qty', field: 'qty', sortable: true, width: 100 },
    ],
    getRowId: (row) => row.id,
    ...extra,
  });

it('F20: a plugin failing during dispose is reported, attributed and does not stop other teardowns', async () => {
  const api = make();
  const errors = vi.fn();
  const goodTeardown = vi.fn();
  api.on('grid:error', errors);
  await api.registerPlugin({
    id: 'good',
    version: '1.0.0',
    teardown: goodTeardown,
  });
  await api.registerPlugin({
    id: 'bad',
    version: '1.0.0',
    teardown() {
      throw new Error('teardown boom');
    },
  });
  expect(() => api.dispose()).not.toThrow();
  await Promise.resolve();
  await Promise.resolve();
  expect(goodTeardown).toHaveBeenCalledTimes(1);
  expect(errors).toHaveBeenCalledWith(
    expect.objectContaining({ source: { pluginId: 'bad', hook: 'teardown' } }),
  );
  expect(api.isDisposed()).toBe(true);
});

it('F23: scrolling never touches the window or ancestors of the scroll container', () => {
  const api = make({ viewport: { rowHeight: 10 } });
  const parent = document.createElement('div');
  const box = document.createElement('div');
  parent.append(box);
  document.body.append(parent);
  const parentTop = vi.spyOn(parent, 'scrollTo');
  const winScroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const intoView = vi.fn();
  parent.scrollIntoView = intoView;
  box.scrollIntoView = intoView;
  api.attachScrollContainer({
    getScrollTop: () => box.scrollTop,
    setScrollTop: (top) => {
      box.scrollTop = top;
    },
    getHeight: () => 50,
  });
  api.scrollToRow('15', 'center');
  api.scrollToRow('3', 'nearest');
  expect(parent.scrollTop).toBe(0);
  expect(parentTop).not.toHaveBeenCalled();
  expect(winScroll).not.toHaveBeenCalled();
  expect(intoView).not.toHaveBeenCalled();
  parent.remove();
  winScroll.mockRestore();
});
