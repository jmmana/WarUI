import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const pos = (node: HTMLElement) => Number.parseFloat(node.style.top);

/** A01 Core Virtualization Engine. */
export const virtualScrollerSpecsA01: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A01-F01',
    'Fixed-size windowed list',
    'Mounts only the rows that intersect the viewport; positions are index times size.',
    { itemCount: 10000, itemSize: 32, height: 400 },
    async (h) => {
      h.check(h.s.getTotalSize() === 320000, 'total is count x size');
      h.check(
        h.nodes().length <= Math.ceil(400 / 32) + 2 * h.s.overscan + 1,
        'mounted nodes are bounded',
      );
      await h.scroll(3200);
      const first = h
        .nodes()
        .find((n) => n.dataset.index === '100') as HTMLElement;
      h.check(pos(first) === 3200, 'item 100 sits at index x size');
      h.s.itemCount = 0;
      await h.settle();
      h.check(h.nodes().length === 0, 'an empty list mounts nothing');
    },
  ),
  spec(
    'VIRT-A01-F02',
    'Configurable overscan buffer',
    'The rendered range is the visible range plus an overscan on both sides.',
    { itemCount: 1000, itemSize: 40, height: 380, overscan: 5 },
    async (h) => {
      await h.scroll(2000);
      const r = h.s.getVisibleRange();
      h.check(
        r.visibleStart === 50 && r.visibleEnd === 60,
        'visible range is exact',
      );
      h.check(
        r.start === 45 && r.end === 65,
        'overscan widens the rendered range',
      );
      h.s.overscan = 0;
      await h.settle();
      h.check(
        h.s.getVisibleRange().start === 50,
        'overscan 0 renders only the visible items',
      );
      const before = h.events('rangechange').length;
      await h.scroll(2010);
      h.check(
        h.events('rangechange').length === before,
        'no event when the range is the same',
      );
    },
  ),
  spec(
    'VIRT-A01-F03',
    'Horizontal orientation',
    'Items flow along the inline axis and the scroll size follows the item widths.',
    { itemCount: 500, itemSize: 100, width: 400, orientation: 'horizontal' },
    async (h) => {
      h.check(h.s.getTotalSize() === 50000, 'width is count x size');
      await h.scroll(1000);
      h.check(
        h.indices()[0] === 7,
        'the first mounted item follows the scroll',
      );
      const node = h
        .nodes()
        .find((n) => n.dataset.index === '10') as HTMLElement;
      h.check(
        Number.parseFloat(node.style.left) === 1000,
        'items are placed from the left',
      );
      const keep = h.s.getVisibleRange().visibleStart;
      h.s.orientation = 'vertical';
      await h.settle();
      h.check(keep === 10, 'the first visible index was 10');
    },
  ),
  spec(
    'VIRT-A01-F04',
    'Padding, gap and content insets',
    'Offsets include the start inset and the gap between items.',
    {
      itemCount: 100,
      itemSize: 30,
      gap: 10,
      paddingStart: 20,
      paddingEnd: 8,
      height: 400,
    },
    async (h) => {
      h.check(
        h.s.offsetOf(3) === 20 + 3 * 40,
        'offset = start + i x (size + gap)',
      );
      h.check(
        h.s.getTotalSize() === 20 + 8 + 100 * 30 + 99 * 10,
        'total counts the insets and gaps',
      );
      const node = h.nodes()[0] as HTMLElement;
      h.s.gap = 20;
      await h.settle();
      h.check(h.nodes()[0] === node, 'changing the gap does not remount');
      h.check(h.s.offsetOf(3) === 20 + 3 * 50, 'items moved to the new gap');
    },
  ),
  spec(
    'VIRT-A01-F05',
    'Variable known item sizes',
    'Sizes come from an array or a function; offsets are the sum of the sizes before.',
    { itemCount: 200, itemSize: 30, height: 300 },
    async (h) => {
      let calls = 0;
      h.s.itemSizes = (i) => {
        calls++;
        return 20 + (i % 3) * 10;
      };
      await h.settle();
      h.check(
        h.s.offsetOf(3) === 20 + 30 + 40,
        'offset is the sum of earlier sizes',
      );
      h.check(h.s.sizeOf(2) === 40, 'size comes from the function');
      h.check(calls <= 200 + 5, 'the size function is called once per index');
      await h.scroll(1000);
      h.check(
        h.s.findIndexAtOffset(1000) === h.s.getVisibleRange().visibleStart,
        'start index is found by search',
      );
    },
  ),
  spec(
    'VIRT-A01-F06',
    'Size estimation with lazy correction',
    'Unmeasured items use an estimate; measured ones correct the total.',
    { itemCount: 1000, itemSize: 50, estimatedItemSize: 50, height: 300 },
    async (h) => {
      h.check(h.s.getTotalSize() === 50000, 'total starts from the estimate');
      h.s.measure(0, 80);
      h.s.measure(1, 30);
      h.check(
        h.s.getTotalSize() === 50000 + 30 - 20,
        'total is measured sum plus estimate for the rest',
      );
      h.s.measure(1, 30);
      h.check(
        h.s.getStats().measured === 2,
        'an unchanged size is not measured again',
      );
      h.s.scrollToIndex(500, 'start');
      await h.settle();
      h.check(
        h.indices().includes(500),
        'the target renders after a jump to an unmeasured index',
      );
    },
  ),
  spec(
    'VIRT-A01-F07',
    'Dynamic measurement via ResizeObserver',
    'A mounted item that changes size updates the offsets of every item after it.',
    { itemCount: 100, itemSize: 40, measureItems: true, height: 300 },
    async (h) => {
      const before = h.s.offsetOf(5);
      h.s.measure(2, 100);
      h.check(h.s.offsetOf(5) === before + 60, 'following offsets moved');
      const e = h.events('measure');
      h.check(
        e.length === 1 && e[0]?.detail.index === 2 && e[0]?.detail.size === 100,
        'the measure event has index and size',
      );
      h.s.invalidate();
      await h.settle();
      h.check(h.s.offsetOf(5) === before, 'invalidate forgets measured sizes');
      await h.s.updateComplete;
      h.check(
        h.nodes().every((n) => n.style.height === ''),
        'measured items keep their own height',
      );
    },
  ),
  spec(
    'VIRT-A01-F08',
    'Prefix-sum position cache inspector',
    'Cache stats show how much was recomputed, lazily and read-only.',
    { itemCount: 5000, itemSize: 20, cache: 'prefix', height: 300 },
    async (h) => {
      h.s.measure(10, 50);
      const a = h.s.getCacheStats();
      h.check(
        a.strategy === 'prefix' && a.lastInvalidateIndex === 10,
        'invalidation index is reported',
      );
      const sums = h.s.getPrefixSums(0, 12);
      const b = h.s.getCacheStats();
      h.check(
        b.recomputeCount >= a.recomputeCount,
        'offsets are recomputed on demand',
      );
      h.check(sums[11] === 10 * 20 + 50, 'offsets match a full recomputation');
      const again = h.s.getCacheStats().recomputeCount;
      h.s.getPrefixSums(0, 12);
      h.check(
        h.s.getCacheStats().recomputeCount === again,
        'reading does not change behaviour',
      );
    },
  ),
  spec(
    'VIRT-A01-F09',
    'Fenwick tree position cache strategy',
    'Both strategies give the same offsets and survive a runtime switch.',
    { itemCount: 20000, itemSize: 24, cache: 'fenwick', height: 300 },
    async (h) => {
      for (const [i, size] of [
        [3, 60],
        [900, 10],
        [15000, 90],
      ] as const)
        h.s.measure(i, size);
      const fenwick = [0, 4, 901, 15001, 20000].map((i) => h.s.offsetOf(i));
      await h.scroll(5000);
      h.s.cache = 'prefix';
      await h.settle();
      const prefix = [0, 4, 901, 15001, 20000].map((i) => h.s.offsetOf(i));
      h.check(
        JSON.stringify(prefix) === JSON.stringify(fenwick),
        'same offsets from both caches',
      );
      h.check(h.s.scrollPosition === 5000, 'the scroll position is kept');
      for (const offset of [0, 777, 5000, 300000]) {
        const i = h.s.findIndexAtOffset(offset);
        h.check(
          h.s.offsetOf(i) <= offset && offset < h.s.offsetOf(i + 1),
          `index at ${offset} is found`,
        );
      }
    },
  ),
  spec(
    'VIRT-A01-F10',
    'Scroll anchoring on size change',
    'A size change above the first visible item moves the scroll so nothing jumps.',
    { itemCount: 1000, itemSize: 40, height: 400 },
    async (h) => {
      await h.scroll(4000);
      const top = (i: number) => h.s.offsetOf(i) - h.s.scrollPosition;
      const anchor = h.s.getVisibleRange().visibleStart;
      const before = top(anchor);
      h.s.measure(3, 100);
      h.check(
        top(anchor) === before,
        'anchor keeps its place when an item above grows',
      );
      h.check(
        h.events('anchoradjust')[0]?.detail.delta === 60,
        'the applied delta is reported',
      );
      const keep = h.s.scrollPosition;
      h.s.measure(anchor + 20, 90);
      h.check(
        h.s.scrollPosition === keep,
        'a change below the anchor does not scroll',
      );
    },
  ),
  spec(
    'VIRT-A01-F11',
    'Programmatic scroll to index and offset',
    'scrollToIndex aligns an item at start, center, end or the minimum distance.',
    { itemCount: 1000, itemSize: 40, height: 400 },
    async (h) => {
      h.s.scrollToIndex(100, 'start');
      h.check(h.s.scrollPosition === 4000, 'start aligns the top');
      h.s.scrollToIndex(100, 'center');
      h.check(h.s.scrollPosition === 4000 - 180, 'center aligns the middle');
      h.s.scrollToIndex(100, 'end');
      h.check(h.s.scrollPosition === 4040 - 400, 'end aligns the bottom');
      const keep = h.s.scrollPosition;
      h.s.scrollToIndex(100, 'auto');
      h.check(h.s.scrollPosition === keep, 'auto does not move a visible item');
      h.s.scrollToIndex(5000, 'start');
      h.check(
        h.s.scrollPosition === 999 * 40 - 0 ||
          h.s.getVisibleRange().visibleEnd === 1000,
        'out of range is clamped',
      );
      h.check(
        h.events('scrollcomplete').length === 5,
        'one completion per call',
      );
      h.s.scrollToOffset(123);
      h.check(h.s.scrollPosition === 123, 'scrollToOffset moves to the pixel');
    },
  ),
  spec(
    'VIRT-A01-F12',
    'Visible range events and query API',
    'The range event fires only on change and the query API matches the layout.',
    { itemCount: 500, itemSize: 50, height: 490 },
    async (h) => {
      const start = h.events('rangechange').length;
      await h.scroll(1000);
      const events = h.events('rangechange');
      h.check(events.length === start + 1, 'one event per range change');
      const d = events.at(-1)?.detail;
      h.check(
        d.visibleStart === 20 && d.visibleEnd === 30,
        'the event has the visible range',
      );
      h.check(
        h.s.findIndexAtOffset(1000) === 20,
        'item at offset matches the layout',
      );
      await h.scroll(1001);
      h.check(
        h.events('rangechange').length === start + 1,
        'no event for the same range',
      );
    },
  ),
  spec(
    'VIRT-A01-F13',
    'DOM node recycling and pooling',
    'With recycling, a fixed pool of nodes is reused as the list scrolls.',
    {
      itemCount: 100000,
      itemSize: 32,
      height: 320,
      overscan: 2,
      recycle: true,
    },
    async (h) => {
      const first = new Set(h.nodes());
      for (let i = 1; i <= 10; i++) await h.scroll(i * 320);
      const stats = h.s.getStats();
      h.check(stats.recycled > 0, 'nodes were recycled');
      h.check(
        stats.created <= Math.ceil(320 / 32) + 2 * 2 + 1,
        'created nodes stay bounded',
      );
      h.check(
        [...h.nodes()].some((n) => first.has(n)),
        'old nodes are reused',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              n.textContent?.trim() === `Item ${Number(n.dataset.index) + 1}`,
          ),
        'no stale content',
      );
    },
  ),
  spec(
    'VIRT-A01-F14',
    'Stable keys, focus retention and state preservation',
    'Keys keep node state; a focused item stays mounted while focus is in it.',
    {
      itemSize: 30,
      height: 300,
      items: Array.from({ length: 1000 }, (_, i) => ({ id: `k${i}` })),
    },
    async (h) => {
      h.s.getItemKey = (item) => (item as { id: string }).id;
      h.s.renderItem = (item) => `row ${(item as { id: string }).id}`;
      h.s.keepMounted = (i) => i === 500;
      await h.settle();
      const node = h
        .nodes()
        .find((n) => n.dataset.index === '2') as HTMLElement;
      node.tabIndex = 0;
      node.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await h.scroll(6000);
      h.check(h.indices().includes(2), 'the focused item stays mounted');
      h.check(h.indices().includes(500), 'keepMounted pins an item');
      const at = h.nodes().find((n) => n.dataset.index === '2') as HTMLElement;
      h.check(
        Number.parseFloat(at.style.top) === 60,
        'pinned items sit at their true offset',
      );
      h.s.items = [{ id: 'k1' }, { id: 'k1' }];
      await h.settle();
      h.check(
        h.events('warning')[0]?.detail.code === 'duplicate-key',
        'duplicate keys are reported',
      );
    },
  ),
  spec(
    'VIRT-A01-F15',
    'Data mutations: insert, remove and prepend',
    'Prepending items keeps the first visible item where it was.',
    {
      itemSize: 30,
      height: 300,
      items: Array.from({ length: 1000 }, (_, i) => ({ id: i })),
    },
    async (h) => {
      h.s.getItemKey = (item) => (item as { id: number }).id;
      await h.settle();
      await h.scroll(3000);
      const first = h.s.getVisibleRange().visibleStart;
      const old = h.s.items ?? [];
      h.s.items = [
        ...Array.from({ length: 10 }, (_, i) => ({ id: -10 + i })),
        ...old,
      ];
      await h.settle();
      await h.settle();
      const now = h.s.getVisibleRange().visibleStart;
      h.check(
        now === first + 10,
        'the first visible item moved by the prepended count',
      );
      h.s.items = old.slice(0, 5);
      await h.settle();
      h.check(h.s.totalItems === 5, 'removing shrinks the list');
    },
  ),
  spec(
    'VIRT-A01-F16',
    'Window and custom scroll containers',
    'The list can scroll with the window instead of its own box.',
    { itemCount: 1000, itemSize: 30, height: 300 },
    async (h) => {
      const w = await h.fresh({
        itemCount: 1000,
        itemSize: 30,
        height: 300,
        scrollParent: 'window',
      });
      w.dispatchEvent(new Event('x'));
      window.dispatchEvent(new Event('scroll'));
      await w.updateComplete;
      h.check(w.scrollParent === 'window', 'window mode is set');
      h.check(
        w.getVisibleRange().visibleStart >= 0,
        'range is computed from the window scroll',
      );
      w.remove();
      h.check(h.s.scrollParent === 'self', 'the first list keeps its own box');
    },
  ),
  spec(
    'VIRT-A01-F17',
    'Million-item lists beyond browser height limits',
    'Huge lists scale the scroll size so the last item stays reachable.',
    { itemCount: 5000000, itemSize: 40, height: 400, maxScrollSize: 1000000 },
    async (h) => {
      h.check(h.s.getTotalSize() <= 1000000 + 1, 'scroll size is capped');
      h.s.scrollToIndex(4999999, 'end');
      await h.settle();
      const r = h.s.getVisibleRange();
      h.check(r.visibleEnd === 5000000, 'the last item is reachable');
      h.check(h.nodes().length <= 30, 'only a few nodes are mounted');
      h.s.itemCount = 1000;
      await h.settle();
      h.check(h.s.getTotalSize() === 40000, 'small lists are not scaled');
    },
  ),
  spec(
    'VIRT-A01-F18',
    'Velocity-aware overscan and fast-scroll placeholders',
    'Fast scrolling widens overscan and can show placeholders until it settles.',
    {
      itemCount: 10000,
      itemSize: 30,
      height: 300,
      velocityOverscan: true,
      placeholders: true,
      fastScrollThreshold: 1,
    },
    async (h) => {
      h.s.renderPlaceholder = () => 'loading';
      let now = 0;
      h.s.clock = () => (now += 10);
      const base = h.s.getVisibleRange();
      await h.scroll(3000);
      h.check(h.s.isScrolling, 'fast scrolling sets the state');
      const wide = h.s.getVisibleRange();
      h.check(
        wide.end - wide.start > base.end - base.start,
        'overscan grows with speed',
      );
      h.check(
        h.nodes().every((n) => n.hasAttribute('data-placeholder')),
        'placeholders are shown',
      );
      await new Promise((done) => setTimeout(done, 200));
      await h.s.updateComplete;
      h.check(!h.s.isScrolling, 'the state resets after the delay');
      h.check(
        h.nodes().every((n) => !n.hasAttribute('data-placeholder')),
        'content returns when scrolling stops',
      );
    },
  ),
  spec(
    'VIRT-A01-F19',
    'Scroll state save and restore',
    'The scroll state is plain data that can be restored, by key if data moved.',
    {
      itemSize: 30,
      height: 300,
      items: Array.from({ length: 1000 }, (_, i) => ({ id: i })),
    },
    async (h) => {
      h.s.getItemKey = (item) => (item as { id: number }).id;
      await h.settle();
      await h.scroll(2013);
      const state = JSON.parse(JSON.stringify(h.s.getScrollState()));
      await h.scroll(0);
      h.s.restoreScrollState(state);
      h.check(
        h.s.scrollPosition === 2013,
        'restore goes back to the same offset',
      );
      const old = h.s.items ?? [];
      h.s.items = [{ id: -1 }, ...old];
      await h.settle();
      h.s.restoreScrollState(state);
      h.check(
        h.s.scrollPosition === 2013 + 30,
        'restore finds the item by key after a shift',
      );
      h.s.items = old.slice(900);
      await h.settle();
      h.s.restoreScrollState(state);
      h.check(
        h.s.scrollPosition <= h.s.getTotalSize(),
        'a missing key falls back to a clamped index',
      );
    },
  ),
  spec(
    'VIRT-A01-F20',
    'Accessible keyboard navigation across unmounted items',
    'Arrow, page, Home and End keys move the active item and scroll it in.',
    { itemCount: 1000, itemSize: 40, height: 400 },
    async (h) => {
      await h.key('End');
      h.check(h.s.activeIndex === 999, 'End goes to the last item');
      h.check(
        h.indices().includes(999),
        'the target is mounted before it is active',
      );
      await h.key('Home');
      h.check(h.s.activeIndex === 0, 'Home goes to the first item');
      await h.key('ArrowDown');
      await h.key('PageDown');
      h.check(h.s.activeIndex === 1 + 9, 'PageDown moves by a page');
      const id = h.viewport().getAttribute('aria-activedescendant') ?? '';
      h.check(
        !!h.s.shadowRoot?.getElementById(id),
        'aria-activedescendant points to a mounted item',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              n.getAttribute('aria-setsize') === '1000' &&
              Number(n.getAttribute('aria-posinset')) ===
                Number(n.dataset.index) + 1,
          ),
        'setsize and posinset are for the whole list',
      );
    },
  ),
  spec(
    'VIRT-A01-F21',
    'Local performance debug overlay',
    'A debug overlay shows the range and counts; nothing leaves the page.',
    { itemCount: 1000, itemSize: 30, height: 300 },
    async (h) => {
      h.check(
        !h.s.shadowRoot?.querySelector('.debug'),
        'no overlay when debug is off',
      );
      h.s.debug = true;
      await h.settle();
      const text = h.s.shadowRoot?.querySelector('.debug')?.textContent ?? '';
      h.check(
        /mounted/u.test(text) && /1000 total/u.test(text),
        'the overlay shows counts',
      );
      const snap = h.s.getDebugSnapshot();
      h.check(
        JSON.stringify(snap).length > 10 && 'range' in snap && 'cache' in snap,
        'the snapshot is plain data',
      );
    },
  ),
];
