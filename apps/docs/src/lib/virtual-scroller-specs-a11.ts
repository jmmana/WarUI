import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
const base = { itemSize: 40, width: 300, height: 200, overscan: 3 };

/** A11 Performance and scalability. */
export const virtualScrollerSpecsA11: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A11-F01',
    'Passive scroll and wheel listeners',
    'Every scroll, wheel and touch listener is passive by default and is reported by the diagnostics.',
    { ...base },
    async (h) => {
      h.s.items = nums(10000);
      await h.settle();
      const list = h.s.getListenerDiagnostics();
      const types = list.map((l) => l.type);
      h.check(
        ['scroll', 'wheel', 'touchstart', 'touchmove'].every((t) =>
          types.includes(t),
        ),
        'scroll, wheel, touchstart and touchmove are registered',
      );
      h.check(
        list.every((l) => l.passive),
        'every listener is passive by default',
      );
      h.check(
        h.s.scrollListenerOptions.passive === true,
        'the listener options say passive',
      );
      const wheel = new WheelEvent('wheel', {
        deltaY: 30,
        bubbles: true,
        cancelable: true,
      });
      h.viewport().dispatchEvent(wheel);
      h.check(!wheel.defaultPrevented, 'wheel is never cancelled');
      h.s.passiveListeners = false;
      await h.settle();
      h.check(
        h
          .events('warning')
          .some((e) => e.detail.code === 'non-passive-listeners'),
        'opting out warns',
      );
      h.check(
        h.s
          .getListenerDiagnostics()
          .every((l) => !l.passive || l.target === 'window'),
        'the opt-out is reported',
      );
      h.s.passiveListeners = true;
      await h.settle();
      h.s.remove();
      h.check(
        h.s.getListenerDiagnostics().length === 0,
        'the count returns to 0 after removal',
      );
    },
  ),
  spec(
    'VIRT-A11-F02',
    'requestAnimationFrame-batched render updates',
    'Scroll events are coalesced so that one frame commits one range, with the last offset winning.',
    { ...base, renderBatching: true },
    async (h) => {
      h.s.items = nums(50000);
      const frames: (() => void)[] = [];
      let cancelled = 0;
      h.s.scheduler = (cb) => {
        frames.push(cb);
        return () => {
          cancelled++;
          frames.length = 0;
        };
      };
      await h.settle();
      h.s.resetMetrics();
      const el = h.viewport();
      for (const top of [400, 800, 1200, 1600, 2000, 2400, 2800, 3200]) {
        el.scrollTop = top;
        el.dispatchEvent(new Event('scroll'));
      }
      h.check(frames.length === 1, 'eight events make one scheduled frame');
      frames.shift()?.();
      await h.settle();
      const m = h.s.getMetrics();
      h.check(m.eventsReceived === 8, 'all eight events are counted');
      h.check(m.framesCommitted === 1, 'one frame was committed');
      h.check(h.s.getScrollOffset() === 3200, 'the last offset wins');
      h.check(h.indices().includes(80), 'the last position was rendered');
      el.scrollTop = 4000;
      el.dispatchEvent(new Event('scroll'));
      h.check(frames.length === 1, 'a new frame is pending');
      const other = await h.fresh({
        ...base,
        items: nums(100),
        renderBatching: true,
      });
      const root = other.shadowRoot?.querySelector('.viewport') as HTMLElement;
      root.scrollTop = 200;
      root.dispatchEvent(new Event('scroll'));
      await wait(60);
      h.check(
        other.getScrollOffset() === 200,
        'the default scheduler falls back and renders',
      );
      h.s.remove();
      h.check(
        cancelled === 1 && frames.length === 0,
        'the pending frame is cancelled on destroy',
      );
      h.check(
        h.s.getResourceReport().rafHandles === 0,
        'no frame handle is left',
      );
    },
  ),
  spec(
    'VIRT-A11-F03',
    'Read/write phase separation',
    'The layout guard reports template reads that happen in the write phase.',
    { ...base, devLayoutGuard: true },
    async (h) => {
      h.s.items = nums(2000);
      await h.settle();
      h.s.itemTemplate = ({ index }) => {
        if (index === 0) h.s.guardRead('bad template');
        return `row ${index}`;
      };
      await h.scroll(0);
      h.s.requestUpdate();
      await h.settle();
      h.check(
        h.events('layoutviolation').length >= 1 &&
          h.events('layoutviolation')[0]?.detail.source === 'bad template',
        'a read during render is reported with its source',
      );
      const count = h.s.getMetrics().layoutViolations;
      h.s.measurePhase(() => h.s.guardRead('read phase'));
      h.check(
        h.s.getMetrics().layoutViolations === count,
        'reads in the measure phase are fine',
      );
      h.s.mutatePhase(() => h.s.guardRead('write phase'));
      h.check(
        h.s.getMetrics().layoutViolations === count + 1,
        'reads in the mutate phase are violations',
      );
      h.s.itemTemplate = null;
      h.s.devLayoutGuard = false;
      h.s.mutatePhase(() => h.s.guardRead('guard off'));
      h.check(
        h.s.getMetrics().layoutViolations === count + 1,
        'with the guard off nothing is counted',
      );
      const before = h.s.getMetrics().layoutViolations;
      for (let i = 1; i <= 5; i++) await h.scroll(i * 700);
      h.check(
        h.s.getMetrics().layoutViolations === before,
        'built-in rows cause no violations while scrolling',
      );
    },
  ),
  spec(
    'VIRT-A11-F04',
    'Configurable overscan with direction bias',
    'Overscan rows are clamped to the data, and bias moves them in the scroll direction.',
    { ...base, overscan: 4, scrollSettleDelay: 1000 },
    async (h) => {
      h.s.items = nums(100000);
      await h.settle();
      let r = h.s.getVisibleRange();
      h.check(
        r.start === 0 && r.end === r.visibleEnd + 4,
        'clamped at the start of the data',
      );
      await h.scroll(8000);
      r = h.s.getVisibleRange();
      h.check(
        r.visibleStart - r.start === 4 && r.end - r.visibleEnd === 4,
        'symmetric overscan by default',
      );
      h.s.overscanDirectionBias = true;
      await h.scroll(8400);
      r = h.s.getVisibleRange();
      const ahead = r.end - r.visibleEnd;
      const behind = r.visibleStart - r.start;
      h.check(
        ahead / (ahead + behind) >= 0.75,
        `at least 75% of overscan is ahead (${ahead}/${ahead + behind})`,
      );
      await h.scroll(8000);
      r = h.s.getVisibleRange();
      h.check(
        r.visibleStart - r.start >= 6,
        'the bias follows a reversed direction',
      );
      await h.until(
        () => !h.s.hasAttribute('data-scrolling'),
        'scrolling ends',
      );
      r = h.s.getVisibleRange();
      h.check(
        r.visibleStart - r.start === 4 && r.end - r.visibleEnd === 4,
        'the bias resets when scrolling ends',
      );
      h.check(
        h.s.getRenderedRange().end === r.end,
        'getRenderedRange matches the range',
      );
      h.s.overscan = 0;
      await h.settle();
      r = h.s.getVisibleRange();
      h.check(
        r.start === r.visibleStart && r.end === r.visibleEnd,
        'overscan 0 renders only the visible rows',
      );
      h.s.overscan = 2.5;
      await h.settle();
      h.check(
        h.events('warning').some((e) => e.detail.code === 'overscan-clamped'),
        'a non-integer overscan warns',
      );
      const small = await h.fresh({ ...base, items: nums(3), overscan: 10 });
      h.check(
        small.getVisibleRange().end === 3,
        'a small dataset is clamped to its bounds',
      );
    },
  ),
  spec(
    'VIRT-A11-F05',
    'DOM node recycling pool',
    'With recycling, node creation plateaus and reuse keeps counting.',
    { ...base, recycle: true },
    async (h) => {
      h.s.items = nums(200000);
      await h.settle();
      await h.scroll(900);
      const created = h.s.getMetrics().nodesCreated;
      h.check(created > 0, 'the first viewport created nodes');
      for (let i = 1; i <= 12; i++) await h.scroll(i * 900);
      const m = h.s.getMetrics();
      h.check(m.nodesCreated === created, 'no node is created while scrolling');
      h.check(m.nodesReused > 0, 'nodes are reused');
      h.check(h.events('itemrecycled').length > 0, 'itemRecycled fires');
      const node = h.nodes()[0];
      h.check(
        node?.getAttribute('aria-posinset') ===
          String(Number(node?.dataset.index) + 1),
        'aria-posinset is rewritten on rebind',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              !n.hasAttribute('data-focused') ||
              n.dataset.index === String(h.s.activeIndex),
          ),
        'no stale focus flag survives a rebind',
      );
      h.s.recyclePoolSize = 2;
      await h.scroll(0);
      h.check(h.s.getMetrics().poolSize <= 2, 'the idle pool respects its cap');
      h.s.recycle = false;
      await h.settle();
      const reused = h.s.getMetrics().nodesReused;
      await h.scroll(5000);
      h.check(
        h.s.getMetrics().nodesReused === reused,
        'recycling off reuses nothing',
      );
    },
  ),
  spec(
    'VIRT-A11-F06',
    'Fixed, estimated and measured sizing modes',
    'Fixed sizes never measure; estimated sizes converge when measured; the first visible item survives a switch.',
    { ...base },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      h.check(h.s.sizingMode === 'fixed', 'fixed mode by default');
      h.check(
        h.s.getMeasureStats().entries === 0,
        'fixed mode measures nothing',
      );
      h.s.estimatedItemSize = 40;
      h.s.itemSize = 40;
      await h.settle();
      h.check(h.s.sizingMode === 'estimated', 'estimated mode');
      const before = h.s.getTotalSize();
      h.s.measureBatch([
        [0, 80],
        [1, 80],
        [2, 80],
      ]);
      await h.settle();
      h.check(h.events('sizechange').length === 1, 'one sizeChange per batch');
      h.check(
        h.s.getTotalSize() === before + 120,
        'the total converges as items are measured',
      );
      await h.scroll(2000);
      const first = h.s.getVisibleRange().visibleStart;
      h.s.measureItems = true;
      await h.settle();
      h.check(h.s.sizingMode === 'measured', 'measured mode');
      h.check(
        h.s.getVisibleRange().visibleStart === first,
        'the first visible item is kept',
      );
    },
  ),
  spec(
    'VIRT-A11-F07',
    'Batched ResizeObserver measurement',
    'One observer serves the scroller, a batch is applied once and removed rows are released.',
    { ...base, measureItems: true, estimatedItemSize: 40 },
    async (h) => {
      h.s.items = nums(3000);
      await h.settle();
      h.check(
        h.s.getResourceReport().observers === 1,
        'exactly one ResizeObserver',
      );
      h.s.measureBatch([
        [10, 60],
        [11, 70],
        [12, 80],
        [13, 90],
      ]);
      h.check(h.events('measurebatch').length === 1, 'a batch reports once');
      h.check(h.events('sizechange').length === 1, 'and changes sizes once');
      const stats = h.s.getCacheStats();
      h.check(stats.updates >= 4, 'every size was applied');
      await h.scroll(3000);
      await h.scroll(0);
      h.check(
        h.s.getResourceReport().observers === 1,
        'still one observer after scrolling',
      );
      const observed = (h.s as unknown as { observed: Set<HTMLElement> })
        .observed;
      h.check(
        [...observed].every((n) => n.isConnected),
        'rows that were removed are unobserved',
      );
      h.check(
        observed.size === h.nodes().length,
        'observed rows equal mounted rows',
      );
    },
  ),
  spec(
    'VIRT-A11-F08',
    'Scroll position anchoring on size correction',
    'A size change above the viewport shifts scrollTop so the anchor row stays put.',
    { ...base, estimatedItemSize: 40 },
    async (h) => {
      h.s.items = nums(3000);
      await h.settle();
      await h.scroll(4000);
      const anchor = h.s.getVisibleRange().visibleStart;
      const row = () =>
        h.nodes().find((n) => n.dataset.index === String(anchor));
      const before = h.s.offsetOf(anchor) - h.s.getScrollOffset();
      h.s.measure(2, 100);
      await h.settle();
      const after = h.s.offsetOf(anchor) - h.s.getScrollOffset();
      h.check(Math.abs(after - before) <= 1, 'the anchor stays within 1px');
      h.check(row() !== undefined, 'the anchor row is still mounted');
      const log = h.s.getCorrectionLog().at(-1);
      h.check(
        log?.delta === 60 && log.cause === 'size-change',
        'the correction reports delta and reason',
      );
      h.check(
        h.events('anchoradjust').at(-1)?.detail.delta === 60,
        'anchorAdjust carries the delta',
      );
      h.s.deferCorrections = true;
      await h.scroll(h.s.getScrollOffset());
      const top = h.s.getScrollOffset();
      h.s.measure(3, 100);
      h.check(
        h.s.getScrollOffset() === top,
        'no correction while a fling is active',
      );
      await wait(120);
      h.check(
        h.s.getScrollOffset() === top + 60,
        'the correction is applied at scroll end',
      );
    },
  ),
  spec(
    'VIRT-A11-F09',
    'Is-scrolling state with lightweight placeholders',
    'Rows scrolled into view during a scroll are placeholders of full size; settled rows stay full.',
    {
      ...base,
      placeholders: true,
      useIsScrolling: true,
      scrollSettleDelay: 60,
    },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      const before = h
        .nodes()
        .map((n) => n.dataset.index)
        .join();
      h.check(
        h.nodes().every((n) => !n.hasAttribute('data-placeholder')),
        'idle rows are full',
      );
      h.check(h.s.isScrolling === false, 'not scrolling yet');
      await h.scroll(600);
      h.check(
        h.nodes().some((n) => n.hasAttribute('data-placeholder')),
        'new rows are placeholders while scrolling',
      );
      const kept = h
        .nodes()
        .filter((n) => before.split(',').includes(n.dataset.index ?? ''));
      h.check(
        kept.every((n) => !n.hasAttribute('data-placeholder')),
        'rows rendered before scrolling are not downgraded',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              n.getAttribute('aria-hidden') !== 'true' ||
              n.hasAttribute('data-placeholder'),
          ),
        'only placeholders are hidden from assistive technology',
      );
      h.check(
        h.s.offsetOf(25) === 1000,
        'placeholder rows keep the full row size',
      );
      await wait(140);
      await h.settle();
      h.check(
        h.nodes().every((n) => !n.hasAttribute('data-placeholder')),
        'full rows return after the settle delay',
      );
      h.s.downgradeRendered = true;
      await h.scroll(1200);
      h.check(
        h.nodes().every((n) => n.hasAttribute('data-placeholder')),
        'downgradeRendered downgrades every row',
      );
      await h.s.scrollToIndex(2500);
      h.check(
        h.s.getVisibleRange().visibleStart <= 2500,
        'programmatic scrolling works with the state on',
      );
    },
  ),
  spec(
    'VIRT-A11-F10',
    'Scroll-settle detection tuning',
    'The settle point follows scrollend when enabled, else a delay after the last scroll, and fires once.',
    { ...base, scrollSettleDelay: 80, nativeScrollEnd: 'off' },
    async (h) => {
      h.s.items = nums(2000);
      await h.settle();
      await h.scroll(300);
      // Scrolled and timed in the same task: a 30ms timer started here always
      // fires before the 80ms settle timer, however busy the machine is.
      h.viewport().scrollTop = 500;
      h.viewport().dispatchEvent(new Event('scroll'));
      const early = wait(30);
      h.check(h.s.hasAttribute('data-scrolling'), 'scrolling is on');
      await early;
      h.check(
        h.events('scrollend').length === 0,
        'not settled before the delay',
      );
      await h.until(
        () => h.events('scrollend').length > 0,
        'settled after the delay',
      );
      h.check(
        h.events('scrollend').length === 1,
        'settled once after the delay',
      );
      h.check(
        !h.s.hasAttribute('data-scrolling'),
        'the state is off after settle',
      );
      h.s.nativeScrollEnd = 'on';
      await h.scroll(900);
      await wait(150);
      h.check(
        h.events('scrollend').length === 1,
        'the timer is not used when native scrollend is on',
      );
      h.viewport().dispatchEvent(new Event('scrollend'));
      h.viewport().dispatchEvent(new Event('scrollend'));
      h.check(
        h.events('scrollend').length === 2,
        'scrollend settles exactly once per gesture',
      );
      await h.scroll(1000);
      h.s.remove();
      h.check(
        h.s.getResourceReport().timers === 0,
        'no timer remains after destroy',
      );
    },
  ),
  spec(
    'VIRT-A11-F11',
    'Offset scaling beyond the browser maximum element height',
    'A huge list keeps a capped spacer and stays fully reachable.',
    { ...base, maxPhysicalSize: 1000000 },
    async (h) => {
      h.s.items = nums(2000000);
      await h.settle();
      h.check(
        h.s.getPhysicalSize() <= 1000000,
        'the spacer never exceeds the cap',
      );
      h.check(h.s.getScaleFactor() > 1, 'scaling is active');
      await h.s.scrollToIndex(1999999, { align: 'end' });
      await h.settle();
      h.check(h.indices().includes(1999999), 'the last item is reachable');
      await h.s.scrollToIndex(0);
      await h.settle();
      h.check(h.indices().includes(0), 'the first item is reachable');
      await h.scroll(500000);
      const rows = h
        .nodes()
        .map((n) => Number(n.dataset.index))
        .sort((a, b) => a - b);
      h.check(
        rows.every((v, i) => i === 0 || v === (rows[i - 1] ?? 0) + 1),
        'rendered rows have no gaps',
      );
      const small = await h.fresh({
        ...base,
        items: nums(1000),
        maxPhysicalSize: 1000000,
      });
      h.check(
        small.getScaleFactor() === 1,
        'scaling is off when the list fits',
      );
    },
  ),
  spec(
    'VIRT-A11-F12',
    'Precise scrollToIndex under scaling',
    'Jumps align exactly and do not scroll when the row is already visible.',
    { ...base, maxPhysicalSize: 1000000 },
    async (h) => {
      h.s.items = nums(2000000);
      await h.settle();
      await h.s.scrollToIndex(1234567, { align: 'start' });
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart === 1234567,
        'start alignment is exact',
      );
      await h.s.scrollToIndex(1500000, { align: 'center' });
      await h.settle();
      const r = h.s.getVisibleRange();
      h.check(
        r.visibleStart <= 1500000 && r.visibleEnd > 1500000,
        'center alignment shows the row',
      );
      await h.s.scrollToIndex(1700000, { align: 'end' });
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleEnd - 1 === 1700000,
        'end alignment is exact',
      );
      const at = h.s.getScrollOffset();
      await h.s.scrollToIndex(1700000, { align: 'auto' });
      h.check(h.s.getScrollOffset() === at, 'auto does not move a visible row');
      const result = await h.s.scrollToIndex(1900000, { behavior: 'smooth' });
      h.check(
        result.status === 'completed',
        'a smooth jump on a scaled list completes',
      );
      h.check(
        h.events('scrollcomplete').length > 0,
        'navigation end is reported',
      );
    },
  ),
  spec(
    'VIRT-A11-F13',
    'Bounded measurement cache with eviction',
    'The cache never grows past its limit and never evicts rows in view.',
    { ...base, estimatedItemSize: 40, measurementCacheLimit: 50 },
    async (h) => {
      h.s.items = nums(10000);
      await h.settle();
      for (let i = 0; i < 400; i++) h.s.measure(i, 50);
      h.check(
        h.s.getCacheCounters().entries <= 50,
        'entries stay under the limit',
      );
      h.check(h.s.getCacheCounters().evictions >= 350, 'evictions are counted');
      h.check(h.s.getCacheCounters().misses >= 400, 'misses are counted');
      h.s.measure(399, 50);
      h.check(h.s.getCacheCounters().hits >= 1, 'hits are counted');
      await h.scroll(0);
      const visible = h.s.getVisibleRange();
      for (let i = visible.start; i < visible.end; i++) h.s.measure(i, 44);
      for (let i = 5000; i < 5200; i++) h.s.measure(i, 44);
      h.check(
        Array.from({ length: visible.end - visible.start }, (_, k) =>
          h.s.isMeasured(visible.start + k),
        ).every(Boolean),
        'visible and overscan rows are not evicted',
      );
      h.check(
        h.s.getMeasureStats().entries <= 50 + (visible.end - visible.start),
        'the bound holds with the protected rows',
      );
    },
  ),
  spec(
    'VIRT-A11-F14',
    'Logarithmic offset lookup structure',
    'The tree and the prefix cache give the same answers, and single updates are cheap.',
    { ...base, estimatedItemSize: 40 },
    async (h) => {
      const count = 200000;
      const sizes = nums(count).map((i) => 20 + (i % 7) * 5);
      const tree = h.s;
      tree.cache = 'fenwick';
      tree.itemSizes = sizes;
      tree.items = nums(count);
      await h.settle();
      const flat = await h.fresh({
        ...base,
        cache: 'prefix',
        itemSizes: sizes,
        items: nums(count),
      });
      let same = true;
      for (let i = 0; i < 400; i++) {
        const index = (i * 499) % count;
        if (tree.getOffsetForIndex(index) !== flat.getOffsetForIndex(index))
          same = false;
        const offset = (i * 40009) % tree.getTotalSize();
        if (tree.getIndexAtOffset(offset) !== flat.getIndexAtOffset(offset))
          same = false;
      }
      h.check(same, 'both strategies agree');
      const started = performance.now();
      for (let i = 0; i < 2000; i++)
        tree.getIndexAtOffset((i * 7919) % tree.getTotalSize());
      h.check(
        (performance.now() - started) / 2000 < 0.2,
        'lookups are under 0.2ms each',
      );
      const rebuilds = tree.getCacheStats().recomputeCount;
      tree.measure(100, 77);
      tree.getOffsetForIndex(150000);
      h.check(
        tree.getCacheStats().recomputeCount === rebuilds,
        'a size update does not rebuild the tree',
      );
      h.check(
        tree.getOffsetForIndex(101) - tree.getOffsetForIndex(100) === 77,
        'the update is visible',
      );
    },
  ),
  spec(
    'VIRT-A11-F15',
    'Web-worker-friendly serializable measurement cache',
    'The cache is a versioned object of typed arrays; mismatches are rejected with a typed error.',
    { ...base },
    async (h) => {
      const math = (
        customElements.get('war-virtual-scroller') as unknown as {
          performance: {
            math: typeof import('@warlockcode/warui/components/virtual-scroller/virtual-scroller-perf').WarVirtualMath;
          };
        }
      ).performance.math;
      const count = 300000;
      const sizes = math.estimateTextSizes(
        Float64Array.from({ length: count }, (_, i) => 20 + (i % 90)),
        30,
        20,
        8,
      );
      const cache = math.exportSizes(sizes, count);
      h.check(
        cache.version === 1 && cache.sizes instanceof Float64Array,
        'a versioned typed-array object',
      );
      const copy = structuredClone(cache, { transfer: [cache.sizes.buffer] });
      h.check(
        cache.sizes.byteLength === 0 && copy.sizes.length === count,
        'it transfers without copy',
      );
      h.s.items = nums(count);
      await h.settle();
      const started = performance.now();
      const ok = h.s.importSizeCache(copy);
      h.check(
        performance.now() - started < 16,
        'import takes under 16ms on the main thread',
      );
      h.check(ok, 'a matching cache is accepted');
      await h.settle();
      h.check(h.s.sizeOf(0) === copy.sizes[0], 'the imported size is used');
      h.check(
        !h.s.importSizeCache({ ...copy, version: 2 }),
        'a wrong version is rejected',
      );
      h.check(
        !h.s.importSizeCache({ ...copy, count: 5 }),
        'a wrong count is rejected',
      );
      h.check(
        h
          .events('warning')
          .filter((e) => e.detail.code === 'size-cache-rejected').length === 2,
        'each rejection is reported',
      );
      let code = '';
      try {
        math.importSizes({ version: 9 }, 1);
      } catch (error) {
        code = (error as { code: string }).code;
      }
      h.check(code === 'shape', 'the module throws a typed error');
      h.check(
        h.s.sizeOf(0) === copy.sizes[0],
        'estimates stay after a rejected import',
      );
    },
  ),
  spec(
    'VIRT-A11-F16',
    'CSS containment and content-visibility hints',
    'Rows are contained, only overscan rows get content-visibility, and containment can be turned off.',
    { ...base },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      const sheet = (
        customElements.get('war-virtual-scroller') as unknown as {
          styles: { cssText: string }[];
        }
      ).styles
        .map((s) => s.cssText)
        .join('');
      h.check(sheet.includes('contain: layout style'), 'rows are contained');
      h.check(
        sheet.includes('.item[data-overscan]') &&
          sheet.includes('content-visibility: auto'),
        'content-visibility is for overscan rows',
      );
      const range = h.s.getVisibleRange();
      const marked = h.nodes().filter((n) => n.hasAttribute('data-overscan'));
      h.check(
        marked.length ===
          range.end - range.start - (range.visibleEnd - range.visibleStart),
        'only overscan rows are marked',
      );
      h.check(
        marked.every(
          (n) =>
            Number(n.dataset.index) < range.visibleStart ||
            Number(n.dataset.index) >= range.visibleEnd,
        ),
        'visible rows are never marked',
      );
      h.check(
        h.s.style.getPropertyValue('--war-vs-intrinsic') === '40px',
        'the intrinsic size matches the row size',
      );
      h.s.containment = 'none';
      await h.settle();
      h.check(
        h.s.getAttribute('containment') === 'none',
        'containment can be disabled',
      );
      h.s.containment = 'strict';
      await h.settle();
      h.check(
        sheet.includes("[containment='strict']"),
        'strict adds paint containment',
      );
    },
  ),
  spec(
    'VIRT-A11-F17',
    'Streaming append without full relayout',
    'Chunks that arrive together make one update, and out-of-range appends only grow the spacer.',
    { ...base },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      const mounted = h.indices().join();
      const total = h.s.getTotalSize();
      const seen = h.events('totalsizechange').length;
      for (let i = 0; i < 5; i++) h.s.appendItems(nums(100));
      await h.settle();
      h.check(
        h.events('totalsizechange').length === seen + 1,
        'five appends coalesce into one update',
      );
      h.check(h.s.getTotalSize() === total + 500 * 40, 'the spacer grew');
      h.check(
        h.indices().join() === mounted,
        'no row changed outside the range',
      );
      await h.scroll(10000);
      const first = h.s.getVisibleRange().visibleStart;
      h.s.prependItems(nums(20));
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart === first + 20,
        'prepending keeps the anchor',
      );
      h.s.followOutput = 'smooth';
      await h.settle();
      await h.scroll(0);
      h.check(!h.s.following, 'follow disengages when the user scrolls up');
      await h.s.scrollToEnd();
      await h.settle();
      h.check(h.s.atBottom, 're-engages at the bottom');
    },
  ),
  spec(
    'VIRT-A11-F18',
    'Memory leak guard',
    'destroy() releases listeners, observers, frames and timers, and dataset swaps clear the cache.',
    { ...base, measureItems: true, estimatedItemSize: 40, devLeakCheck: true },
    async (h) => {
      h.s.items = nums(2000);
      await h.settle();
      await h.scroll(500);
      h.s.measure(5, 60);
      const live = h.s.getResourceReport();
      h.check(
        live.listeners > 0 && live.observers === 1 && live.cacheEntries === 1,
        'a live instance reports its resources',
      );
      h.s.items = nums(2000).map((i) => ({ id: i }));
      h.s.getItemKey = (item: unknown) => (item as { id: number }).id;
      await h.settle();
      h.check(
        h.s.getResourceReport().cacheEntries === 1,
        'keys that still exist keep their size',
      );
      h.s.items = nums(10).map((i) => ({ id: i + 9000 }));
      await h.settle();
      h.check(
        h.s.getResourceReport().cacheEntries === 0,
        'a dataset swap clears sizes of missing keys',
      );
      h.s.destroy();
      const report = h.s.getResourceReport();
      h.check(
        report.listeners === 0 &&
          report.observers === 0 &&
          report.rafHandles === 0 &&
          report.timers === 0 &&
          report.cacheEntries === 0,
        'destroy leaves nothing behind',
      );
      h.check(report.destroyed, 'the instance says it is destroyed');
      let nodes = 0;
      for (let i = 0; i < 25; i++) {
        const copy = await h.fresh({ ...base, items: nums(500) });
        nodes += copy.shadowRoot?.querySelectorAll('.item').length ?? 0;
        copy.remove();
        h.check(
          copy.getResourceReport().listeners === 0,
          'a removed instance holds no listener',
        );
      }
      h.check(nodes > 0, '25 mount cycles ran');
    },
  ),
  spec(
    'VIRT-A11-F19',
    'Live performance HUD',
    'The HUD shows local numbers and emits samples at the configured interval.',
    { ...base, perfHud: true, metricsInterval: 40 },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      await h.until(
        () => h.events('metricssample').length >= 2,
        'samples arrive at the interval',
      );
      const hud = h.s.shadowRoot?.querySelector('.hud');
      h.check(
        !!hud && hud.textContent.includes('nodes'),
        'the HUD is on screen',
      );
      const samples = h.events('metricssample');
      h.check(samples.length >= 2, 'samples arrive at the interval');
      const d = samples[0]?.detail;
      h.check(
        d &&
          [
            'fps',
            'frameP50',
            'frameP95',
            'longTasks',
            'nodes',
            'cacheEntries',
            'scaleFactor',
          ].every((k) => k in d),
        'a sample has the documented fields',
      );
      const started = performance.now();
      for (let i = 0; i < 200; i++) h.s.getMetrics();
      h.check(
        (performance.now() - started) / 200 < 0.5,
        'reading the numbers costs under 0.5ms',
      );
      h.s.perfHud = false;
      await h.settle();
      const count = h.events('metricssample').length;
      await wait(120);
      h.check(
        h.events('metricssample').length === count,
        'sampling stops when the HUD is off',
      );
      h.check(
        h.s.shadowRoot?.querySelector('.hud') === null,
        'the HUD is removed',
      );
    },
  ),
  spec(
    'VIRT-A11-F20',
    'Documented performance budgets with live budget check',
    'Every budget has a target, unit, method and reference; checkBudgets returns the results.',
    { ...base, recycle: true },
    async (h) => {
      h.s.items = nums(100000);
      await h.settle();
      const budgets = (
        customElements.get('war-virtual-scroller') as unknown as {
          performance: {
            budgets: Record<string, unknown>[];
            history: { release: string }[];
          };
        }
      ).performance;
      h.check(
        budgets.budgets.every(
          (b) =>
            typeof b.target === 'number' && b.unit && b.method && b.reference,
        ),
        'each budget documents target, unit, method and reference',
      );
      h.check(budgets.history.length >= 1, 'a budget history exists');
      for (let i = 1; i <= 6; i++) await h.scroll(i * 800);
      const results = h.s.checkBudgets();
      h.check(
        results.length === budgets.budgets.length &&
          results.every(
            (r) =>
              'id' in r &&
              'actual' in r &&
              'target' in r &&
              typeof r.pass === 'boolean',
          ),
        'checkBudgets has the documented shape',
      );
      const p0 = budgets.budgets
        .filter((b) => b.priority === 'P0')
        .map((b) => b.id);
      h.check(
        results.filter((r) => p0.includes(r.id)).every((r) => r.pass),
        'all P0 budgets pass with the defaults',
      );
    },
  ),
  spec(
    'VIRT-A11-F21',
    'Reproducible benchmark suite and comparison runner',
    'A seeded run repeats its counters, reports its environment and flags regressions.',
    { ...base },
    async (h) => {
      h.s.items = nums(20000);
      await h.settle();
      const one = await h.s.runBenchmark({ seed: 7, steps: 6 });
      const two = await h.s.runBenchmark({ seed: 7, steps: 6 });
      const names = Object.keys(one.scenarios);
      h.check(
        ['fling', 'jump', 'stream', 'resize', 'mount'].every((n) =>
          names.includes(n),
        ),
        'every scripted scenario ran',
      );
      h.check(
        names.every(
          (n) =>
            one.scenarios[n]?.nodes === two.scenarios[n]?.nodes &&
            one.scenarios[n]?.steps === 6,
        ),
        'the same seed gives the same counters',
      );
      h.check(
        one.environment.refreshRate === 60 &&
          one.environment.cpuSlowdown === 1 &&
          typeof one.environment.agent === 'string' &&
          one.environment.pixelRatio > 0,
        'the environment is recorded',
      );
      const compare = (
        customElements.get('war-virtual-scroller') as unknown as {
          performance: {
            compareBenchmarks: (a: unknown, b: unknown, t: number) => unknown[];
          };
        }
      ).performance.compareBenchmarks;
      h.check(
        compare(one, two, 0.1).length === 0,
        'equal runs show no regression',
      );
      const worse = structuredClone(two);
      const fling = worse.scenarios.fling;
      if (fling) fling.nodes = fling.nodes * 3;
      h.check(
        compare(one, worse, 0.1).length === 1,
        'a regression above the threshold is flagged',
      );
    },
  ),
];
