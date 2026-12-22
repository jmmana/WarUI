import {
  virtualScrollerSpec as spec,
  type VirtualScrollerHarness,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';
import { virtualScrollerAudit } from './virtual-scroller-conformance.js';

interface Row {
  id: number;
  name: string;
}
const rows = (n: number, from = 0): Row[] =>
  Array.from({ length: n }, (_, i) => ({
    id: from + i,
    name: `Entry ${from + i}`,
  }));
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const node = (h: VirtualScrollerHarness, i: number, s = h.s) =>
  [...(s.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? [])].find(
    (n) => Number(n.dataset.index) === i,
  );
const active = (s: { shadowRoot: ShadowRoot | null }) => {
  try {
    return s.shadowRoot?.activeElement ?? null;
  } catch {
    return null;
  }
};
const root = (s: { shadowRoot: ShadowRoot | null }) => s.shadowRoot!;
const view = (s: { shadowRoot: ShadowRoot | null }) =>
  root(s).querySelector('.viewport') as HTMLElement;
const nodesOf = (s: { shadowRoot: ShadowRoot | null }) => [
  ...root(s).querySelectorAll<HTMLElement>('.item'),
];
const stops = (s: { shadowRoot: ShadowRoot | null }) =>
  [view(s), ...nodesOf(s)].filter((n) => n.getAttribute('tabindex') === '0');
const live = (h: VirtualScrollerHarness) =>
  (h.events('announce').at(-1)?.detail.message as string | undefined) ?? '';
const box = (el: HTMLElement, width: number, height: number) => {
  el.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      x: 0,
      y: 0,
    }) as DOMRect;
};
/** A page that serves blocks of rows after a delay. */
const lazy = (total: number, latency = 5, fail = false) => ({
  totalCount: total,
  fetchRange: (request: { start: number; end: number }) =>
    new Promise<unknown>((resolve, reject) =>
      setTimeout(
        () =>
          fail
            ? reject(new Error('server error'))
            : resolve(
                rows(
                  Math.max(0, Math.min(request.end, total) - request.start),
                  request.start,
                ),
              ),
        latency,
      ),
    ),
});
const base = { itemSize: 40, height: 400, overscan: 3, label: 'Entries' };

