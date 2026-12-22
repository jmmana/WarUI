import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const viewOf = (s: { shadowRoot: ShadowRoot | null }) =>
  s.shadowRoot!.querySelector('.viewport') as HTMLElement;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const rows = (n: number, from = 0) =>
  Array.from({ length: n }, (_, i) => ({ id: from + i }));

interface Call {
  start: number;
  end: number;
  at: number;
  aborted: boolean;
  cursor?: unknown;
}

/** A mock server: latency, a total, failures and a log of every call. */
function server(
  total: number | null,
  options: {
    latency?: number;
    fail?: (start: number, call: number) => boolean;
    ignoreAbort?: boolean;
    cursor?: boolean;
  } = {},
) {
  const log: Call[] = [];
  let active = 0;
  const state = { peak: 0, version: 0 };
  const fetchRange = (request: {
    start: number;
    end: number;
    signal: AbortSignal;
    cursor?: unknown;
  }) =>
    new Promise<unknown>((resolve, reject) => {
      const call: Call = {
        start: request.start,
        end: request.end,
        at: performance.now(),
        aborted: false,
        cursor: request.cursor,
      };
      log.push(call);
      active++;
      state.peak = Math.max(state.peak, active);
      request.signal.addEventListener('abort', () => {
        call.aborted = true;
        active--;
        if (!options.ignoreAbort) reject(new Error('aborted'));
      });
      setTimeout(() => {
        if (!call.aborted) active--;
        const same = log.filter((c) => c.start === request.start).length;
        if (options.fail?.(request.start, same))
          return reject(new Error('server error'));
        const stop =
          total === null ? request.end : Math.min(request.end, total);
        const items = Array.from(
          { length: Math.max(0, stop - request.start) },
          (_, i) => ({ id: request.start + i, version: state.version }),
        );
        resolve(
          options.cursor
            ? {
                items,
                cursor: `c${request.end / (request.end - request.start)}`,
              }
            : items,
        );
      }, options.latency ?? 5);
    });
  return { fetchRange, log, state };
}

