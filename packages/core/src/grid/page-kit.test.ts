import { describe, expect, it, vi } from 'vitest';
import {
  attachRowDrag,
  createBlockCache,
  createIncrementalRows,
  createKeyboardRowMover,
  createRowHeights,
  estimateRowHeight,
  moveRowsById,
  pageAfterDataChange,
  pageStateToQuery,
  parsePageJump,
  queryToPageState,
  rowNumberOf,
} from './page-kit.js';

describe('page kit', () => {
  it('parses jumps, clamps pages and numbers rows', () => {
    expect([parsePageJump('99', 5), parsePageJump('x', 5)]).toEqual([
      4,
      undefined,
    ]);
    expect(pageAfterDataChange('keep', 9, 30, 10)).toBe(2);
    expect(pageAfterDataChange('first', 9, 30, 10)).toBe(0);
    expect(rowNumberOf(0, { pageIndex: 2, pageSize: 10 })).toBe(21);
  });

  it('resolves and estimates row heights', () => {
    const heights = createRowHeights<{ id: number }>({
      getRowId: (r) => r.id,
      rowHeight: 40,
    });
    heights.setRowHeight('1', 90);
    expect(heights.getRowHeight({ id: 1 })).toBe(90);
    heights.resetRowHeights();
    expect(heights.getRowHeight({ id: 1 })).toBe(40);
    expect(estimateRowHeight('x'.repeat(100), 120)).toBeGreaterThan(100);
  });

  it('loads batches once and stops at the end', async () => {
    const load = vi.fn((cursor: string | null) =>
      Promise.resolve({ rows: [1], nextCursor: cursor ? null : 'b' }),
    );
    const feed = createIncrementalRows(load);
    await Promise.all([feed.loadMore(), feed.loadMore()]);
    await feed.onScroll({ scrollTop: 0, clientHeight: 10, scrollHeight: 10 });
    await feed.loadMore();
    expect(load).toHaveBeenCalledTimes(2);
    expect(feed.getState()).toMatchObject({ rows: [1, 1], done: true });
  });

  it('caches a bounded number of blocks', async () => {
    const cache = createBlockCache({
      blockSize: 2,
      maxBlocksInCache: 2,
      load: (start) => Promise.resolve([start, start + 1]),
    });
    await cache.ensure(0, 4);
    await cache.ensure(4, 6);
    expect(cache.getCachedBlocks()).toEqual([1, 2]);
    expect([cache.getRow(5), cache.getRow(0)]).toEqual([5, undefined]);
  });

  it('moves rows by pointer ids and keyboard', () => {
    expect(
      moveRowsById([1, 2, 3, 4], (r) => r, ['1', '2'], '4', 'after'),
    ).toEqual([3, 4, 1, 2]);
    let order: readonly string[] = ['a', 'b'];
    const said: string[] = [];
    const mover = createKeyboardRowMover({
      getOrder: () => order,
      setOrder: (next) => (order = next),
      announce: (m) => said.push(m),
    });
    mover.handleKey(' ', 'a');
    mover.handleKey('ArrowDown', 'a');
    expect(order).toEqual(['b', 'a']);
    mover.handleKey('Escape', 'a');
    expect(order).toEqual(['a', 'b']);
    expect(said).toHaveLength(3);
  });

  it('reports drops and round-trips page state', () => {
    const element = document.createElement('div');
    element.innerHTML = '<div data-row-id="7"></div>';
    const onDrop = vi.fn();
    const off = attachRowDrag(element, { onDrop });
    const data: Record<string, string> = {};
    const transfer = {
      setData: (k: string, v: string) => (data[k] = v),
      getData: (k: string) => data[k] ?? '',
    };
    for (const type of ['dragstart', 'drop']) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.assign(event, { dataTransfer: transfer, clientY: 0 });
      element.firstElementChild?.dispatchEvent(event);
    }
    expect(onDrop).toHaveBeenCalledWith(
      expect.objectContaining({ rowIds: ['7'], targetId: '7' }),
    );
    off();
    const query = pageStateToQuery({ pageIndex: 2, pageSize: 50 });
    expect(queryToPageState(`${query}&row=-1`)).toEqual({
      pageIndex: 2,
      pageSize: 50,
    });
  });
});
