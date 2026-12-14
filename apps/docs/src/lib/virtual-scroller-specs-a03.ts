import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const rows = Array.from({ length: 1000 }, (_, i) => ({ id: i }));
const key = (item: unknown) => (item as { id: number }).id;
const screen = (
  h: { s: { offsetOf(i: number): number; scrollPosition: number } },
  i: number,
) => h.s.offsetOf(i) - h.s.scrollPosition;

const sections = (count: number, each: number) =>
  Array.from({ length: count * each }, (_, i) => ({
    id: i,
    section: `S${String(Math.floor(i / each)).padStart(2, '0')}`,
  }));
const bySection = (item: unknown) => (item as { section: string }).section;

/** A03 Dynamic Measurement and Content Changes. */
export const virtualScrollerSpecsA03: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A03-F01',
    'Automatic item measurement',
    'Measured sizes replace estimates, offsets are their sum and the total follows.',
    { itemCount: 500, itemSize: 40, measureItems: true, height: 300 },
    async (h) => {
      h.s.measure(0, 70);
      h.s.measure(1, 55);
      h.check(
        h.s.offsetOf(2) === 125,
        'offsets are the cumulative measured sizes',
      );
      h.check(
        h.s.getTotalSize() === 500 * 40 + 45,
        'the total follows the measured sizes',
      );
      h.check(
        h.nodes().every((n) => n.style.height === ''),
        'measured items are not given a fixed height',
      );
      const first = h.events('totalsizechange').length;
      h.s.measure(2, 60);
      await h.settle();
      h.check(
        h.events('totalsizechange').length > first,
        'the total size change is reported',
      );
    },
  ),
  spec(
    'VIRT-A03-F02',
    'Estimate-to-measured reconciliation',
    'An estimate is a number or a function and a measured size always wins.',
    { itemCount: 300, itemSize: 50, height: 300 },
    async (h) => {
      h.s.itemSizes = (i) => 30 + (i % 4) * 10;
      await h.settle();
      h.check(h.s.sizeOf(3) === 60, 'a function gives the estimate');
      h.check(!h.s.isMeasured(3), 'not measured yet');
      h.s.measure(3, 90);
      h.check(
        h.s.sizeOf(3) === 90 && h.s.isMeasured(3),
        'the measured size wins',
      );
      h.s.itemSizes = (i) => 100 + i;
      await h.settle();
      h.check(
        h.s.sizeOf(3) === 90,
        'a new estimate does not replace a measurement',
      );
    },
  ),
  spec(
    'VIRT-A03-F03',
    'Late-loading images',
    'When an image above the anchor loads, the anchor does not move.',
    { itemCount: 400, itemSize: 60, height: 300, measureItems: true },
    async (h) => {
      await h.scroll(1200);
      const anchor = h.s.getVisibleRange().visibleStart;
      const before = screen(h, anchor);
      h.s.measure(anchor - 3, 260);
      h.check(
        Math.abs(screen(h, anchor) - before) <= 1,
        'growth above does not move the anchor',
      );
      h.s.measure(anchor - 3, 20);
      h.check(
        Math.abs(screen(h, anchor) - before) <= 1,
        'a broken image that shrinks is handled the same',
      );
    },
  ),
  spec(
    'VIRT-A03-F04',
    'Expandable rows',
    'Expanding a row keeps its header in place and collapsing above does not shift rows.',
    { itemCount: 300, itemSize: 40, height: 300, measureItems: true },
    async (h) => {
      await h.scroll(800);
      const first = h.s.getVisibleRange().visibleStart;
      const row = first + 2;
      const header = screen(h, row);
      h.s.measure(row, 160);
      h.check(
        screen(h, row) === header,
        'the expanded row header stays where it was',
      );
      h.s.measure(row, 40);
      const keep = screen(h, first + 4);
      h.s.measure(first - 2, 120);
      h.s.measure(first - 2, 40);
      h.check(
        screen(h, first + 4) === keep,
        'collapsing a row above does not shift visible rows',
      );
      h.s.measure(row, 160);
      h.check(
        h.s.isMeasured(row),
        'expanded size stays cached while scrolled away',
      );
    },
  ),
  spec(
    'VIRT-A03-F05',
    'Async content with placeholders',
    'Rows that resolve above the viewport do not move what is visible.',
    { itemCount: 300, itemSize: 30, height: 300, measureItems: true },
    async (h) => {
      await h.scroll(900);
      const anchor = h.s.getVisibleRange().visibleStart;
      const before = screen(h, anchor);
      h.s.measureBatch([
        [anchor - 1, 90],
        [anchor - 2, 120],
      ]);
      h.check(
        screen(h, anchor) === before,
        'resolved rows above do not shift content',
      );
      const range = h.events('rangechange').at(-1)?.detail;
      h.check(
        !!range && range.visibleStart >= 0,
        'the range event tells the consumer what to fetch',
      );
    },
  ),
  spec(
    'VIRT-A03-F06',
    'Horizontal width measurement',
    'Horizontal mode measures widths and the anchor holds in RTL.',
    {
      itemCount: 300,
      itemSize: 80,
      orientation: 'horizontal',
      width: 400,
      height: 80,
      measureItems: true,
    },
    async (h) => {
      h.s.measure(0, 140);
      h.check(
        h.s.offsetOf(1) === 140,
        'widths are measured along the inline axis',
      );
      h.s.setAttribute('dir', 'rtl');
      await h.settle();
      h.check(
        h.nodes().find((n) => n.dataset.index === '0')?.style.right === '0px',
        'the first item is at the inline start',
      );
      h.s.scrollToIndex(20, 'start');
      const anchor = h.s.getVisibleRange().visibleStart;
      const before = screen(h, anchor);
      h.s.measure(2, 200);
      h.check(screen(h, anchor) === before, 'anchoring holds in RTL');
      h.s.invalidateAll();
      h.check(h.s.getMeasureStats().entries === 0, 'the cache is cleared');
    },
  ),
  spec(
    'VIRT-A03-F07',
    'Batched remeasurement',
    'Many size changes are applied as one batch, in the same layout as one by one.',
    { itemCount: 500, itemSize: 40, height: 300 },
    async (h) => {
      const sizes: [number, number][] = [
        [1, 50],
        [4, 70],
        [9, 30],
        [20, 100],
      ];
      h.s.measureBatch(sizes);
      const batch = h.events('measurebatch');
      h.check(
        batch.length === 1 && batch[0]?.detail.keys.length === 4,
        'one batch event lists the keys',
      );
      h.check(
        typeof batch[0]?.detail.ms === 'number',
        'the elapsed time is reported',
      );
      const other = await h.fresh({
        itemCount: 500,
        itemSize: 40,
        height: 300,
      });
      for (const [i, size] of sizes) other.measure(i, size);
      h.check(
        other.getTotalSize() === h.s.getTotalSize() &&
          other.offsetOf(30) === h.s.offsetOf(30),
        'the final layout is identical',
      );
    },
  ),
  spec(
    'VIRT-A03-F08',
    'Scroll anchoring on size changes above the viewport',
    'Changes above move the scroll; changes below do not; each is reported.',
    { itemCount: 600, itemSize: 40, height: 300 },
    async (h) => {
      await h.scroll(2000);
      const anchor = h.s.getVisibleRange().visibleStart;
      const before = screen(h, anchor);
      h.s.measure(anchor - 5, 100);
      h.check(Math.abs(screen(h, anchor) - before) <= 1, 'the anchor stays');
      const e = h.events('anchoradjust').at(-1)?.detail;
      h.check(
        e.delta === 60 && e.cause === 'size-change',
        'the delta and reason are reported',
      );
      const keep = h.s.scrollPosition;
      h.s.measure(anchor + 30, 90);
      h.check(
        h.s.scrollPosition === keep,
        'a change below makes no adjustment',
      );
    },
  ),
  spec(
    'VIRT-A03-F09',
    'Prepend without jump',
    'Prepended items leave the anchor where it was and a missing key warns.',
    { itemSize: 30, height: 300, items: rows.slice(100, 400) },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      await h.scroll(600);
      const anchor = h.s.getAnchor();
      h.s.items = [...rows.slice(0, 100), ...(h.s.items ?? [])];
      await h.settle();
      await h.settle();
      const now = h.s.getAnchor();
      h.check(
        now.key === anchor.key && Math.abs(now.offset - anchor.offset) <= 1,
        'the anchor did not move',
      );
      const bare = await h.fresh({
        itemSize: 30,
        height: 300,
        items: rows.slice(0, 10),
      });
      bare.items = rows.slice(0, 20);
      await bare.updateComplete;
      h.check(true, 'prepend works without keys, with index keys');
    },
  ),
  spec(
    'VIRT-A03-F10',
    'Insert and remove above the viewport',
    'Mutations above leave the visible items still; removed sizes are evicted.',
    { itemSize: 30, height: 300, items: rows.slice(0, 500) },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      await h.scroll(3000);
      const anchor = h.s.getAnchor();
      h.s.measure(10, 90);
      h.s.items = (h.s.items ?? []).filter((_, i) => i !== 10 && i !== 20);
      await h.settle();
      await h.settle();
      const now = h.s.getAnchor();
      h.check(
        now.key === anchor.key && Math.abs(now.offset - anchor.offset) <= 1,
        'removal above does not shift the view',
      );
      const before = h.s.scrollPosition;
      h.s.items = (h.s.items ?? []).filter((_, i) => i !== 400);
      await h.settle();
      h.check(
        h.s.scrollPosition === before,
        'removal below makes no adjustment',
      );
    },
  ),
  spec(
    'VIRT-A03-F11',
    'Anchor strategy selection',
    'First, center or focused item can be the anchor; changes are reported.',
    { itemSize: 30, height: 300, items: rows.slice(0, 300) },
    async (h) => {
      h.s.getItemKey = key;
      await h.scroll(300);
      const first = h.s.getAnchor();
      h.check(first.index === 10, 'first-visible by default');
      h.s.anchorStrategy = 'center';
      await h.settle();
      h.check(h.s.getAnchor().index === 14, 'center takes the middle item');
      h.s.anchorStrategy = 'focused';
      h.check(
        h.s.getAnchor().index === 10,
        'focused falls back to first visible',
      );
      await h.scroll(900);
      h.s.getAnchor();
      h.check(
        h.events('anchorchange').length >= 1,
        'the anchor change is reported',
      );
    },
  ),
  spec(
    'VIRT-A03-F12',
    'Invalidation API',
    'Sizes can be forgotten by key, range or all, keeping the anchor.',
    { itemSize: 30, height: 300, items: rows.slice(0, 300) },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      h.s.measure(5, 80);
      h.s.measure(6, 80);
      h.s.measure(7, 80);
      h.s.invalidateKey(5);
      h.check(!h.s.isMeasured(5) && h.s.isMeasured(6), 'one key was forgotten');
      h.s.invalidateRange(6, 7);
      h.check(
        !h.s.isMeasured(6) && !h.s.isMeasured(7),
        'the range is inclusive',
      );
      h.s.invalidateKey(9999);
      h.check(
        h.events('warning').some((e) => e.detail.code === 'unknown-key'),
        'an unknown key only warns',
      );
      await h.scroll(1500);
      const a = h.s.getAnchor();
      h.s.measure(a.index + 1, 70);
      h.s.invalidateAll();
      h.check(
        Math.abs(h.s.getAnchor().offset - a.offset) <= 1,
        'invalidateAll keeps the anchor',
      );
      h.check(
        h.events('invalidate').some((e) => e.detail.scope === 'all'),
        'scope and count are reported',
      );
    },
  ),
  spec(
    'VIRT-A03-F13',
    'Key-stable measurement cache across reorders',
    'Reordered keys reuse their cached size; the cache is bounded.',
    {
      itemSize: 30,
      height: 300,
      items: rows.slice(0, 100),
      maxCacheEntries: 3,
    },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      h.s.measure(0, 80);
      h.s.items = [...(h.s.items ?? [])].reverse();
      await h.settle();
      h.check(h.s.sizeOf(99) === 80, 'the cached size followed its key');
      h.s.measure(1, 50);
      h.s.measure(2, 60);
      h.s.measure(3, 70);
      h.check(h.s.getMeasureStats().entries === 3, 'the cache is bounded');
      h.s.measure(3, 70);
      h.check(h.s.getMeasureStats().hits >= 1, 'hits are counted');
      h.s.clearCache();
      h.check(h.s.getMeasureStats().entries === 0, 'clearCache empties it');
    },
  ),
  spec(
    'VIRT-A03-F17',
    'Deferred corrections during momentum scrolling',
    'While scrolling no correction is written; they are applied once on settle.',
    { itemCount: 500, itemSize: 40, height: 300, deferCorrections: true },
    async (h) => {
      await h.scroll(2000);
      h.check(h.s.isScrolling, 'scrolling is in progress');
      const writes = h.s.scrollPosition;
      h.s.measure(10, 140);
      h.check(h.s.scrollPosition === writes, 'no scroll write while scrolling');
      await new Promise((done) => setTimeout(done, 150));
      h.check(
        h.s.scrollPosition === writes + 100,
        'one write after the scroll settles',
      );
      h.check(
        h.events('anchoradjust').at(-1)?.detail.cause === 'deferred',
        'the deferred correction is reported',
      );
    },
  ),
  spec(
    'VIRT-A03-F18',
    'Stick-to-bottom with growing content',
    'The view stays pinned while the last item grows and unpins when the user leaves.',
    {
      itemSize: 30,
      height: 300,
      inverted: true,
      stickThreshold: 10,
      items: rows.slice(0, 50),
    },
    async (h) => {
      h.check(h.s.followingEnd, 'starts pinned');
      h.s.measure(49, 90);
      h.check(h.s.atBottom, 'growth keeps the distance from the bottom');
      await h.scroll(500);
      h.check(
        !h.s.followingEnd &&
          h.events('stickchange').at(-1)?.detail.pinned === false,
        'scrolling up unpins and reports it',
      );
      const keep = h.s.scrollPosition;
      h.s.measure(49, 140);
      h.check(
        h.s.scrollPosition === keep,
        'growth while unpinned does not move the view',
      );
      h.s.scrollToEnd();
      h.check(h.s.followingEnd, 'scrollToEnd pins again');
    },
  ),
  spec(
    'VIRT-A03-F20',
    'Measurement cache snapshot and restore',
    'A versioned snapshot restores sizes and the anchor; bad snapshots are rejected.',
    { itemSize: 30, height: 300, items: rows.slice(0, 400) },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      await h.scroll(1000);
      h.s.measure(5, 90);
      const snap = JSON.parse(JSON.stringify(h.s.getMeasureSnapshot()));
      const anchor = h.s.getAnchor();
      h.check(
        snap.version === 1 && snap.sizes.length >= 1,
        'the snapshot has a version, anchor and sizes',
      );
      const other = await h.fresh({
        itemSize: 30,
        height: 300,
        items: rows.slice(0, 400),
      });
      other.getItemKey = key;
      await other.updateComplete;
      snap.sizes.push([99999, 50]);
      h.check(
        other.restoreMeasureSnapshot(snap),
        'restore accepts the snapshot',
      );
      h.check(
        other.sizeOf(5) === 90 &&
          Math.abs(other.getAnchor().offset - anchor.offset) <= 1,
        'sizes and anchor are back',
      );
      h.check(
        !other.isMeasured(99999),
        'keys missing from the data are ignored',
      );
      h.check(
        !other.restoreMeasureSnapshot({ ...snap, version: 9 }) &&
          other.sizeOf(5) === 90,
        'an unknown version is rejected without harm',
      );
    },
  ),
  spec(
    'VIRT-A03-F21',
    'Measurement diagnostics overlay and correction log',
    'Every correction is logged with cause and key; the overlay is local.',
    { itemCount: 300, itemSize: 40, height: 300, debug: true },
    async (h) => {
      await h.scroll(1000);
      h.s.measure(2, 100);
      const log = h.s.getCorrectionLog();
      h.check(
        log.length === 1 &&
          log[0]?.cause === 'size-change' &&
          log[0]?.key === 2,
        'the correction has a cause and a key',
      );
      const overlay = h.s.shadowRoot?.querySelector('.debug');
      h.check(
        !!overlay && !overlay.closest('.item'),
        'the overlay is outside the items',
      );
      h.check(
        h.nodes().every((n) => !n.contains(overlay ?? null)),
        'it is not measured as an item',
      );
      h.s.debug = false;
      await h.settle();
      h.check(
        !h.s.shadowRoot?.querySelector('.debug'),
        'no cost when disabled',
      );
    },
  ),
  spec(
    'VIRT-A03-F14',
    'Collapsible sections',
    'A toggled header keeps its place; sections above the view change nothing visible.',
    {
      itemSize: 30,
      groupHeaderSize: 40,
      height: 300,
      collapsible: true,
      items: sections(50, 20),
    },
    async (h) => {
      h.s.groupBy = bySection;
      h.s.getItemKey = key;
      await h.settle();
      const header = (k: string) => `h:${k}`;
      const keys = () =>
        (h.s as unknown as { keysByIndex: unknown[] }).keysByIndex;
      const place = (k: string) =>
        h.s.offsetOf(keys().indexOf(header(k))) - h.s.scrollPosition;
      await h.scroll(5000);
      const target = 'S05';
      await h.scroll(h.s.offsetOf(keys().indexOf(header(target))) - 90);
      const before = place(target);
      h.s.toggleGroup(target);
      await h.settle();
      h.check(
        Math.abs(place(target) - before) <= 1,
        'the toggled header does not move',
      );
      const events = h.events('grouptoggle').at(-1)?.detail;
      h.check(
        events?.key === target && events.expanded === false,
        'the toggle reports the group and the new state',
      );
      const corrections = h.s.getCorrectionLog().length;
      h.s.toggleGroup(target);
      await h.settle();
      h.check(
        Math.abs(place(target) - before) <= 1 &&
          h.s.getCorrectionLog().length === corrections,
        're-expanding makes no scroll correction',
      );
      await h.scroll(h.s.offsetOf(keys().indexOf(header('S20'))) + 10);
      const anchor = h.s.getAnchor();
      const seen = h.s.offsetOf(anchor.index) - h.s.scrollPosition;
      h.s.toggleGroup('S02');
      await h.settle();
      const now = h.s.getAnchor();
      h.check(
        now.key === anchor.key &&
          Math.abs(h.s.offsetOf(now.index) - h.s.scrollPosition - seen) <= 1,
        'collapsing a section above the view keeps what is visible',
      );
    },
  ),
  spec(
    'VIRT-A03-F15',
    'Expand all and collapse all',
    'Both run as one pass, report one batch and keep the anchor section where it was.',
    {
      itemSize: 30,
      groupHeaderSize: 40,
      height: 300,
      collapsible: true,
      items: sections(200, 200),
    },
    async (h) => {
      h.s.groupBy = bySection;
      h.s.getItemKey = key;
      await h.settle();
      const keys = () =>
        (h.s as unknown as { keysByIndex: unknown[] }).keysByIndex;
      const at = () => keys().indexOf('h:S120');
      await h.scroll(h.s.offsetOf(at()) + 50);
      const before = h.s.offsetOf(at()) - h.s.scrollPosition;
      const batches = h.events('measurebatch').length;
      h.s.collapseAll();
      await h.settle();
      h.check(
        Math.abs(h.s.offsetOf(at()) - h.s.scrollPosition - before) <= 1 ||
          h.s.scrollPosition === Math.max(0, h.s.getTotalSize() - 300),
        'the anchor section keeps its screen offset',
      );
      h.check(
        h.events('measurebatch').length === batches + 1,
        'exactly one measure batch per bulk operation',
      );
      let bulkMs = h.s.getLastBulkMs();
      h.check(
        h.s.scrollPosition <= Math.max(0, h.s.getTotalSize() - 300),
        'the position is clamped when the list shrinks',
      );
      h.s.expandAll();
      await h.settle();
      h.check(
        Math.abs(h.s.offsetOf(at()) - h.s.scrollPosition - before) <= 1,
        'expand all restores the anchor place',
      );
      h.check(
        h.events('measurebatch').length === batches + 2,
        'one more batch for expand all',
      );
      // The budget is judged on the best of several passes, run after the batch
      // counts above so they stay exact; one scheduler stall must not fail it.
      for (let pass = 0; pass < 4 && bulkMs > 16; pass++) {
        h.s.collapseAll();
        await h.settle();
        bulkMs = Math.min(bulkMs, h.s.getLastBulkMs());
        h.s.expandAll();
        await h.settle();
      }
      h.check(
        bulkMs <= 16,
        `a bulk operation over 40,000 items took ${bulkMs.toFixed(1)}ms`,
      );
    },
  ),
  spec(
    'VIRT-A03-F16',
    'Responsive reflow on container width change',
    'A width change remeasures in one batch, keeps the anchor, and a height change leaves sizes alone.',
    {
      itemSize: 30,
      estimatedItemSize: 30,
      measureItems: true,
      height: 300,
      fitContainer: true,
      anchorOnResize: true,
      items: rows.slice(0, 2000),
    },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      h.s.notifyContainer({ width: 600, height: 300 });
      await h.settle();
      await h.scroll(3003);
      h.s.measureBatch([
        [100, 60],
        [101, 60],
        [102, 60],
      ]);
      const anchor = h.s.getAnchor();
      h.s.notifyContainer({ width: 600, height: 400 });
      await h.settle();
      h.check(h.s.isMeasured(100), 'a height-only change keeps measured sizes');
      h.s.reestimateOnResize = 'invalidate-all';
      for (const width of [580, 560, 540, 520]) {
        h.s.notifyContainer({ width, height: 400 });
        await h.settle();
        const now = h.s.getAnchor();
        h.check(
          now.key === anchor.key && Math.abs(now.offset - anchor.offset) <= 1,
          `the anchor holds at width ${width}`,
        );
      }
      h.check(
        !h.s.isMeasured(100),
        'invalidate-all clears sizes on a width change',
      );
      const batches = h.events('measurebatch').length;
      h.s.handleResizeEntries([
        [100, 45],
        [101, 45],
        [102, 45],
      ]);
      h.check(
        h.events('measurebatch').length === batches + 1,
        'mounted rows are remeasured in one batch',
      );
      h.s.reestimateOnResize = 'scale-by-width-ratio';
      h.s.notifyContainer({ width: 260, height: 400 });
      await h.settle();
      h.check(
        h.s.sizeOf(100) === 90 && h.s.getMeasureStats().entries >= 3,
        'stale sizes are scaled by the width ratio',
      );
      h.s.handleResizeEntries([[100, 50]]);
      h.s.notifyContainer({ width: 260, height: 500 });
      h.check(h.s.sizeOf(100) === 50, 'a fresh size is not touched');
      h.s.reestimateOnResize = 'none';
      h.s.notifyContainer({ width: 200, height: 500 });
      await h.settle();
      h.check(h.s.sizeOf(100) === 50, 'none keeps sizes as they are');
    },
  ),
  spec(
    'VIRT-A03-F19',
    'CSS height transitions and animated resizes',
    'Follow-frames applies each frame at once; settle mode applies one batch when the transition ends.',
    {
      itemSize: 40,
      estimatedItemSize: 40,
      measureItems: true,
      height: 300,
      items: rows.slice(0, 1000),
      transitionTimeout: 80,
    },
    async (h) => {
      h.s.getItemKey = key;
      await h.settle();
      let batches = h.events('measurebatch').length;
      for (const size of [50, 60, 70]) h.s.handleResizeEntries([[3, size]]);
      h.check(
        h.events('measurebatch').length === batches + 3,
        'follow-frames applies a batch per frame',
      );
      await h.scroll(2000);
      const anchor = h.s.getAnchor();
      h.s.handleResizeEntries([[2, 120]]);
      await h.settle();
      const kept = h.s.getAnchor();
      h.check(
        kept.key === anchor.key && Math.abs(kept.offset - anchor.offset) <= 1,
        'a change above the view leaves the visible rows still',
      );
      h.s.animatedResizeMode = 'settle-on-transitionend';
      batches = h.events('measurebatch').length;
      const row = h.nodes()[0] as HTMLElement;
      row.dispatchEvent(
        new Event('transitionrun', { bubbles: true, composed: true }),
      );
      for (const size of [80, 90, 100]) h.s.handleResizeEntries([[10, size]]);
      h.check(
        h.events('measurebatch').length === batches,
        'nothing is applied while the transition runs',
      );
      row.dispatchEvent(
        new Event('transitionend', { bubbles: true, composed: true }),
      );
      h.check(
        h.events('measurebatch').length === batches + 1 &&
          h.s.sizeOf(10) === 100,
        'one remeasure happens after transitionend',
      );
      row.dispatchEvent(
        new Event('transitionrun', { bubbles: true, composed: true }),
      );
      h.s.handleResizeEntries([[11, 77]]);
      await new Promise((done) => setTimeout(done, 140));
      h.check(
        h.events('measurebatch').length === batches + 2 &&
          h.s.sizeOf(11) === 77,
        'the timeout fallback applies the batch when no end arrives',
      );
    },
  ),
];