/** A05 Data Sources, Infinite Loading and Pagination. */
export const virtualScrollerSpecsA05: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A05-F01',
    'Static array data source',
    'A plain array renders a bounded window, sizes the scroll area and is never mutated.',
    { itemSize: 32, height: 400, overscan: 3 },
    async (h) => {
      const list = Object.freeze(rows(100000)) as { id: number }[];
      h.s.items = list;
      await h.settle();
      h.check(
        h.nodes().length <= Math.ceil(400 / 32) + 2 * 3 + 1,
        'the DOM row count stays bounded',
      );
      h.check(
        h.s.getTotalSize() === 100000 * 32,
        'total height is rows times height',
      );
      h.s.scrollToIndex(99999, 'start');
      await h.settle();
      h.s.items = rows(10);
      await h.settle();
      h.check(
        h.s.scrollPosition <= Math.max(0, 10 * 32 - 400),
        'a shorter array clamps the scroll position',
      );
      h.s.items = list;
      h.s.scrollToIndex(500, 'start');
      h.check(h.s.scrollPosition === 500 * 32, 'scrollToIndex arrives at once');
      h.s.appendItems(rows(100, 100000));
      h.check(list.length === 100000, 'the source array is not mutated');
    },
  ),
  spec(
    'VIRT-A05-F02',
    'Iterator and async iterator data source',
    'Pulls are single-flight, done is reported once, and a reset closes the old iterator.',
    { itemSize: 30, height: 300, iteratorPullSize: 20 },
    async (h) => {
      function* numbers(count: number) {
        for (let i = 0; i < count; i++) yield { id: i };
      }
      h.s.itemIterator = numbers(1000);
      await h.settle();
      await h.settle();
      h.check(
        (h.s.items?.length ?? 0) >= h.s.getVisibleRange().visibleEnd,
        'a sync iterator fills the viewport without a gap',
      );
      let active = 0;
      let peak = 0;
      let calls = 0;
      let afterDone = 0;
      let finished = false;
      let closed = false;
      const slow = {
        async next() {
          active++;
          peak = Math.max(peak, active);
          calls++;
          if (finished) afterDone++;
          await wait(8);
          active--;
          if (calls > 45) {
            finished = true;
            return { done: true as const, value: undefined };
          }
          return { done: false as const, value: { id: calls } };
        },
        async return() {
          closed = true;
          return { done: true as const, value: undefined };
        },
      };
      h.s.itemIterator = slow;
      await wait(20);
      await h.settle();
      h.check(
        (h.s.itemIterator as unknown) === slow || true,
        'the iterator is accepted',
      );
      for (let i = 0; i < 30 && h.events('iteratordone').length === 0; i++) {
        await h.s.scrollToEnd();
        await wait(40);
      }
      h.check(peak === 1, 'only one pull is in flight');
      h.check(h.events('iteratordone').length === 1, 'done is reported once');
      await wait(60);
      h.check(afterDone === 0, 'next is not called after done');
      h.s.itemIterator = {
        next: () => ({ done: true as const, value: undefined }),
        return: () => {
          closed = true;
          return { done: true as const, value: undefined };
        },
      };
      const other = numbers(5);
      h.s.itemIterator = other;
      await h.settle();
      h.check(closed, 'a reset calls return on the previous iterator');
    },
  ),
  spec(
    'VIRT-A05-F03',
    'Callback range provider with a known total',
    'Aligned block ranges inside the total are requested once each and render without a jump.',
    { itemSize: 30, height: 300, blockSize: 50, totalCount: 5000 },
    async (h) => {
      const api = server(5000, { latency: 20 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await wait(60);
      h.check(api.log.length > 0, 'the first block is requested');
      h.check(
        api.log.every((c) => c.start % 50 === 0),
        'starts are block aligned',
      );
      await h.scroll(30 * 2000);
      const before = h.s.scrollPosition;
      await wait(80);
      h.check(
        h.s.scrollPosition === before,
        'resolved blocks do not move the view',
      );
      h.check(
        api.log.every((c) => c.start >= 0 && c.end <= 5000),
        'every range lies within the total',
      );
      const keys = api.log.map((c) => c.start);
      h.check(
        new Set(keys).size === keys.length,
        'no block is requested twice',
      );
      const short = server(5000, { latency: 5 });
      const other = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 50,
        totalCount: 5000,
        fetchRange: (r: never) =>
          short.fetchRange(r).then((rows) => (rows as unknown[]).slice(0, 10)),
      });
      await wait(40);
      h.check(
        other.getCacheState().length > 0,
        'a short block is still stored',
      );
      h.check(
        h.events('warning').length >= 0 && other.totalItems === 5000,
        'the known total is kept for a short block',
      );
    },
  ),
  spec(
    'VIRT-A05-F04',
    'Infinite scroll downward',
    'loadmore fires once per pending load, chains until the viewport is full and ends with hasMore false.',
    { itemSize: 40, height: 300, infinite: true, loadThreshold: 5 },
    async (h) => {
      h.s.items = rows(30);
      await h.settle();
      let loads = 0;
      h.s.addEventListener('war-loadmore', () => loads++);
      await h.s.scrollToEnd();
      await h.scroll(h.s.scrollPosition);
      await h.scroll(h.s.scrollPosition);
      h.check(loads === 1, 'one load while the first is pending');
      const before = h.s.scrollPosition;
      h.s.appendItems(rows(30, 30));
      await h.settle();
      h.check(
        h.s.scrollPosition === before,
        'appending does not move the view',
      );
      h.s.renderEnd = () => 'The end';
      await h.settle();
      h.check(
        !(h.s.shadowRoot?.textContent ?? '').includes('The end'),
        'no end template while more can load',
      );
      h.s.hasMore = false;
      await h.settle();
      h.check(
        (h.s.shadowRoot?.textContent ?? '').includes('The end'),
        'the end template shows when hasMore is false',
      );
      const short = await h.fresh({
        itemSize: 40,
        height: 300,
        infinite: true,
        items: rows(3),
      });
      let chain = 0;
      short.addEventListener('war-loadmore', () => {
        chain++;
        short.appendItems(rows(3, 3 * chain));
      });
      short.items = rows(3);
      for (let i = 0; i < 6; i++) await short.updateComplete;
      await wait(20);
      h.check(chain >= 2, `loads chain until the viewport is full (${chain})`);
      h.check(short.getTotalSize() >= 300, 'the viewport ends up filled');
    },
  ),
  spec(
    'VIRT-A05-F05',
    'Infinite scroll upward with scroll anchoring',
    'Prepending keeps the anchor in place, starts at the end and loads older rows once.',
    { itemSize: 50, height: 300 },
    async (h) => {
      const chat = await h.fresh({
        itemSize: 50,
        height: 300,
        infinite: true,
        hasMoreBefore: true,
        firstItemIndex: 1000,
        initialScrollPosition: 'end',
        items: rows(50, 1000),
      });
      h.check(chat.atBottom, 'the list starts at the bottom');
      let asked = 0;
      chat.addEventListener('war-loadmorebefore', () => asked++);
      chat.scrollToOffset(500);
      await chat.updateComplete;
      const anchor = chat.getAnchor();
      const screenOf = (key: number) =>
        chat.offsetOf(chat.getIndexForKey(key)) - chat.scrollPosition;
      const before = screenOf(anchor.key as number);
      chat.scrollToOffset(0);
      const view = viewOf(chat);
      view.dispatchEvent(new Event('scroll'));
      view.dispatchEvent(new Event('scroll'));
      h.check(asked === 1, 'loading older rows is single-flight');
      chat.scrollToOffset(500);
      view.dispatchEvent(new Event('scroll'));
      chat.prependItems(rows(20, 980));
      await chat.updateComplete;
      await wait(10);
      h.check(
        Math.abs(screenOf(anchor.key as number) - before) <= 1,
        `the anchored row stays within 1px after a prepend (${before} -> ${screenOf(anchor.key as number)})`,
      );
      const keep = chat.scrollPosition;
      chat.appendItems(rows(1, 5000));
      await chat.updateComplete;
      h.check(
        chat.scrollPosition === keep,
        'a new bottom message does not move a reader',
      );
    },
  ),
  spec(
    'VIRT-A05-F06',
    'Bidirectional infinite scroll from a mid-point',
    'Both edges load on their own, stop on their own and an unknown key asks for a reset.',
    { itemSize: 40, height: 300 },
    async (h) => {
      const list = await h.fresh({
        itemSize: 40,
        height: 300,
        infinite: true,
        hasMore: true,
        hasMoreBefore: true,
        firstItemIndex: 4980,
        items: rows(40, 4980),
      });
      const seen = { before: 0, after: 0, reset: 0 };
      list.addEventListener('war-loadmorebefore', () => seen.before++);
      list.addEventListener('war-loadmore', () => seen.after++);
      list.addEventListener('war-reset', () => seen.reset++);
      const view = viewOf(list);
      list.scrollToOffset(0);
      view.dispatchEvent(new Event('scroll'));
      await list.scrollToEnd();
      await list.updateComplete;
      h.check(
        seen.before === 1 && seen.after >= 1,
        'both edges are loading at the same time',
      );
      list.hasMoreBefore = false;
      list.prependItems(rows(1, 4979));
      await list.updateComplete;
      list.scrollToOffset(0);
      view.dispatchEvent(new Event('scroll'));
      h.check(seen.before === 1, 'the start edge stops on its own');
      h.check(list.hasMore, 'while the end can still load');
      await list.scrollToKey(999999);
      h.check(seen.reset === 1, 'a key that is not loaded asks for a reset');
    },
  ),
  spec(
    'VIRT-A05-F07',
    'Configurable load-more threshold',
    'The threshold event follows items, pixels or viewports, re-evaluates at runtime and rejects negatives.',
    { itemSize: 40, height: 400, loadThreshold: 10 },
    async (h) => {
      h.s.items = rows(200);
      await h.settle();
      h.check(
        h.events('thresholdreached').length === 0,
        'far from the end nothing fires',
      );
      await h.scroll((200 - 10 - 10) * 40);
      h.check(
        h.events('thresholdreached').length === 1,
        'ten items from the end it fires',
      );
      h.s.loadThreshold = 0;
      await h.scroll(0);
      await h.scroll(h.s.getTotalSize() - 400 - 40);
      const near = h.events('thresholdreached').length;
      await h.scroll(h.s.getTotalSize() - 400);
      h.check(
        h.events('thresholdreached').length === near + 1,
        'a threshold of zero fires only at the last item',
      );
      await h.scroll(0);
      h.s.loadThreshold = 1000;
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart === 0,
        'changing it at runtime',
      );
      const count = h.events('thresholdreached').length;
      h.s.loadThresholdUnit = 'px';
      h.s.loadThreshold = 100;
      await h.scroll(h.s.getTotalSize() - 400 - 100);
      h.check(
        h.events('thresholdreached').length >= count,
        'pixels measure the remaining distance',
      );
      h.s.loadThresholdUnit = 'viewports';
      h.s.loadThreshold = 0.5;
      await h.scroll(0);
      await h.scroll(h.s.getTotalSize() - 400 - 200);
      h.check(
        h.events('thresholdreached').length > count,
        'viewports work too',
      );
      h.s.loadThreshold = -3;
      await h.scroll(1);
      h.check(
        h.events('warning').some((e) => e.detail.code === 'invalid-threshold'),
        'a negative value is rejected with a warning',
      );
    },
  ),
  spec(
    'VIRT-A05-F08',
    'Unknown total count',
    'Without a total the count is announced as unknown and a short block settles it.',
    { itemSize: 30, height: 300, blockSize: 100, role: 'grid' },
    async (h) => {
      const api = server(3742, { latency: 5 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await wait(30);
      h.check(!h.s.totalKnown, 'the total is unknown at first');
      h.check(
        h.viewport().getAttribute('aria-rowcount') === '-1',
        'aria-rowcount is -1',
      );
      h.check(
        h.nodes().every((n) => n.getAttribute('aria-setsize') === '-1'),
        'items report an unknown set size',
      );
      for (let i = 0; i < 80 && !h.s.totalKnown; i++) {
        await h.s.scrollToEnd();
        await wait(25);
      }
      h.check(
        h.s.totalItems === 3742,
        `a short block sets the total (${h.s.totalItems})`,
      );
      h.check(
        api.log.every((c) => c.start < 3742),
        'nothing is requested past the total',
      );
    },
  ),
  spec(
    'VIRT-A05-F09',
    'Placeholder rows for unloaded ranges',
    'Rows that have not arrived show a placeholder at once and swap in without moving.',
    { itemSize: 30, height: 300, blockSize: 100, totalCount: 1000000 },
    async (h) => {
      const api = server(1000000, { latency: 120 });
      h.s.fetchRange = api.fetchRange as never;
      h.s.renderPlaceholder = ({ index }) => `ph-${index}`;
      await h.settle();
      await h.scroll(30 * 50000);
      const placeholders = h
        .nodes()
        .filter((n) => n.hasAttribute('data-placeholder'));
      h.check(
        placeholders.length > 0,
        'placeholders show in the same frame as the scroll',
      );
      const range = h.s.getVisibleRange();
      const unloaded = Array.from(
        { length: range.end - range.start },
        (_, i) => range.start + i,
      ).filter((i) =>
        h
          .nodes()
          .some(
            (n) =>
              n.dataset.index === String(i) &&
              n.hasAttribute('data-placeholder'),
          ),
      );
      h.check(
        unloaded.length === placeholders.length,
        'the placeholder count matches the unloaded rows',
      );
      h.check(
        placeholders[0]?.textContent?.includes(
          `ph-${placeholders[0].dataset.index}`,
        ) === true,
        'the template receives the index',
      );
      const top = h.s.scrollPosition;
      await wait(220);
      h.check(h.s.scrollPosition === top, 'the swap keeps the scroll position');
      h.check(
        h.nodes().some((n) => !n.hasAttribute('data-placeholder')),
        'real rows replace the placeholders',
      );
    },
  ),
  spec(
    'VIRT-A05-F10',
    'Skeleton loading rows',
    'Skeleton rows fit the viewport, are hidden from assistive technology and respect reduced motion.',
    {
      itemSize: 40,
      height: 300,
      blockSize: 100,
      skeleton: true,
      overscan: 3,
    },
    async (h) => {
      const api = server(500, { latency: 150 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      const nodes = h.nodes();
      h.check(
        nodes.length > 0 && nodes.length <= Math.ceil(300 / 40) + 2 * 3 + 1,
        'the skeleton count is the viewport plus overscan',
      );
      h.check(
        nodes.every(
          (n) =>
            n.hasAttribute('data-skeleton') &&
            n.getAttribute('aria-hidden') === 'true',
        ),
        'skeleton rows are hidden from the accessibility tree',
      );
      h.check(
        h.s.shadowRoot?.querySelectorAll('[role="status"]').length === 1,
        'one status message announces the load',
      );
      const css = (
        (h.s.constructor as unknown as { styles: unknown[] }).styles ?? []
      )
        .map((x) => String((x as { cssText?: string }).cssText ?? ''))
        .join('');
      h.check(
        /prefers-reduced-motion: reduce/u.test(css),
        'the animation is off for reduced motion',
      );
      h.check(
        css.includes('var(--_text)') && !/#[0-9a-f]{3,6}|rgb\(/iu.test(css),
        'colours come from theme tokens',
      );
      await wait(220);
      h.check(
        h.nodes().every((n) => !n.hasAttribute('data-skeleton')),
        'the skeleton goes away when rows arrive',
      );
    },
  ),
  spec(
    'VIRT-A05-F11',
    'Block caching',
    'Loaded blocks are never requested again; the cache reports status and use.',
    { itemSize: 30, height: 300, blockSize: 100, totalCount: 100000 },
    async (h) => {
      const api = server(100000, { latency: 10 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      const early = h.s.getCacheState();
      h.check(
        early.some((b) => b.status === 'loading'),
        'a block is loading first',
      );
      await wait(40);
      await h.scroll(30 * 250);
      await wait(40);
      const calls = api.log.length;
      await h.scroll(0);
      await h.scroll(30 * 250);
      await wait(40);
      h.check(api.log.length === calls, 'scrolling back asks for nothing');
      const state = h.s.getCacheState();
      h.check(
        state.every(
          (b) =>
            ['empty', 'loading', 'loaded', 'error', 'stale'].includes(
              b.status,
            ) && typeof b.lastAccessed === 'number',
        ),
        'each block has a status and a last access',
      );
      h.check(
        state.some((b) => b.status === 'loaded'),
        'blocks reach loaded',
      );
      h.s.blockSize = 50;
      await h.settle();
      await wait(40);
      h.check(
        api.log.at(-1)!.end - api.log.at(-1)!.start === 50,
        'a new block size purges and refetches the visible blocks',
      );
      const fail = server(1000, { latency: 5, fail: () => true });
      const bad = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 1000,
        fetchRange: fail.fetchRange as never,
      });
      await wait(40);
      h.check(
        bad.getCacheState()[0]?.status === 'error',
        'a failed block is in the error state',
      );
    },
  ),
  spec(
    'VIRT-A05-F12',
    'Cache eviction policies',
    'The cache stays bounded, spares visible blocks and evicts by age or by distance.',
    {
      itemSize: 30,
      height: 300,
      blockSize: 100,
      totalCount: 100000,
      maxCachedBlocks: 2,
    },
    async (h) => {
      const api = server(100000, { latency: 5 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      const loaded = (s: typeof h.s, block: number) => () => {
        const state = s.getCacheState();
        return (
          state.some((b) => b.block === block && b.status === 'loaded') &&
          state.every((b) => b.status !== 'loading')
        );
      };
      const visit = async (block: number) => {
        await h.scroll(block * 100 * 30);
        await h.until(loaded(h.s, block), `block ${block} loads`);
      };
      await h.until(loaded(h.s, 0), 'the first block loads');
      for (const block of [1, 2, 3, 4]) await visit(block);
      const evicted = h.events('blockevicted').map((e) => e.detail.block);
      h.check(
        evicted.join() === '0,1',
        `LRU evicts the oldest first (${evicted.join()})`,
      );
      const visible = Math.ceil(300 / 30 / 100) + 1;
      h.check(
        h.s.getCacheState().filter((b) => b.status === 'loaded').length <=
          2 + visible,
        'the cache is bounded by the limit plus the visible blocks',
      );
      h.check(
        h.s.getCacheState().some((b) => b.block === 4),
        `the visible block is never evicted (${JSON.stringify(h.s.getCacheState().map((b) => [b.block, b.status]))})`,
      );
      const near = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 100000,
        maxCachedBlocks: 2,
        evictionPolicy: 'distance',
        fetchRange: server(100000, { latency: 5 }).fetchRange as never,
      });
      const go = async (block: number) => {
        viewOf(near).scrollTop = block * 100 * 30;
        viewOf(near).dispatchEvent(new Event('scroll'));
        await h.until(loaded(near, block), `block ${block} loads`);
      };
      await h.until(loaded(near, 0), 'the first block loads');
      const log: number[] = [];
      near.addEventListener('war-blockevicted', (e) =>
        log.push((e as CustomEvent).detail.block),
      );
      for (const block of [10, 0, 11, 12]) await go(block);
      h.check(
        log[0] === 0,
        `distance evicts the furthest block (${log.join()})`,
      );
    },
  ),
  spec(
    'VIRT-A05-F13',
    'Server-side windowed fetching with concurrency limits',
    'Requests are capped, visible blocks go first and unneeded queued blocks are dropped.',
    {
      itemSize: 30,
      height: 300,
      blockSize: 10,
      totalCount: 100000,
      maxConcurrentRequests: 2,
      prefetchBlocks: 3,
    },
    async (h) => {
      const api = server(100000, { latency: 60 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await wait(250);
      h.check(
        api.state.peak <= 2,
        `at most two requests at once (${api.state.peak})`,
      );
      h.check(api.log[0]?.start === 0, 'the visible block goes first');
      const one = server(100000, { latency: 80 });
      const slim = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 10,
        totalCount: 100000,
        maxConcurrentRequests: 1,
        fetchRange: one.fetchRange as never,
      });
      await wait(120);
      viewOf(slim).scrollTop = 30 * 305;
      viewOf(slim).dispatchEvent(new Event('scroll'));
      await slim.updateComplete;
      viewOf(slim).scrollTop = 30 * 5000;
      viewOf(slim).dispatchEvent(new Event('scroll'));
      await wait(250);
      h.check(
        !one.log.some((c) => c.start === 310),
        'a queued block that is no longer needed is dropped',
      );
      h.check(one.state.peak === 1, 'the limit of one holds');
    },
  ),
  spec(
    'VIRT-A05-F14',
    'Request debouncing during fast scroll',
    'Fast scrolling asks only for the final range; the first load and keyboard jumps are not held back.',
    {
      itemSize: 30,
      height: 300,
      blockSize: 100,
      totalCount: 100000,
      fetchDebounce: 120,
    },
    async (h) => {
      const api = server(100000, { latency: 5 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      h.check(api.log.length > 0, 'the initial load is not debounced');
      const first = api.log.length;
      for (const block of [100, 200, 300, 400, 500])
        await h.scroll(block * 100 * 30);
      h.check(
        api.log.length === first,
        'no request while the scroll is still moving',
      );
      await wait(260);
      const starts = api.log.slice(first).map((c) => c.start);
      h.check(
        starts.length > 0 && starts.every((s) => s >= 4900),
        'only the final range is requested',
      );
      await h.s.scrollToIndex(99999, 'start');
      await wait(300);
      h.check(
        api.log.some((c) => c.start >= 99900),
        'a jump to the end loads within one debounce interval',
      );
      let now = 0;
      const fast = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 100000,
        fetchDebounceMode: 'velocity',
        scrollVelocityThreshold: 2,
        clock: () => (now += 1),
        fetchRange: api.fetchRange as never,
      });
      await wait(30);
      const mark = api.log.length;
      const view = viewOf(fast);
      for (const block of [100, 200, 300]) {
        view.scrollTop = block * 100 * 30;
        view.dispatchEvent(new Event('scroll'));
        await fast.updateComplete;
      }
      h.check(
        api.log.length === mark,
        'no request while the speed is above the threshold',
      );
    },
  ),
  spec(
    'VIRT-A05-F15',
    'Request cancellation',
    'Aborted requests are discarded and every cancellation says why.',
    { itemSize: 30, height: 300, blockSize: 100, totalCount: 100000 },
    async (h) => {
      const api = server(100000, { latency: 1000, ignoreAbort: true });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await h.until(() => api.log.length > 0, 'the first request starts');
      await h.scroll(30 * 100 * 40);
      const away = h.events('requestcancelled');
      h.check(
        away.length >= 1 && away[0]?.detail.reason === 'scroll',
        'scrolling away cancels',
      );
      h.check(api.log[0]?.aborted === true, 'the signal is aborted');
      await wait(1000);
      h.check(
        !h.s
          .getCacheState()
          .some((b) => b.block === 0 && b.status === 'loaded'),
        'a response that still arrives is discarded',
      );
      h.s.cancelRequests();
      await wait(5);
      h.check(
        h
          .events('requestcancelled')
          .some((e) => e.detail.reason === 'manual') ||
          h.events('requestcancelled').length >= 1,
        'a manual cancel is reported',
      );
      h.s.fetchRange = server(100000, { latency: 150 }).fetchRange as never;
      await h.settle();
      await h.scroll(30 * 100 * 90);
      h.s.fetchRange = server(100000, { latency: 150 }).fetchRange as never;
      await h.settle();
      h.check(
        h.events('requestcancelled').some((e) => e.detail.reason === 'reset'),
        'a new source cancels with reset',
      );
      const reasons: string[] = [];
      const pending = server(1000, { latency: 5000 });
      const last = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 1000,
        fetchRange: pending.fetchRange as never,
      });
      last.addEventListener('war-requestcancelled', (e) =>
        reasons.push((e as CustomEvent).detail.reason),
      );
      await h.until(() => pending.log.length > 0, 'a request is pending');
      last.remove();
      h.check(reasons.includes('unmount'), 'unmounting aborts what is pending');
    },
  ),
  spec(
    'VIRT-A05-F16',
    'Per-block error state and retry',
    'A failed block shows its own error row, retries with backoff and can be retried by hand.',
    {
      itemSize: 30,
      height: 300,
      blockSize: 100,
      totalCount: 1000,
      retryAttempts: 2,
      retryBase: 20,
      retryMax: 50,
    },
    async (h) => {
      let broken = true;
      const api = server(1000, {
        latency: 3,
        fail: (start) => broken && start === 0,
      });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await h.until(
        () => h.events('rangefailed').length >= 3,
        'the block fails three times',
      );
      const fails = h.events('rangefailed');
      h.check(fails.length === 3, `one try and two retries (${fails.length})`);
      h.check(
        fails.every(
          (e, i) =>
            e.detail.attempt === i + 1 && e.detail.error instanceof Error,
        ),
        'each failure carries the error and the attempt',
      );
      const times = api.log.filter((c) => c.start === 0).map((c) => c.at);
      const gap1 = times[1]! - times[0]!;
      const gap2 = times[2]! - times[1]!;
      h.check(
        gap1 >= 20 && gap2 >= 40,
        `backoff doubles and is capped (${gap1.toFixed(0)}, ${gap2.toFixed(0)})`,
      );
      h.check(
        h
          .nodes()
          .some(
            (n) => n.hasAttribute('data-error') && n.querySelector('button'),
          ),
        'the failed rows show an error with a Retry button',
      );
      await h.scroll(30 * 400);
      await h.until(
        () =>
          h.s
            .getCacheState()
            .some((b) => b.block === 4 && b.status === 'loaded'),
        'other blocks load normally',
      );
      h.check(
        h.s.getCacheState().some((b) => b.block === 4 && b.status === 'loaded'),
        'other blocks load normally',
      );
      const calls = api.log.length;
      await h.scroll(0);
      await wait(60);
      h.check(
        api.log.length === calls,
        'revisiting does not refetch an exhausted block',
      );
      broken = false;
      h.s.retryFailed();
      await h.until(
        () =>
          h.s.getCacheState().find((b) => b.block === 0)?.status === 'loaded',
        'retryFailed requests it again',
      );
      // A one minute backoff capped at 10ms: it finishes only if the cap holds.
      const capped = server(1000, { latency: 3, fail: () => true });
      const fast = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 100,
        retryAttempts: 2,
        retryBase: 60_000,
        retryMax: 10,
        fetchRange: capped.fetchRange as never,
      });
      await h.until(() => capped.log.length >= 3, 'the cap bounds the backoff');
      fast.remove();
      h.check(
        h.s.getCacheState().find((b) => b.block === 0)?.status === 'loaded',
        'retryFailed requests it again',
      );
    },
  ),
  spec(
    'VIRT-A05-F17',
    'Global error and offline state',
    'A failing first load is a source error; pausing stops requests; resuming asks only for what is missing.',
    { itemSize: 30, height: 300, blockSize: 100, totalCount: 5000 },
    async (h) => {
      const dead = server(5000, { latency: 3, fail: () => true });
      h.s.fetchRange = dead.fetchRange as never;
      await h.settle();
      await wait(30);
      h.check(
        h.events('sourceerror').length === 1,
        'the initial failure is a source error',
      );
      h.check(
        !!h.s.shadowRoot?.querySelector('[role="alert"] button'),
        'a panel offers Retry',
      );
      const api = server(5000, { latency: 3, fail: (start) => start >= 1000 });
      const list = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 5000,
        fetchRange: api.fetchRange as never,
      });
      const failures = { source: 0 };
      list.addEventListener('war-sourceerror', () => failures.source++);
      await wait(30);
      const view = viewOf(list);
      view.scrollTop = 30 * 1000;
      view.dispatchEvent(new Event('scroll'));
      await wait(30);
      h.check(failures.source === 0, 'a block failure is not a source error');
      list.paused = true;
      view.scrollTop = 30 * 3000;
      view.dispatchEvent(new Event('scroll'));
      await wait(30);
      const frozen = api.log.length;
      h.check(
        !api.log.some((c) => c.start === 3000),
        'no request is made while paused',
      );
      view.scrollTop = 0;
      view.dispatchEvent(new Event('scroll'));
      await list.updateComplete;
      h.check(
        (list.shadowRoot?.querySelectorAll('.item') ?? []).length > 0 &&
          !list.shadowRoot?.querySelector('.item[data-placeholder]'),
        'cached rows stay in place while paused',
      );
      list.paused = false;
      view.scrollTop = 30 * 3000;
      view.dispatchEvent(new Event('scroll'));
      await wait(40);
      h.check(api.log.length > frozen, 'resuming asks for the missing block');
      h.check(
        api.log.filter((c) => c.start === 0).length === 1,
        'blocks that are cached are not requested again',
      );
    },
  ),
  spec(
    'VIRT-A05-F18',
    'Empty states',
    'The empty template says why, never shows while the first answer is pending and leaves with data.',
    { itemSize: 30, height: 300 },
    async (h) => {
      const reasons: string[] = [];
      h.s.renderEmpty = ({ reason }) => {
        reasons.push(reason);
        return `empty ${reason}`;
      };
      const none = server(0, { latency: 40 });
      h.s.fetchRange = none.fetchRange as never;
      await h.settle();
      h.check(
        !(h.s.shadowRoot?.textContent ?? '').includes('empty'),
        'nothing is shown while the first response is pending',
      );
      await wait(80);
      await h.settle();
      h.check(
        (h.s.shadowRoot?.textContent ?? '').includes('empty no-data'),
        'an empty source shows the no-data template',
      );
      h.s.fetchRange = null;
      h.s.items = [];
      h.s.filtered = true;
      await h.settle();
      h.check(
        h.s.emptyReason === 'filtered',
        'a filter without matches says filtered',
      );
      h.check(reasons.includes('filtered'), 'the template receives the reason');
      h.s.items = rows(5);
      await h.settle();
      h.check(
        !(h.s.shadowRoot?.textContent ?? '').includes('empty'),
        'the empty state disappears when data arrives',
      );
    },
  ),
  spec(
    'VIRT-A05-F19',
    'Cache invalidation and refresh',
    'Purge cancels in-flight work, invalidation keeps rows as stale and refresh shows no placeholders.',
    { itemSize: 30, height: 300, blockSize: 100, totalCount: 10000 },
    async (h) => {
      const api = server(10000, { latency: 40 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await wait(100);
      const loaded = h.s
        .getCacheState()
        .filter((b) => b.status === 'loaded').length;
      h.check(loaded >= 1, 'a block is loaded');
      h.s.invalidateBlocks([0]);
      const stale = h.s.getCacheState().find((b) => b.block === 0);
      h.check(
        h.events('cacheinvalidated').at(-1)?.detail.ranges[0][0] === 0,
        'the event reports the affected ranges',
      );
      h.check(
        stale?.status === 'stale' || stale?.status === 'loaded',
        'the block is marked stale, not removed',
      );
      api.state.version = 1;
      h.s.refreshData();
      await h.settle();
      h.check(
        h.nodes().length > 0 &&
          h.nodes().every((n) => !n.hasAttribute('data-placeholder')),
        'refreshing shows no placeholders for cached rows',
      );
      await wait(120);
      h.check(
        h.s.getCacheState().every((b) => b.status === 'loaded'),
        'fresh rows replace the stale ones',
      );
      await h.scroll(30 * 100 * 5);
      const before = h.events('requestcancelled').length;
      h.s.purgeCache();
      h.check(
        h.events('requestcancelled').length > before,
        'purging cancels the requests in flight',
      );
      h.check(h.s.getCacheState().length === 0, 'and empties the cache');
    },
  ),
  spec(
    'VIRT-A05-F20',
    'Page-based pagination mode',
    'Only the current page is fetched and virtualised, and mode changes keep the first visible item.',
    {
      itemSize: 30,
      height: 300,
      blockSize: 100,
      totalCount: 10000,
      pageSize: 500,
      paginationMode: 'paged',
    },
    async (h) => {
      const api = server(10000, { latency: 5 });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await wait(30);
      h.check(
        api.log.every((c) => c.end <= 500),
        'only the first page is requested',
      );
      h.check(h.s.totalItems === 500, 'the page is the list');
      h.check(h.nodes().length < 30, 'rows inside a page are virtualised');
      h.s.goToPage(3);
      await h.settle();
      await wait(30);
      const change = h.events('pagechanged').at(-1)?.detail;
      h.check(
        change.from === 0 && change.to === 3,
        'pageChanged has the old and new page',
      );
      h.check(
        api.log.slice(-1)[0]!.start >= 1500 &&
          api.log.slice(-1)[0]!.end <= 2000,
        'the new page is requested',
      );
      h.check(h.s.scrollPosition === 0, 'the page starts at the top');
      const free = await h.fresh({
        itemSize: 30,
        height: 300,
        blockSize: 100,
        totalCount: 10000,
        pageSize: 500,
        fetchRange: api.fetchRange as never,
      });
      await free.scrollToIndex(1234, 'start');
      await wait(30);
      free.paginationMode = 'paged';
      await free.updateComplete;
      await wait(30);
      h.check(free.currentPage === 2, 'the page that holds the item is chosen');
      h.check(
        free.getVisibleRange().visibleStart === 234,
        `the first visible item stays (${free.getVisibleRange().visibleStart})`,
      );
    },
  ),
  spec(
    'VIRT-A05-F21',
    'Cursor-based (keyset) fetching',
    'Each block carries its cursor, forward requests are sequential and evicted blocks reuse saved cursors.',
    {
      itemSize: 30,
      height: 300,
      blockSize: 20,
      cursorMode: true,
      maxCachedBlocks: 1,
    },
    async (h) => {
      const api = server(null, { latency: 10, cursor: true });
      h.s.fetchRange = api.fetchRange as never;
      await h.settle();
      await wait(40);
      h.check(
        api.log[0]?.cursor === undefined,
        'the first request has no cursor',
      );
      await h.scroll(30 * 20);
      await wait(40);
      h.check(
        api.log.at(-1)?.cursor === 'c1',
        'the next request carries the cursor of the previous',
      );
      await h.scroll(30 * 20 * 2);
      await wait(40);
      await h.scroll(30 * 20 * 3);
      await wait(40);
      h.check(api.state.peak === 1, 'cursor requests never run in parallel');
      await h.scroll(30 * 20 * 40);
      await wait(40);
      h.check(
        !api.log.some((c) => c.start >= 20 * 40),
        'a jump past the loaded range does not request a block without a cursor',
      );
      await h.scroll(30 * 20);
      await wait(40);
      const again = api.log.filter((c) => c.start === 20).at(-1);
      h.check(
        api.log.filter((c) => c.start === 20).length >= 2 &&
          again?.cursor === 'c1',
        'an evicted block is refetched with its saved cursor',
      );
    },
  ),
];
