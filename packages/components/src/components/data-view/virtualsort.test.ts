/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './exports.js';

afterEach(() => document.body.replaceChildren());

const ROWS = 60_000;
const make = async (extra: object = {}) => {
  const view = document.createElement('war-data-view') as any;
  Object.assign(view, {
    keyField: 'id',
    data: Array.from({ length: ROWS }, (_, id) => ({ id, n: (id * 7919) % 101 })),
    virtualization: { enabled: true, itemHeight: 32 },
    ...extra,
  });
  document.body.append(view);
  await view.updateComplete;
  return view;
};
const sorted = (view: any) => vi.waitFor(() => expect(view.hasAttribute('aria-busy')).toBe(false), 20_000);
const first = (view: any, count = 3) => view.visibleKeys().slice(0, count);
const start = async (view: any, direction = 'asc') => {
  view.sortDescriptors = [{ field: 'n', direction }];
  await view.updateComplete;
};

describe('WarDataView DATA-A06-F20 sorting a large list in turns', () => {
  it('keeps the order on screen until the new one is ready, ties in data order', async () => {
    const view = await make();
    await start(view);
    expect(view.getAttribute('aria-busy')).toBe('true');
    expect(first(view)).toEqual([0, 1, 2]);
    await sorted(view);
    expect(first(view)).toEqual([0, 101, 202]);
    expect(view.visibleKeys()).toHaveLength(ROWS);
  });

  it('gives up a run for a newer sort', async () => {
    const view = await make();
    await start(view);
    await start(view, 'desc');
    await sorted(view);
    const top = view.getItemByKey(first(view, 1)[0]);
    expect(top.n).toBe(100);
  });

  it('gives up the run for a filter, which is sorted at once', async () => {
    const view = await make();
    await start(view);
    view.filter = (item: any) => item.id < 10;
    view.requestUpdate();
    await view.updateComplete;
    expect(view.visibleKeys()).toHaveLength(10);
    await vi.waitFor(() => expect(view.hasAttribute('aria-busy')).toBe(false));
  });

  it('holds the order through a transaction, then puts the new row in its place', async () => {
    const view = await make();
    await start(view);
    await sorted(view);
    view.applyTransaction({ add: [{ id: -1, n: -1 }], remove: [101] });
    await view.updateComplete;
    expect(first(view)).toEqual([0, 202, 303]);
    await sorted(view);
    expect(first(view)).toEqual([-1, 0, 202]);
  });

  it('sorts again after a field is set in place, and pages the sorted rows', async () => {
    const view = await make({ paging: { mode: 'pager', pageSize: 25 } });
    await start(view);
    await sorted(view);
    view.setItemField(5, 'n', -5);
    await view.updateComplete;
    await sorted(view);
    expect(first(view, 2)).toEqual([5, 0]);
    expect(view.visibleKeys()).toHaveLength(25);
  });

  it('gathers the rows of a plain large list once, and again when they change', async () => {
    const view = await make();
    const rows = view.visible();
    view.scrollTop = 6400;
    view.requestUpdate();
    await view.updateComplete;
    expect(view.visible()).toBe(rows);
    view.applyTransaction({ remove: [0] });
    await view.updateComplete;
    expect(view.visible()).not.toBe(rows);
    expect(first(view)).toEqual([1, 2, 3]);
  });

  it('goes back to the data order when the sort is cleared', async () => {
    const view = await make();
    await start(view);
    await sorted(view);
    view.sortDescriptors = [];
    await view.updateComplete;
    expect(first(view)).toEqual([0, 1, 2]);
    expect(view.hasAttribute('aria-busy')).toBe(false);
  });

  it('finishes the sort of a list taken out of the page and put back', async () => {
    const view = await make();
    await start(view);
    view.remove();
    await new Promise((resolve) => setTimeout(resolve, 100));
    document.body.append(view);
    await sorted(view);
    expect(first(view)).toEqual([0, 101, 202]);
  });

  it('reports a sort that fails once, and lets a new sort try again', async () => {
    const report = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let isBroken = true;
    const sortValue = (item: any) => {
      if (isBroken && item.id === 777) throw new Error('bad value');
      return item.n;
    };
    const view = await make({ sortOptions: [{ field: 'n', sortValue }] });
    await start(view);
    await sorted(view);
    expect(first(view)).toEqual([0, 1, 2]);
    view.requestUpdate();
    await view.updateComplete;
    expect(view.hasAttribute('aria-busy')).toBe(false);
    expect(report).toHaveBeenCalledTimes(1);
    isBroken = false;
    await start(view, 'desc');
    await sorted(view);
    expect(view.getItemByKey(first(view, 1)[0]).n).toBe(100);
    report.mockRestore();
  });
});