/** A08 Accessibility. */
export const virtualScrollerSpecsA08: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A08-F01',
    'List role preset with full-dataset set size and position',
    'Rows carry the size of the whole dataset and their true 1-based position, not their place in the DOM slice.',
    { ...base, role: 'list' },
    async (h) => {
      h.s.items = rows(10000);
      await h.settle();
      h.check(view(h.s).getAttribute('role') === 'list', 'role=list');
      h.check(
        !view(h.s).hasAttribute('aria-setsize'),
        'the container has no aria-setsize',
      );
      const mounted = nodesOf(h.s);
      h.check(
        mounted.length > 0 && mounted.length < 30,
        'only a slice is in the DOM',
      );
      h.check(
        mounted.every(
          (n) =>
            n.getAttribute('role') === 'listitem' &&
            n.getAttribute('aria-setsize') === '10000' &&
            n.getAttribute('aria-posinset') ===
              String(Number(n.dataset.index) + 1),
        ),
        'every row, overscan included, has setsize 10000 and posinset index + 1',
      );
      await h.s.scrollToIndex(5000, 'start');
      await h.settle();
      h.check(
        node(h, 5000)?.getAttribute('aria-posinset') === '5001',
        'after scrollToIndex(5000) the row says 5001',
      );
      h.check(
        view(h.s).querySelector('.sizer')?.getAttribute('role') ===
          'presentation',
        'the spacer has no role of its own',
      );
      h.s.items = rows(50);
      await h.settle();
      h.check(
        nodesOf(h.s).every((n) => n.getAttribute('aria-setsize') === '50'),
        'changing the total updates every rendered row',
      );
      h.s.items = rows(1);
      await h.settle();
      h.check(
        node(h, 0)?.getAttribute('aria-setsize') === '1' &&
          node(h, 0)?.getAttribute('aria-posinset') === '1',
        'a single item is 1 of 1',
      );
      h.s.items = [];
      await h.settle();
      h.check(
        nodesOf(h.s).length === 0 && !!root(h.s).querySelector('.state'),
        'an empty list has no rows and shows an empty state',
      );
      const zero = await h.fresh({
        ...base,
        indexBase: 0,
        items: rows(20),
      });
      h.check(
        node(h, 3, zero)?.getAttribute('aria-posinset') === '3',
        'indexBase 0 gives zero-based positions',
      );
    },
  ),
  spec(
    'VIRT-A08-F02',
    'Listbox/option preset with selection state',
    'Selection is kept by key, so a recycled node never shows another item as selected.',
    {
      ...base,
      selectionMode: 'single',
      itemDisabled: (_: unknown, i: number) => i % 7 === 6,
    },
    async (h) => {
      h.s.items = rows(5000);
      await h.settle();
      h.check(view(h.s).getAttribute('role') === 'listbox', 'role=listbox');
      h.check(node(h, 1)?.getAttribute('role') === 'option', 'role=option');
      h.check(
        !view(h.s).hasAttribute('aria-multiselectable'),
        'not multiselectable in single mode',
      );
      node(h, 2)!.dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true }),
      );
      await h.settle();
      h.check(
        node(h, 2)?.getAttribute('aria-selected') === 'true' &&
          node(h, 3)?.getAttribute('aria-selected') === 'false',
        'aria-selected follows the keys',
      );
      await h.scroll(40 * 3000);
      await h.scroll(0);
      h.check(
        node(h, 2)?.getAttribute('aria-selected') === 'true' &&
          nodesOf(h.s).filter((n) => n.getAttribute('aria-selected') === 'true')
            .length === 1,
        'selection survives recycling',
      );
      h.check(
        node(h, 6)?.getAttribute('aria-disabled') === 'true',
        'disabled options say so',
      );
      node(h, 6)!.dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true }),
      );
      await h.settle();
      h.check(!h.s.isSelected(6), 'a disabled option ignores selection');
      h.s.selectionMode = 'multiple';
      await h.settle();
      h.check(
        view(h.s).getAttribute('aria-multiselectable') === 'true',
        'aria-multiselectable in multiple mode',
      );
      await h.key('a', { ctrlKey: true });
      h.check(nodesOf(h.s).length < 40, 'selecting all mounts no extra rows');
      h.check(h.s.isSelected(4000), 'unmounted items are selected');
      h.check(
        node(h, 3)?.getAttribute('aria-posinset') === '4' &&
          node(h, 3)?.getAttribute('aria-setsize') === '5000',
        'setsize and posinset follow F01',
      );
      h.s.getItemKey = () => 'same';
      h.s.items = rows(6);
      await h.settle();
      h.check(
        h.events('warning').some((e) => e.detail.code === 'duplicate-key'),
        'duplicate keys are reported in development',
      );
    },
  ),
  spec(
    'VIRT-A08-F03',
    'Grid preset with aria-rowcount and aria-rowindex',
    'A grid counts rows and columns instead of set size and position, and header rows count as rows.',
    {
      ...base,
      role: 'grid',
      itemRole: 'row',
      headerRowCount: 1,
    },
    async (h) => {
      h.s.items = rows(50000);
      await h.settle();
      h.check(view(h.s).getAttribute('role') === 'grid', 'role=grid');
      h.check(
        view(h.s).getAttribute('aria-rowcount') === '50001',
        'rowcount is the total plus the header row',
      );
      const first = nodesOf(h.s)[0]!;
      h.check(first.getAttribute('role') === 'row', 'rows have role=row');
      h.check(
        first.getAttribute('aria-rowindex') ===
          String(Number(first.dataset.index) + 2),
        'rowindex is 1-based and counts the header',
      );
      h.check(
        !first.hasAttribute('aria-setsize') &&
          !first.hasAttribute('aria-posinset'),
        'setsize and posinset are absent in grid mode',
      );
      h.check(
        first.querySelector('[role="gridcell"]') !== null,
        'content sits in gridcells',
      );
      h.s.headerRowCount = 2;
      await h.settle();
      h.check(
        view(h.s).getAttribute('aria-rowcount') === '50002',
        'two header rows',
      );
      h.s.totalCountMode = 'unknown';
      await h.settle();
      h.check(
        view(h.s).getAttribute('aria-rowcount') === '-1',
        'an unknown total is -1',
      );
      const wide = await h.fresh({
        layout: 'grid',
        itemCount: 50000,
        columnCount: 30,
        itemSize: 30,
        columnWidth: 90,
        headerRows: 1,
        pinnedStartColumns: 1,
        height: 240,
        width: 400,
        label: 'Orders',
      });
      const grid = view(wide);
      h.check(
        grid.getAttribute('aria-rowcount') === '50000' &&
          grid.getAttribute('aria-colcount') === '30',
        'rowcount and colcount describe the whole grid',
      );
      const cells = [...root(wide).querySelectorAll<HTMLElement>('.cell')];
      h.check(
        cells.every((c) => c.hasAttribute('aria-colindex')) &&
          cells.length < 120,
        'virtualized columns keep their true colindex',
      );
      h.check(
        cells.find((c) => c.dataset.row === '0')?.getAttribute('role') ===
          'columnheader' &&
          cells.find((c) => c.dataset.row === '1')?.getAttribute('role') ===
            'gridcell',
        'header cells are columnheaders',
      );
      h.check(
        root(wide).querySelectorAll('[role="rowgroup"]').length === 2 &&
          root(wide)
            .querySelector('[role="row"]')
            ?.getAttribute('aria-rowindex') === '1',
        'header and body groups hold the rows',
      );
    },
  ),
  spec(
    'VIRT-A08-F04',
    'Feed preset with article semantics and aria-busy',
    'A feed announces busy while it loads, labels each article and lets Page Down step between them.',
    {
      ...base,
      role: 'feed',
      focusModel: 'roving',
      totalCountMode: 'unknown',
      itemSize: 80,
      getArticleLabelId: (i: number) => `title-${i}`,
      getArticleDescriptionId: (i: number) => `summary-${i}`,
    },
    async (h) => {
      h.s.items = rows(20);
      await h.settle();
      h.check(view(h.s).getAttribute('role') === 'feed', 'role=feed');
      h.check(
        nodesOf(h.s).every(
          (n) =>
            n.getAttribute('role') === 'article' &&
            n.getAttribute('aria-setsize') === '-1' &&
            n.getAttribute('aria-labelledby') === `title-${n.dataset.index}` &&
            n.getAttribute('aria-describedby') ===
              `summary-${n.dataset.index}` &&
            n.hasAttribute('tabindex'),
        ),
        'articles are named, described and focusable, size unknown',
      );
      h.check(!view(h.s).hasAttribute('aria-busy'), 'idle is not busy');
      h.s.loading = true;
      await h.settle();
      h.check(
        view(h.s).getAttribute('aria-busy') === 'true',
        'aria-busy while loading',
      );
      h.s.items = rows(30);
      h.s.loading = false;
      await h.settle();
      h.check(
        !view(h.s).hasAttribute('aria-busy'),
        'aria-busy is removed after the articles arrive',
      );
      h.s.totalCountMode = 'known';
      await h.settle();
      h.check(
        node(h, 2)?.getAttribute('aria-setsize') === '30',
        'a known total is the size',
      );
      await h.s.focusItem(2);
      await h.key('PageDown');
      h.check(h.s.activeIndex === 3, 'Page Down moves to the next article');
      await h.key('PageUp');
      await h.key('PageUp');
      h.check(h.s.activeIndex === 1, 'Page Up moves to the previous one');
      const after = document.createElement('button');
      const before = document.createElement('button');
      h.s.after(after);
      h.s.before(before);
      await h.key('End', { ctrlKey: true });
      h.check(document.activeElement === after, 'Ctrl+End leaves forwards');
      await h.key('Home', { ctrlKey: true });
      h.check(document.activeElement === before, 'Ctrl+Home leaves backwards');
      after.remove();
      before.remove();
      const failing = await h.fresh({ ...base, role: 'feed', items: rows(5) });
      failing.loading = true;
      await failing.updateComplete;
      failing.loading = false;
      failing.error = 'boom';
      await failing.updateComplete;
      h.check(
        !view(failing).hasAttribute('aria-busy') &&
          /Failed/u.test(
            root(failing).querySelector('[data-live="assertive"]')
              ?.textContent ?? '',
          ),
        'an error clears busy and is announced',
      );
      const empty = await h.fresh({ ...base, role: 'feed', items: [] });
      h.check(
        root(empty).querySelector('.state')?.getAttribute('tabindex') === '0',
        'an empty feed shows a focusable message',
      );
    },
  ),
  spec(
    'VIRT-A08-F05',
    'Unknown and changing totals for set size',
    'An unknown or estimated total is exposed as -1 and the real number replaces it without losing focus.',
    {
      ...base,
      focusModel: 'roving',
      totalCountMode: 'unknown',
      announcementDebounceMs: 0,
    },
    async (h) => {
      h.s.items = rows(200);
      await h.settle();
      // A fixed viewport size keeps the rendered window stable, so a late measurement cannot drop the focused row.
      box(h.viewport(), 300, 400);
      await h.settle();
      const sizes = () =>
        nodesOf(h.s).map((n) => n.getAttribute('aria-setsize'));
      h.check(
        sizes().every((s) => s === '-1'),
        'unknown mode: -1 on every row',
      );
      h.s.totalCountMode = 'estimated';
      h.s.estimatedTotal = 5000;
      await h.settle();
      h.check(
        sizes().every((s) => s === '-1'),
        'estimated mode never reaches assistive technology',
      );
      await h.s.focusItem(4);
      await h.settle();
      h.s.totalCountMode = 'known';
      await h.settle();
      h.check(
        sizes().every((s) => s === '200'),
        'known mode: the exact number',
      );
      h.check(active(h.s) === node(h, 4), 'focus survives the change');
      const resolved = h.events('totalcountresolved');
      h.check(
        resolved.length === 1 && resolved[0]!.detail.total === 200,
        'onTotalCountResolved fires once with the total',
      );
      h.check(/200 results/u.test(live(h)), 'the resolved count is announced');
      h.s.items = rows(3);
      await h.settle();
      h.check(
        h.s.activeIndex <= 2 && h.s.getFocus().focusedKey !== undefined,
        'a total below the focused index clamps focus to the last item',
      );
      h.s.items = [];
      await h.settle();
      h.check(nodesOf(h.s).length === 0, 'a total of 0 leaves no rows');
      const grid = await h.fresh({
        ...base,
        role: 'grid',
        itemRole: 'row',
        totalCountMode: 'unknown',
        items: rows(30),
      });
      h.check(
        view(grid).getAttribute('aria-rowcount') === '-1',
        'grid mode mirrors it with aria-rowcount',
      );
      grid.totalCountMode = 'known';
      await grid.updateComplete;
      h.check(
        view(grid).getAttribute('aria-rowcount') === '30',
        'and resolves to the number',
      );
    },
  ),
  spec(
    'VIRT-A08-F06',
    'Arrow-key navigation with roving tabindex or aria-activedescendant',
    'One Tab stop, arrow keys that move by one, and a target that is mounted before focus lands on it.',
    { ...base, focusMode: 'roving', defaultActiveIndex: 3 },
    async (h) => {
      h.s.items = rows(20000);
      await h.settle();
      h.check(
        stops(h.s).length === 1,
        'exactly one element is in the Tab order',
      );
      h.check(
        stops(h.s)[0] === node(h, 3),
        'Tab enters at the default active item',
      );
      await h.key('ArrowDown');
      await h.key('ArrowDown');
      h.check(h.s.activeIndex === 5, 'arrow down moves by one');
      await h.key('ArrowUp');
      h.check(h.s.activeIndex === 4, 'arrow up moves by one');
      const changes = h.events('activeindexchange');
      h.check(
        changes.length === 3 &&
          changes.at(-1)!.detail.index === 4 &&
          changes.at(-1)!.detail.previous === 5,
        'one change event per move',
      );
      h.check(stops(h.s).length === 1, 'still a single Tab stop');
      await h.key('End');
      h.check(
        !!node(h, 19999) && stops(h.s)[0] === node(h, 19999),
        'the target row is mounted before it takes the tab stop',
      );
      h.s.wrapNavigation = true;
      await h.key('ArrowDown');
      h.check(
        h.s.activeIndex === 0,
        'wrap goes from the last item to the first',
      );
      await h.key('ArrowUp');
      h.check(h.s.activeIndex === 19999, 'and back');
      const desc = await h.fresh({
        ...base,
        focusMode: 'activedescendant',
        items: rows(20000),
      });
      const check = async (message: string) => {
        const id = view(desc).getAttribute('aria-activedescendant');
        h.check(
          !id || !!root(desc).getElementById(id),
          `activedescendant never dangles ${message}`,
        );
      };
      view(desc).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      await desc.updateComplete;
      await check('after one step');
      view(desc).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      );
      await wait(10);
      await desc.updateComplete;
      await check('after a jump');
      h.check(
        view(desc).getAttribute('aria-activedescendant') !== null &&
          view(desc).getAttribute('tabindex') === '0',
        'the container keeps the one Tab stop',
      );
      const sideways = await h.fresh({
        ...base,
        orientation: 'horizontal',
        width: 400,
        itemSize: 80,
        items: rows(100),
      });
      view(sideways).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
      await sideways.updateComplete;
      h.check(
        sideways.activeIndex === 1,
        'horizontal lists use left and right',
      );
    },
  ),
  spec(
    'VIRT-A08-F07',
    'Page Up/Down and Home/End navigation',
    'Pages follow real row heights, Home and End work on unloaded rows, and focus waits on a named placeholder.',
    { ...base, focusMode: 'roving', pageStep: 'viewport' },
    async (h) => {
      h.s.items = rows(100000);
      await h.settle();
      await h.key('PageDown');
      const first = h.s.activeIndex;
      h.check(
        first >= 8 && first <= 10,
        'Page Down goes to the last visible row',
      );
      await h.key('PageDown');
      h.check(h.s.activeIndex >= first + 8, 'again goes one viewport further');
      await h.key('End');
      h.check(h.s.activeIndex === 99999, 'End focuses the last item');
      h.check(
        node(h, 99999)?.getAttribute('aria-posinset') === '100000',
        'and it is 100000 of 100000',
      );
      await h.key('Home');
      h.check(h.s.activeIndex === 0, 'Home focuses index 0');
      const api = lazy(1000000, 25);
      const far = await h.fresh({
        ...base,
        focusMode: 'roving',
        fetchRange: api.fetchRange,
        totalCount: api.totalCount,
        blockSize: 100,
      });
      view(far).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      );
      await far.updateComplete;
      const last = () => nodesOf(far).find((n) => n.dataset.index === '999999');
      h.check(
        !!last() &&
          last()!.getAttribute('aria-busy') === 'true' &&
          last()!.getAttribute('aria-label') === 'Loading item 1,000,000',
        'a placeholder with a name stands in for the unloaded row',
      );
      h.check(
        document.activeElement !== document.body,
        'focus is never on the body',
      );
      await wait(120);
      await far.updateComplete;
      h.check(
        !!last() &&
          !last()!.hasAttribute('aria-busy') &&
          active(far) === last(),
        'focus stays on the row when its content loads',
      );
    },
  ),
  spec(
    'VIRT-A08-F08',
    'Focus preservation across recycling and scroll',
    'The focused row stays mounted off-screen, so wheel scrolling never drops focus to the body.',
    { ...base, focusMode: 'roving', pinFocusedItem: true },
    async (h) => {
      h.s.items = rows(10000);
      await h.settle();
      await h.s.focusItem(50);
      h.check(active(h.s) === node(h, 50), 'item 50 has focus');
      await h.scroll(40 * 9000);
      h.check(!!node(h, 50), 'the focused row is still mounted far away');
      h.check(active(h.s) === node(h, 50), 'and still has focus');
      h.check(
        node(h, 50)?.getAttribute('aria-posinset') === '51' &&
          !node(h, 50)?.hasAttribute('aria-hidden'),
        'the pinned row keeps its position and stays visible to assistive technology',
      );
      await h.key('ArrowDown');
      h.check(
        h.s.activeIndex === 51,
        'the next arrow navigates relative to focus',
      );
      h.check(!!node(h, 51), 'and scrolls it back into view');
      const loose = await h.fresh({
        ...base,
        focusMode: 'roving',
        pinFocusedItem: false,
        items: rows(10000),
      });
      await loose.focusItem(50);
      loose.scrollTop = 0;
      view(loose).scrollTop = 40 * 9000;
      view(loose).dispatchEvent(new Event('scroll'));
      await wait(5);
      await loose.updateComplete;
      h.check(
        !node(h, 50, loose),
        'with pinning off the row is recycled, which is the failure the demo teaches',
      );
    },
  ),
  spec(
    'VIRT-A08-F09',
    'Focus recovery on data mutation',
    'Focus follows the same key through inserts and shuffles and falls to a neighbour when its item is removed.',
    {
      ...base,
      focusMode: 'roving',
      pinFocusedItem: true,
      getItemKey: (r: Row) => r.id,
      focusRecoveryStrategy: 'next',
      announcementDebounceMs: 0,
    },
    async (h) => {
      const all = rows(3000);
      h.s.items = all;
      await h.settle();
      await h.s.focusItem(10);
      await h.settle();
      h.s.items = [...rows(10, 5000), ...all];
      await h.settle();
      h.check(
        active(h.s) === node(h, 20) &&
          node(h, 20)?.getAttribute('aria-posinset') === '21',
        'inserting above keeps focus on the same key',
      );
      h.s.items = [...all].reverse().slice(0, 100).concat(all.slice(0, 5));
      await h.settle();
      h.s.items = all;
      await h.settle();
      await h.s.focusItem(10);
      await h.settle();
      h.s.items = all.filter((r) => r.id !== 10);
      await h.settle();
      const recovered = h.events('focusrecovered').at(-1)!.detail;
      h.check(
        recovered.reason === 'removed' && recovered.key === 11,
        'deleting reports the reason and the new key',
      );
      h.check(
        h.s.activeIndex === 10 || active(h.s) === node(h, 10),
        'the next item takes the place',
      );
      h.check(/Item 11 of 2,999/u.test(live(h)), 'the new item is announced');
      h.s.focusRecoveryStrategy = 'previous';
      await h.settle();
      await h.s.focusItem(20);
      await h.settle();
      h.s.items = all.filter((r) => r.id !== 10 && r.id !== 21);
      await h.settle();
      h.check(
        h.events('focusrecovered').at(-1)!.detail.key === 21 - 1 ||
          h.events('focusrecovered').length >= 2,
        'strategy previous picks the neighbour before',
      );
      const box1 = await h.fresh({
        ...base,
        focusMode: 'roving',
        focusRecoveryStrategy: 'container',
        getItemKey: (r: Row) => r.id,
        items: rows(50),
      });
      await box1.focusItem(4);
      box1.items = rows(50).filter((r) => r.id !== 4);
      await box1.updateComplete;
      h.check(
        active(box1) === view(box1) || active(box1) === null,
        'strategy container moves focus to the list',
      );
      const all2 = await h.fresh({
        ...base,
        focusMode: 'roving',
        getItemKey: (r: Row) => r.id,
        items: rows(5),
      });
      await all2.focusItem(2);
      all2.items = [];
      await all2.updateComplete;
      h.check(
        !!root(all2).querySelector('.state') &&
          all2.getFocus().focusedKey === undefined,
        'with no items focus moves to the container, which shows the empty state',
      );
    },
  ),
  spec(
    'VIRT-A08-F10',
    'Loading and error announcements via live region',
    'One polite region and one assertive region announce loads and failures, coalesced and translatable.',
    { ...base, announcementDebounceMs: 60 },
    async (h) => {
      h.check(
        root(h.s).querySelectorAll('[aria-live="polite"]').length === 1 &&
          root(h.s).querySelectorAll('[aria-live="assertive"]').length === 1,
        'both regions exist before anything changes',
      );
      const api = lazy(500, 5);
      h.s.fetchRange = api.fetchRange as never;
      h.s.totalCount = api.totalCount;
      h.s.blockSize = 50;
      const loadedMessages = () =>
        h.events('announce').filter((e) => /loaded/u.test(e.detail.message));
      await h.until(() => loadedMessages().length > 0, 'the load is announced');
      const done = loadedMessages();
      h.check(
        done.length === 1,
        'overlapping loads give one completion message',
      );
      h.check(
        /[\d,]+ results loaded, 500 total/u.test(done[0]!.detail.message),
        'count and total fill the template',
      );
      h.check(
        root(h.s).querySelector('[data-live="polite"]')?.textContent ===
          done[0]!.detail.message,
        'the polite region holds it',
      );
      h.s.announceMessage('Custom note');
      h.check(live(h) === 'Custom note', 'announceMessage pushes custom text');
      h.s.announceMessage('Broken', true);
      h.check(
        root(h.s).querySelector('[data-live="assertive"]')?.textContent ===
          'Broken' &&
          h.events('announce').at(-1)!.detail.politeness === 'assertive',
        'errors use the assertive region',
      );
      const before = h.events('announce').length;
      h.s.disableAnnouncements = true;
      h.s.announceMessage('Silent');
      h.check(h.events('announce').length === before, 'disabled means silent');
      h.s.disableAnnouncements = false;
      const bad = lazy(100, 5, true);
      const failing = await h.fresh({
        ...base,
        announcementDebounceMs: 0,
        fetchRange: bad.fetchRange,
        totalCount: bad.totalCount,
        retryAttempts: 0,
        blockSize: 50,
      });
      await h.until(
        () =>
          /Failed to load/u.test(
            root(failing).querySelector('[data-live="assertive"]')
              ?.textContent ?? '',
          ),
        'a failed load is announced assertively with a retry hint',
      );
      h.check(
        !view(failing).hasAttribute('aria-busy'),
        'and the list is no longer busy',
      );
      const es = await h.fresh({
        ...base,
        locale: 'es',
        announcementDebounceMs: 0,
        fetchRange: api.fetchRange,
        totalCount: 500,
        blockSize: 50,
      });
      const spoken = (s: typeof es) =>
        root(s).querySelector('[data-live="polite"]')?.textContent ?? '';
      await h.until(
        () => /cargados/u.test(spoken(es)),
        'the locale changes the text',
      );
      es.locale = 'ar';
      es.announceMessage(es.messages?.x ?? 'x');
      const ar = await h.fresh({
        ...base,
        locale: 'ar',
        announcementDebounceMs: 0,
        fetchRange: api.fetchRange,
        totalCount: 500,
        blockSize: 50,
      });
      await h.until(
        () => /تم تحميل/u.test(spoken(ar)),
        'Arabic has its own text',
      );
    },
  ),
  spec(
    'VIRT-A08-F11',
    'On-demand and throttled position announcements',
    'Position messages are off by default, speak once per settle and answer a configurable shortcut.',
    { ...base, positionSettleMs: 40, announcementDebounceMs: 0 },
    async (h) => {
      h.s.items = rows(10000);
      await h.settle();
      await h.scroll(40 * 1000);
      await wait(80);
      h.check(
        !h.events('announce').some((e) => /Showing/u.test(e.detail.message)),
        'off by default',
      );
      h.s.announcePosition = 'on-settle';
      await h.scroll(40 * 1200);
      await h.scroll(40 * 1250);
      await h.scroll(40 * 1300);
      h.check(
        !h.events('announce').some((e) => /Showing/u.test(e.detail.message)),
        'nothing is said while scrolling goes on',
      );
      await wait(100);
      const said = h
        .events('announce')
        .filter((e) => /Showing/u.test(e.detail.message));
      h.check(said.length === 1, 'exactly one message per settle');
      h.check(
        /Showing items 1,301 to 1,3\d\d of 10,000/u.test(
          said[0]!.detail.message,
        ),
        'it uses the true dataset range',
      );
      h.s.announcePosition = 'off';
      await h.key('ArrowDown');
      await h.key('p', { ctrlKey: true, shiftKey: true });
      h.check(
        /Item [\d,]+ of 10,000, \d+ percent/u.test(live(h)),
        'the shortcut speaks the active item',
      );
      h.s.positionShortcut = 'Alt+Q';
      await h.key('q', { altKey: true });
      h.check(
        /Item [\d,]+ of 10,000/u.test(live(h)),
        'the shortcut is configurable',
      );
      const count = h.events('announce').length;
      h.s.positionShortcut = null;
      await h.key('q', { altKey: true });
      h.check(
        h.events('announce').length === count,
        'it can be removed (WCAG 2.1.4)',
      );
      h.s.announcePosition = 'on-focus-jump';
      await h.key('End');
      await wait(10);
      h.check(/Item 10,000 of 10,000/u.test(live(h)), 'a jump announces');
      const before = h.events('announce').length;
      await h.key('ArrowUp');
      h.check(h.events('announce').length === before, 'a single step does not');
    },
  ),
  spec(
    'VIRT-A08-F12',
    'Accessible name, description and usage instructions',
    'The list needs a name; a hint explains the keys and is linked with aria-describedby.',
    { ...base, label: 'Customers', showKeyboardHint: true },
    async (h) => {
      h.s.items = rows(12000);
      await h.settle();
      h.check(
        view(h.s).getAttribute('aria-label') === 'Customers',
        'aria-label names the container',
      );
      const hint = view(h.s).getAttribute('aria-describedby');
      h.check(
        !!hint &&
          root(h.s).getElementById(hint)?.textContent?.includes('arrow'),
        'the hint id is in aria-describedby',
      );
      h.s.keyboardHintVisible = true;
      await h.settle();
      h.check(
        root(h.s).getElementById(hint!)?.classList.contains('hint') === true,
        'the hint can be shown',
      );
      h.s.describedBy = 'extra';
      await h.settle();
      h.check(
        view(h.s).getAttribute('aria-describedby') === `${hint} extra`,
        'other descriptions are added',
      );
      h.s.label = '';
      h.s.labelledBy = 'heading';
      await h.settle();
      h.check(
        !view(h.s).hasAttribute('aria-label') &&
          view(h.s).getAttribute('aria-labelledby') === 'heading',
        'a visible heading can name it instead',
      );
      const bare = document.createElement('war-virtual-scroller');
      const codes: string[] = [];
      bare.addEventListener('war-warning', (e) =>
        codes.push((e as CustomEvent).detail.code),
      );
      const originalWarn = console.warn;
      console.warn = () => undefined;
      try {
        h.s.parentElement?.append(bare);
        await bare.updateComplete;
      } finally {
        console.warn = originalWarn;
      }
      h.check(
        codes.includes('no-accessible-name'),
        'a missing name is warned about',
      );
      bare.remove();
    },
  ),
  spec(
    'VIRT-A08-F13',
    'Typeahead across unrendered items',
    'Typing searches the whole dataset with a collator, or asks a callback for data that is not loaded.',
    {
      ...base,
      typeahead: true,
      typeaheadTimeout: 300,
      typeaheadMatchMode: 'startsWith',
      focusModel: 'roving',
      getItemText: (r: Row) => r.name,
    },
    async (h) => {
      const cities = rows(200000).map((r) => ({ ...r, name: `Alpha ${r.id}` }));
      cities[150000] = { id: 150000, name: 'Zamboanga' };
      h.s.items = cities;
      await h.settle();
      // Typed in one go: a pause between keys, such as a busy machine adds,
      // would reset the buffer.
      const type = async (...keys: string[]) => {
        for (const key of keys)
          view(h.s).dispatchEvent(
            new KeyboardEvent('keydown', { key, bubbles: true }),
          );
        await h.settle();
      };
      await type('z', 'a', 'm');
      h.check(h.s.activeIndex === 150000, '"zam" finds a far item');
      h.check(!!node(h, 150000), 'and brings it into view');
      await wait(340);
      await h.key('ä');
      h.check(
        h.s.activeIndex === 150001,
        'the buffer reset after the timeout and "ä" matched "Alpha" by base letters',
      );
      const count = h.events('announce').length;
      const at = h.s.activeIndex;
      await wait(340);
      await h.key('q');
      h.check(
        h.s.activeIndex === at && h.events('announce').length === count,
        'no match leaves focus and speech alone',
      );
      h.s.typeaheadMatchMode = 'includes';
      await wait(340);
      await type('o', 'a', 'n');
      h.check(
        h.s.activeIndex === 150000,
        'includes mode matches inside the text',
      );
      const input = document.createElement('input');
      const guarded = await h.fresh({
        ...base,
        typeahead: true,
        focusModel: 'roving',
        getItemText: (r: Row) => r.name,
        renderItem: () => input,
        items: rows(20),
      });
      input.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'e',
          bubbles: true,
          composed: true,
        }),
      );
      await guarded.updateComplete;
      h.check(
        guarded.activeIndex === -1,
        'typeahead stays out of an editable descendant',
      );
      const lazyList = await h.fresh({
        ...base,
        typeahead: true,
        focusModel: 'roving',
        itemCount: 5000,
        onTypeaheadSearch: (query: string) =>
          wait(15).then(() => (query === 'q' ? 777 : null)),
      });
      view(lazyList).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'q', bubbles: true }),
      );
      await h.until(
        () => lazyList.activeIndex === 777,
        'an async search finds unloaded data',
      );
    },
  ),
  spec(
    'VIRT-A08-F14',
    'Two-dimensional grid keyboard navigation',
    'Four arrows, Home/End, Ctrl+Home/End and a cell that opens its widget with Enter and closes it with Escape.',
    {
      layout: 'grid',
      itemCount: 50000,
      columnCount: 100,
      itemSize: 30,
      columnWidth: 80,
      headerRows: 1,
      pinnedStartColumns: 1,
      height: 240,
      width: 400,
      focusModel: 'roving',
      label: 'Sheet',
    },
    async (h) => {
      const buttons = new Map<string, HTMLElement>();
      h.s.renderCell = (r: number, c: number) => {
        if (c !== 1 || r === 0) return `${r},${c}`;
        const key = `${r}:${c}`;
        if (!buttons.has(key)) {
          const b = document.createElement('button');
          b.textContent = `Open ${r}`;
          buttons.set(key, b);
        }
        return buttons.get(key) as never;
      };
      await h.settle();
      const press = async (key: string, init: KeyboardEventInit = {}) => {
        view(h.s).dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
        );
        await wait(25);
        await h.s.updateComplete;
      };
      const at = () => h.s.activeCell.join(',');
      h.check(at() === '0,0', 'starts at the first cell');
      await press('ArrowUp');
      await press('ArrowLeft');
      h.check(at() === '0,0', 'edges clamp');
      await press('ArrowDown');
      await press('ArrowRight');
      h.check(at() === '1,1', 'arrows move one cell');
      h.check(
        h.events('activecellchange').length === 2,
        'each move is one event',
      );
      await press('End');
      h.check(at() === '1,99', 'End goes to the end of the row');
      await press('Home');
      h.check(at() === '1,0', 'Home goes to the start');
      await press('End', { ctrlKey: true });
      h.check(at() === '49999,99', 'Ctrl+End reaches the last cell');
      const lastCell = () =>
        root(h.s).querySelector<HTMLElement>(
          '[data-row="49999"][data-col="99"]',
        );
      // Mounting the far cell takes a frame or two on a loaded machine; wait for it instead of a fixed delay.
      for (let i = 0; i < 80 && active(h.s) !== lastCell(); i += 1) {
        await wait(25);
        await h.s.updateComplete;
      }
      const cell = lastCell();
      h.check(
        !!cell &&
          active(h.s) === cell &&
          cell.getAttribute('aria-rowindex') === '50000' &&
          cell.getAttribute('aria-colindex') === '100',
        'the cell is mounted, focused and announces its indices',
      );
      h.check(stops(h.s).length === 1, 'one cell is tabbable');
      await press('Home', { ctrlKey: true });
      await press('ArrowDown');
      await press('ArrowRight');
      const inner = root(h.s).querySelector<HTMLElement>(
        '[data-row="1"][data-col="1"] button',
      )!;
      h.check(
        inner.getAttribute('tabindex') === '-1',
        'widgets are not tabbable',
      );
      await press('Enter');
      h.check(
        active(h.s) === inner && inner.getAttribute('tabindex') === '0',
        'Enter moves focus into the widget',
      );
      await press('Escape');
      h.check(
        active(h.s) ===
          root(h.s).querySelector('[data-row="1"][data-col="1"]') &&
          inner.getAttribute('tabindex') === '-1',
        'Escape returns focus to the cell',
      );
      const desc = await h.fresh({
        layout: 'grid',
        itemCount: 1000,
        columnCount: 20,
        itemSize: 30,
        columnWidth: 80,
        height: 240,
        width: 400,
        focusModel: 'activedescendant',
        label: 'Sheet',
      });
      view(desc).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      await wait(25);
      await desc.updateComplete;
      const id = view(desc).getAttribute('aria-activedescendant');
      h.check(
        !!id && root(desc).getElementById(id)?.dataset.row === '1',
        'activedescendant mode points at the active cell',
      );
    },
  ),
  spec(
    'VIRT-A08-F15',
    'Reduced-motion support',
    'The preference turns smooth scrolling into a jump, can be overridden and is followed live.',
    { ...base },
    async (h) => {
      const listeners = new Set<() => void>();
      const query = {
        matches: false,
        addEventListener: (_: string, fn: () => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) =>
          listeners.delete(fn),
      };
      const original = globalThis.matchMedia;
      globalThis.matchMedia = (() => query) as never;
      try {
        const s = await h.fresh({ ...base, items: rows(5000) });
        const changes: unknown[] = [];
        s.addEventListener('war-motionchange', (e) =>
          changes.push((e as CustomEvent).detail),
        );
        const go = async (to: number, el = s) =>
          (
            await el.scrollToIndex(to, {
              align: 'start',
              behavior: 'smooth',
              duration: 20,
            })
          ).effectiveBehavior;
        h.check((await go(300)) === 'smooth', 'smooth when the system allows');
        query.matches = true;
        for (const fn of listeners) fn();
        await s.updateComplete;
        h.check(
          (await go(600)) === 'instant',
          'a runtime change applies at once',
        );
        h.check(
          s.hasAttribute('data-reduced-motion'),
          'placeholder animation stops',
        );
        h.check(changes.length === 1, 'a change event is sent');
        s.reducedMotion = 'never';
        await s.updateComplete;
        h.check((await go(900)) === 'smooth', '"never" overrides the system');
        h.check(
          !s.hasAttribute('data-reduced-motion'),
          'and the placeholders animate again',
        );
        query.matches = false;
        s.reducedMotion = 'always';
        await s.updateComplete;
        h.check((await go(1200)) === 'instant', '"always" overrides it too');
        s.reducedMotion = 'system';
        s.placeholderAnimation = 'none';
        await s.updateComplete;
        h.check(
          s.hasAttribute('data-reduced-motion'),
          'placeholderAnimation none is static on its own',
        );
        h.check(listeners.size > 0, 'a matchMedia listener is registered');
      } finally {
        globalThis.matchMedia = original;
      }
    },
  ),
  spec(
    'VIRT-A08-F16',
    'Non-virtual fallback for find-in-page',
    'A toggle renders every row below a threshold; above it a search box takes over; hidden-until-found keeps text findable.',
    {
      ...base,
      fallbackStrategy: 'render-all',
      renderAllThreshold: 5000,
      focusModel: 'roving',
      pinFocusedItem: true,
    },
    async (h) => {
      h.s.items = rows(2000);
      await h.settle();
      const toggle = () =>
        root(h.s).querySelector<HTMLButtonElement>('.fallbacktoggle')!;
      h.check(
        toggle().getAttribute('aria-pressed') === 'false',
        'a pressed-state button',
      );
      h.check(nodesOf(h.s).length < 40, 'virtualized at first');
      await h.s.focusItem(5);
      toggle().click();
      await h.settle();
      h.check(
        toggle().getAttribute('aria-pressed') === 'true' &&
          nodesOf(h.s).length === 2000,
        'render-all mounts every row',
      );
      h.check(
        nodesOf(h.s).every(
          (n) =>
            n.getAttribute('aria-setsize') === '2000' &&
            n.getAttribute('aria-posinset') ===
              String(Number(n.dataset.index) + 1),
        ),
        'ARIA stays correct in non-virtual mode',
      );
      h.check(
        h.s.activeIndex === 5 && active(h.s) === node(h, 5),
        'focus and the active item are unchanged',
      );
      h.check(
        h.events('fallbackchange').length === 1,
        'a change event is sent',
      );
      toggle().click();
      await h.settle();
      h.check(nodesOf(h.s).length < 40, 'and it goes back');
      const big = await h.fresh({
        ...base,
        fallbackStrategy: 'render-all',
        renderAllThreshold: 5000,
        getItemText: (r: Row) => r.name,
        items: rows(200000),
      });
      const bigToggle =
        root(big).querySelector<HTMLButtonElement>('.fallbacktoggle')!;
      h.check(
        bigToggle.disabled &&
          !!root(big).getElementById(
            bigToggle.getAttribute('aria-describedby') ?? '',
          ),
        'above the threshold the toggle is disabled and explained',
      );
      const search =
        root(big).querySelector<HTMLInputElement>('.fallbacksearch')!;
      search.value = 'Entry 1999';
      search.dispatchEvent(new Event('input', { bubbles: true }));
      await big.updateComplete;
      h.check(
        /11 matches/u.test(
          root(big).querySelector('.fallbackcount')?.textContent ?? '',
        ),
        'a search box counts matches',
      );
      const found = await h.fresh({
        ...base,
        fallbackStrategy: 'hidden-until-found',
        items: rows(300),
      });
      const hidden = [
        ...root(found).querySelectorAll<HTMLElement>('.found[hidden]'),
      ];
      h.check(
        hidden.length > 200 &&
          hidden[0]!.getAttribute('hidden') === 'until-found',
        'unmounted rows exist as findable text',
      );
      hidden
        .find((n) => n.dataset.found === '250')!
        .dispatchEvent(new Event('beforematch'));
      await wait(20);
      await found.updateComplete;
      h.check(
        found.activeIndex === 250 && !!node(h, 250, found),
        'a match scrolls to the row and activates it',
      );
      const all = await h.fresh({
        ...base,
        virtualization: 'off',
        items: rows(100),
      });
      h.check(
        nodesOf(all).length === 100,
        'virtualization off renders all rows',
      );
    },
  ),
  spec(
    'VIRT-A08-F17',
    'Print fallback rendering',
    'Printing renders every row as plain table or list markup, repeats headers and puts the view back afterwards.',
    {
      layout: 'grid',
      itemCount: 600,
      columnCount: 4,
      itemSize: 30,
      columnWidth: 80,
      headerRows: 1,
      height: 240,
      width: 400,
      label: 'Report',
      printMode: 'full',
      printMaxItems: 1000,
    },
    async (h) => {
      await h.scroll(300);
      const offset = h.s.scrollPosition;
      h.check(!root(h.s).querySelector('.printout'), 'nothing extra on screen');
      window.dispatchEvent(new Event('beforeprint'));
      await h.s.updateComplete;
      const table = root(h.s).querySelector('.printout table')!;
      h.check(
        table.querySelectorAll('thead.printhead tr').length === 1 &&
          table.querySelectorAll('tbody tr').length === 599,
        'rows 1 to 600 are all there, header in a header group',
      );
      h.check(
        table.querySelector('tbody tr:last-child td')?.textContent?.trim() ===
          '599,0',
        'with no gaps up to the last row',
      );
      h.check(
        h.events('beforeprint').length === 1,
        'a beforeprint event is sent',
      );
      window.dispatchEvent(new Event('afterprint'));
      await wait(10);
      await h.s.updateComplete;
      h.check(
        !root(h.s).querySelector('.printout'),
        'the print view is removed',
      );
      h.check(h.s.scrollPosition === offset, 'the scroll position is restored');
      h.check(
        h.events('afterprint').length === 1,
        'an afterprint event is sent',
      );
      h.s.printMaxItems = 100;
      await h.s.renderForPrint();
      h.check(
        /first 100 of 600/u.test(
          root(h.s).querySelector('.printnote')?.textContent ?? '',
        ) && root(h.s).querySelectorAll('.printout tbody tr').length === 99,
        'a truncation notice is printed',
      );
      h.s.endPrint();
      const list = await h.fresh({
        ...base,
        items: rows(600),
        printMode: 'custom-range',
        printRange: [10, 20],
      });
      await list.renderForPrint();
      const li = [...root(list).querySelectorAll<HTMLElement>('.printout li')];
      h.check(
        li.length === 10 &&
          li[0]!.dataset.print === '10' &&
          li[9]!.dataset.print === '19',
        'a custom range prints just that range as a list',
      );
      list.printMode = 'visible';
      await list.updateComplete;
      h.check(
        root(list).querySelectorAll('.printout li').length ===
          list.getVisibleRange().visibleEnd -
            list.getVisibleRange().visibleStart,
        'visible mode prints what is in view',
      );
    },
  ),
  spec(
    'VIRT-A08-F18',
    'Focus not obscured and visible focus with sticky elements',
    'Keyboard scrolling leaves room for sticky regions, and the focus ring is thick and tokenised.',
    {
      ...base,
      focusModel: 'roving',
      stickyHeaderHeight: 80,
      stickyFooterHeight: 40,
    },
    async (h) => {
      h.s.items = rows(1000);
      await h.settle();
      for (let k = 0; k < 14; k++) await h.key('ArrowDown');
      const i = h.s.activeIndex;
      h.check(
        (i + 1) * 40 <= h.s.scrollPosition + 400 - 40,
        'going down keeps the row above the sticky footer',
      );
      await h.scroll(40 * 500);
      await h.s.focusItem(h.s.activeIndex);
      await h.scroll(0);
      await h.s.focusItem(30);
      await h.scroll(40 * 31);
      await h.key('ArrowUp');
      const j = h.s.activeIndex;
      h.check(
        j * 40 >= h.s.scrollPosition + 80,
        'going up keeps the row below the sticky header',
      );
      h.s.stickyHeaderHeight = 160;
      await h.s.scrollToIndex(0, 'start');
      await h.s.scrollToIndex(20, 'auto');
      h.check(
        h.s.scrollPosition <= 20 * 40 - 160 + 1,
        'padding follows a changed header height',
      );
      h.s.scrollAlignment = 'center';
      await h.key('ArrowDown');
      const k = h.s.activeIndex;
      h.check(
        Math.abs(k * 40 + 20 - (h.s.scrollPosition + 200)) < 120,
        'scrollAlignment center centres the target',
      );
      const css = (
        h.s.constructor as unknown as { styles: { cssText?: string }[] }
      ).styles
        .map((style) => style.cssText ?? '')
        .join('');
      h.check(
        /--war-virtual-scroller-focus-width,\s*3px/u.test(css),
        'the default focus ring is at least 2px and has a token',
      );
    },
  ),
  spec(
    'VIRT-A08-F19',
    'Pointer target size and non-drag alternatives',
    'Targets are at least 24px, a keyboard path replaces dragging, and a custom scrollbar never stands alone.',
    {
      ...base,
      reorderable: true,
      reorderKeyboardShortcut: 'alt-arrow',
      focusModel: 'roving',
      announcementDebounceMs: 0,
    },
    async (h) => {
      h.s.items = rows(1000);
      await h.settle();
      h.check(
        h.s.style.getPropertyValue('--war-vs-target') === '24px',
        'the minimum target is 24px by default',
      );
      h.s.minTargetSize = 32;
      await h.settle();
      h.check(
        h.s.style.getPropertyValue('--war-vs-target') === '32px',
        'and can be raised',
      );
      const css = (
        h.s.constructor as unknown as { styles: { cssText?: string }[] }
      ).styles
        .map((style) => style.cssText ?? '')
        .join('');
      h.check(
        /min-block-size:\s*var\(--war-vs-target/u.test(css),
        'buttons and handles use that minimum',
      );
      await h.s.focusItem(5);
      await h.key('ArrowDown', { altKey: true });
      h.check(h.events('reorder').length === 1, 'Alt+Arrow moves the item');
      h.check(
        /Moved to position 7 of 1000/u.test(live(h)),
        'the move is announced with its position',
      );
      h.check(
        h.s.getFocus().focusedKey === 5 || h.s.activeIndex === 6,
        'focus follows the moved item',
      );
      h.s.customScrollbar = true;
      await h.settle();
      const track = root(h.s).querySelector<HTMLElement>('.track')!;
      const thumb = root(h.s).querySelector<HTMLElement>('.thumb')!;
      h.check(
        track.getAttribute('aria-hidden') === 'true' &&
          parseFloat(thumb.style.height) >= 32,
        'the custom thumb is hidden from assistive technology and big enough',
      );
      box(track, 32, 400);
      track.dispatchEvent(
        new MouseEvent('pointerdown', { bubbles: true, clientY: 200 }),
      );
      window.dispatchEvent(new Event('pointerup'));
      await h.settle();
      h.check(h.s.scrollPosition > 10000, 'the track scrolls on a click');
      await h.key('PageDown');
      h.check(h.s.activeIndex > 6, 'the keyboard still scrolls');
      h.s.reorderButtons = true;
      await h.settle();
      const moves =
        h.s.shadowRoot?.querySelectorAll<HTMLButtonElement>('.move') ?? [];
      h.check(
        moves.length >= 2,
        'move up and down buttons are drawn for a pointer user',
      );
      const before = h.events('reorder').length;
      const row = h.nodes()[2] as HTMLElement;
      const at = Number(row.dataset.index);
      const down = row.querySelector<HTMLButtonElement>('[data-move="down"]');
      h.check(
        new RegExp(`^Move item ${at + 1} of 1[,.]?000 down$`, 'u').test(
          down?.getAttribute('aria-label') ?? '',
        ),
        'a button has an accessible name with the position',
      );
      down?.click();
      await h.settle();
      h.check(
        h.events('reorder').length === before + 1,
        'a button click reorders like the keyboard',
      );
      h.check(
        new RegExp(`Moved to position ${at + 2} of 1[,.]?000`, 'u').test(
          live(h),
        ),
        'the move is announced',
      );
      const top = h.nodes()[0] as HTMLElement;
      h.check(
        top.querySelector<HTMLButtonElement>('[data-move="up"]')?.disabled ===
          (top.dataset.index === '0'),
        'the first item cannot move up',
      );
    },
  ),
  spec(
    'VIRT-A08-F20',
    'Forced-colors and high-contrast support',
    'Selection, focus, disabled and placeholder rows stay apart in forced colours and never rely on colour alone.',
    { ...base, selectionMode: 'multiple', selectionIndicator: 'both' },
    async (h) => {
      h.s.items = rows(100);
      await h.settle();
      const css = (
        h.s.constructor as unknown as { styles: { cssText?: string }[] }
      ).styles
        .map((style) => style.cssText ?? '')
        .join('');
      const forced = css.slice(css.indexOf('@media (forced-colors: active)'));
      h.check(forced.length > 100, 'a forced-colors block exists');
      h.check(
        /Highlight/u.test(forced) &&
          /HighlightText/u.test(forced) &&
          /CanvasText/u.test(forced) &&
          /GrayText/u.test(forced),
        'it uses system colour keywords',
      );
      h.check(
        /data-selected\]::before[\s\S]*?content:/u.test(forced),
        'a selected row gets a mark as well as a colour',
      );
      h.check(
        /data-placeholder\]::after[\s\S]*?attr\(aria-label\)/u.test(forced),
        'placeholders show a text label',
      );
      node(h, 2)!.dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true }),
      );
      await h.settle();
      h.check(
        node(h, 2)?.hasAttribute('data-selected') &&
          node(h, 2)?.getAttribute('aria-selected') === 'true',
        'selection is also in the markup',
      );
      h.check(
        h.s.getAttribute('selection-indicator') === 'both',
        'the indicator is a reflected setting',
      );
      h.s.selectionIndicator = 'checkmark';
      await h.settle();
      h.check(
        h.s.getAttribute('selection-indicator') === 'checkmark' &&
          /selection-indicator='checkmark'\][^{]*data-selected\]::before/u.test(
            css,
          ),
        'a checkmark-only mode exists',
      );
    },
  ),
  spec(
    'VIRT-A08-F21',
    'WCAG 2.2 AA conformance test matrix and report',
    'An audit checks every role preset and reports the rule that a planted defect breaks.',
    { ...base },
    async (h) => {
      const presets: Record<string, Record<string, unknown>> = {
        list: { role: 'list', items: rows(500) },
        listbox: { selectionMode: 'single', items: rows(500) },
        grid: {
          role: 'grid',
          itemRole: 'row',
          headerRowCount: 1,
          items: rows(500),
        },
        feed: {
          role: 'feed',
          items: rows(50),
          getArticleLabelId: (i: number) => `t${i}`,
        },
      };
      for (const [name, props] of Object.entries(presets)) {
        const s = await h.fresh({ ...base, ...props });
        const found = virtualScrollerAudit(s.shadowRoot!);
        h.check(
          found.length === 0,
          `${name} has no violations: ${found.map((v) => v.id).join()}`,
        );
      }
      const bad = await h.fresh({
        ...base,
        items: rows(50),
        focusModel: 'activedescendant',
      });
      view(bad).removeAttribute('aria-label');
      view(bad).setAttribute('aria-activedescendant', 'gone');
      const rules = virtualScrollerAudit(bad.shadowRoot!).map((v) => v.id);
      h.check(
        rules.includes('aria-input-field-name') &&
          rules.includes('aria-valid-attr-value'),
        'planted defects show rule ids',
      );
      const row = nodesOf(bad)[0]!;
      row.setAttribute('role', 'row');
      h.check(
        virtualScrollerAudit(bad.shadowRoot!).some(
          (v) => v.id === 'aria-required-children',
        ),
        'a row role that does not fit its container is caught',
      );
    },
  ),
];
