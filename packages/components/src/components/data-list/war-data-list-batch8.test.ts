/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/require-await */
import { describe, expect, it } from 'vitest';
import {
  blocksForRange,
  clampPage,
  computeWindow,
  currentCursor,
  cursorBackward,
  cursorForward,
  cursorStart,
  evictBlocks,
  followDecision,
  formatRangeSummary,
  heightIndex,
  isAtBottom,
  pageCount,
  pageForFirstItem,
  pageSlice,
  pagerButtons,
  parsePagingState,
  parseScrollState,
  pullDistance,
  rangeSummary,
  restoreTarget,
  scrollOffsetFor,
  serializePagingState,
  serializeScrollState,
} from './paging.js';

describe('paging math', () => {
  it('counts, clamps and slices pages', () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(95, 10)).toBe(10);
    expect(clampPage(99, 95, 10)).toBe(10);
    expect(clampPage(-3, 95, 10)).toBe(1);
    expect(clampPage(Number.NaN, 95, 10)).toBe(1);
    expect(pageSlice([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
    expect(pageSlice([1, 2, 3], 9, 2)).toEqual([3]);
    expect(pageSlice([1, 2, 3], 1, 0)).toEqual([1, 2, 3]);
  });
  it('builds pager buttons with ellipses and a stable width', () => {
    const labels = (current: number, count: number) =>
      pagerButtons(current, count, 7).map((b) =>
        b.type === 'ellipsis' ? '…' : b.page,
      );
    expect(labels(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(labels(1, 20)).toEqual([1, 2, 3, 4, 5, '…', 20]);
    expect(labels(10, 20)).toEqual([1, '…', 9, 10, 11, '…', 20]);
    expect(labels(20, 20)).toEqual([1, '…', 16, 17, 18, 19, 20]);
    for (let current = 1; current <= 20; current++)
      expect(pagerButtons(current, 20, 7).length).toBe(7);
    expect(pagerButtons(4, 20, 7).find((b) => b.current)?.page).toBe(4);
  });
  it('summarises ranges and page size changes', () => {
    expect(rangeSummary(2, 10, 25)).toEqual({ from: 11, to: 20, total: 25 });
    expect(rangeSummary(3, 10, 25).to).toBe(25);
    expect(rangeSummary(1, 10, 0)).toEqual({ from: 0, to: 0, total: 0 });
    expect(
      formatRangeSummary(
        { from: 1, to: 1000, total: 12345 },
        '{from}-{to} of {total}',
        'en',
      ),
    ).toBe('1-1,000 of 12,345');
    expect(pageForFirstItem(45, 20)).toBe(3);
  });
  it('tracks cursor history forward and back', () => {
    let history = cursorStart();
    history = cursorForward(history, 'b');
    history = cursorForward(history, 'c');
    expect(currentCursor(history)).toBe('c');
    history = cursorBackward(history);
    expect(currentCursor(history)).toBe('b');
    history = cursorForward(history, 'x');
    expect(history.cursors).toEqual([undefined, 'b', 'x']);
    expect(cursorForward(history, null)).toBe(history);
    expect(currentCursor(cursorBackward(cursorStart()))).toBeUndefined();
  });
});

describe('windowing', () => {
  it('windows fixed heights with overscan', () => {
    const win = computeWindow({
      count: 100_000,
      itemHeight: 20,
      viewportHeight: 200,
      scrollTop: 2000,
      overscan: 2,
    });
    expect(win.visibleStart).toBe(100);
    expect(win.start).toBe(98);
    expect(win.end).toBeLessThanOrEqual(100_000);
    expect(win.end - win.start).toBeLessThan(20);
    expect(win.totalHeight).toBe(2_000_000);
    expect(win.offsetTop).toBe(98 * 20);
  });
  it('windows variable heights and px overscan and directional overscan', () => {
    const heights = (i: number) => (i % 2 ? 30 : 10);
    const win = computeWindow({
      count: 50,
      itemHeight: heights,
      viewportHeight: 100,
      scrollTop: 200,
    });
    expect(win.visibleStart).toBe(10);
    const px = computeWindow({
      count: 50,
      itemHeight: 20,
      viewportHeight: 100,
      scrollTop: 400,
      overscan: 40,
      overscanUnit: 'px',
    });
    expect(px.start).toBe(18);
    const dir = computeWindow({
      count: 50,
      itemHeight: 20,
      viewportHeight: 100,
      scrollTop: 400,
      overscanForward: 5,
      overscanBackward: 1,
      direction: 'forward',
    });
    expect(dir.visibleStart - dir.start).toBe(1);
    expect(dir.end - dir.visibleEnd).toBe(5);
  });
  it('scales giant lists and handles empty ones', () => {
    const win = computeWindow({
      count: 1_000_000,
      itemHeight: 50,
      viewportHeight: 500,
      scrollTop: 0,
      maxScrollHeight: 10_000_000,
    });
    expect(win.scale).toBe(5);
    expect(
      computeWindow({
        count: 0,
        itemHeight: 10,
        viewportHeight: 100,
        scrollTop: 0,
      }).end,
    ).toBe(0);
  });
  it('computes scroll offsets per alignment', () => {
    const offsets = heightIndex(100, 20);
    expect(scrollOffsetFor(offsets, 10, 100, 0, 'start')).toBe(200);
    expect(scrollOffsetFor(offsets, 10, 100, 0, 'end')).toBe(120);
    expect(scrollOffsetFor(offsets, 10, 100, 0, 'center')).toBe(160);
    expect(scrollOffsetFor(offsets, 10, 100, 190, 'auto')).toBe(190);
    expect(scrollOffsetFor(offsets, 99, 100, 0, 'start')).toBe(1900);
    expect(scrollOffsetFor(offsets, 10, 100, 0, 'start', -20)).toBe(180);
  });
});

describe('scroll state, following and url state', () => {
  it('round-trips scroll state and prefers the anchor key', () => {
    const text = serializeScrollState({
      anchorKey: 'k5',
      anchorIndex: 5,
      anchorOffset: 4,
      scrollTop: 104,
    });
    const state = parseScrollState(text)!;
    const offsets = heightIndex(10, 20);
    expect(restoreTarget(state, offsets, ['k0', 'k1', 'k5', 'k2'])).toBe(44);
    expect(restoreTarget(state, offsets, ['a'])).toBe(104);
    expect(parseScrollState('{"version":3}')).toBeUndefined();
    expect(parseScrollState('x')).toBeUndefined();
  });
  it('detects the bottom and decides on following', () => {
    expect(isAtBottom(900, 100, 1000)).toBe(true);
    expect(isAtBottom(500, 100, 1000)).toBe(false);
    expect(followDecision(true, 3, 0, 'auto')).toEqual({
      scroll: true,
      unseen: 0,
    });
    expect(followDecision(false, 3, 1, 'auto')).toEqual({
      scroll: false,
      unseen: 4,
    });
    expect(followDecision(true, 2, 0, false)).toEqual({
      scroll: false,
      unseen: 2,
    });
  });
  it('serializes and validates url state', () => {
    expect(serializePagingState({ page: 3, pageSize: 25 })).toBe(
      'page=3&pageSize=25',
    );
    expect(serializePagingState({ page: 1 })).toBe('');
    expect(
      parsePagingState('?page=4&pageSize=50', {}, { pageSizes: [25, 50] }),
    ).toEqual({ page: 4, pageSize: 50 });
    expect(
      parsePagingState('page=-1&pageSize=7', {}, { pageSizes: [25] }),
    ).toEqual({});
    expect(parsePagingState('p=2', { page: 'p' })).toEqual({ page: 2 });
  });
  it('plans blocks, evictions and pull distance', () => {
    expect(blocksForRange(95, 205, 100)).toEqual([0, 1, 2]);
    expect(blocksForRange(5, 5, 100)).toEqual([]);
    expect(evictBlocks([0, 1, 2, 3], [3], 2)).toEqual([0, 1]);
    expect(evictBlocks([0], [0], 4)).toEqual([]);
    expect(pullDistance(400, 0.5, 120)).toBe(120);
    expect(pullDistance(-5)).toBe(0);
  });
});

describe('war-data-list paging component', () => {
  const rows = Array.from({ length: 95 }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
  }));
  const make = async (props: Record<string, unknown> = {}) => {
    const { default: _unused } = { default: 0 };
    void _unused;
    await import('./war-data-list.js');
    const list = document.createElement(
      'war-data-list',
    ) as unknown as import('./war-data-list.js').WarDataList;
    list.itemKey = 'id';
    list.textField = 'name';
    list.items = rows;
    Object.assign(list, props);
    document.body.append(list);
    await settle(list);
    return list;
  };
  const settle = async (list: { updateComplete: Promise<boolean> }) => {
    for (let i = 0; i < 4; i++) {
      await Promise.resolve();
      await list.updateComplete;
    }
  };
  const count = (list: Element) =>
    list.shadowRoot!.querySelectorAll('[role="listitem"]').length;
  it('pages client-side with next, previous, range summary and size change', async () => {
    const list = await make({
      pagingMode: 'pages',
      pageSize: 10,
      showRangeSummary: true,
      showPageSizeSelector: true,
      showPageJump: true,
    });
    expect(count(list)).toBe(10);
    expect(list.getPageInfo()).toMatchObject({
      page: 1,
      pageCount: 10,
      total: 95,
    });
    const seen: unknown[] = [];
    list.addEventListener('pageChange', (e) =>
      seen.push((e as CustomEvent).detail.page),
    );
    list.nextPage();
    await settle(list);
    expect(seen).toEqual([2]);
    expect(
      list.shadowRoot!.querySelector('.range-summary')!.textContent,
    ).toContain('11-20 of 95');
    list.goToPage(99);
    await settle(list);
    expect(count(list)).toBe(5);
    list.previousPage();
    list.setPageSize(50);
    await settle(list);
    expect(list.getPageInfo().pageSize).toBe(50);
    expect(count(list)).toBeGreaterThan(0);
    expect(list.shadowRoot!.querySelectorAll('.pager').length).toBe(1);
    document.body.replaceChildren();
  });
  it('batches local items for load more and infinite modes', async () => {
    const list = await make({ pagingMode: 'loadMore', pageSize: 20 });
    expect(count(list)).toBe(20);
    list.loadMore();
    await settle(list);
    expect(count(list)).toBe(40);
    document.body.replaceChildren();
  });
  it('scrolls to items and round-trips scroll state', async () => {
    const list = await make();
    expect(list.scrollToItem(3, { align: 'center' })).toBe(true);
    expect(list.scrollToItem(9999)).toBe(false);
    const state = list.serializeScrollState();
    expect(list.restoreScrollState(state)).toBe(true);
    expect(list.restoreScrollState('garbage')).toBe(false);
    expect(list.serializePagingState()).toBe('');
    list.applyPagingState('page=2&pageSize=5');
    expect(list.pageSize).toBe(5);
    document.body.replaceChildren();
  });
});
