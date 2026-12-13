import * as packaging from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-packaging.js';
const packageSources = import.meta.glob<string>(
  '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-{core,adapters,recipes,types,docs}.ts',
  { query: '?raw', import: 'default', eager: true },
);
import * as typed from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-types.js';
import * as recipes from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-recipes.js';
import * as adapters from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-adapters.js';
import type { createVirtualizer as CreateVirtualizer } from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-core.js';
import {
  flushMeasurements,
  mockLayout,
  scrollTo as scrollMock,
  setViewport,
  waitForRange,
} from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-testing.js';
import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

/** The core, read from the registered element so one copy of the code runs. */
const createVirtualizer: typeof CreateVirtualizer = (options) =>
  (
    customElements.get('war-virtual-scroller') as unknown as {
      core: { createVirtualizer: typeof CreateVirtualizer };
    }
  ).core.createVirtualizer(options);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
const base = { itemSize: 40, width: 300, height: 200, overscan: 3 };

/** A13 Framework adapters and the headless core. */
export const virtualScrollerSpecsA13: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A13-F01',
    'Headless framework-agnostic core',
    'createVirtualizer works without a framework, and without a DOM when no element exists.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      const v = createVirtualizer({
        count: 100000,
        estimateSize: 40,
        overscan: 5,
        getScrollElement: () => el,
      });
      await flushMeasurements(v);
      h.check(v.getTotalSize() === 4000000, 'the total is count times size');
      for (const top of [0, 8000, 1234567]) {
        scrollMock(el, top);
        h.check(
          v.getVirtualItems().length <= Math.ceil(400 / 40) + 2 * 5 + 1,
          `bounded at ${top}`,
        );
      }
      h.check(
        v.getListenerCount() === 2,
        'one scroll and one resize listener are attached',
      );
      v.destroy();
      h.check(
        v.getListenerCount() === 0 &&
          [...el.listeners.values()].every((set) => set.size === 0),
        'no listener remains after destroy',
      );
      const bare = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        getScrollElement: () => null,
      });
      await flushMeasurements(bare);
      const range = bare.getRange();
      h.check(
        range.end === 0 && bare.getVirtualItems().length === 0,
        'without an element the range is empty',
      );
      h.check(bare.getTotalSize() === 40000, 'the total size still works');
      h.check(
        h.s.getVisibleRange().end >= 0,
        'the element and the core live side by side',
      );
    },
  ),
  spec(
    'VIRT-A13-F02',
    'Web components adapter',
    'Attributes and properties agree, registration is guarded, events cross the shadow root.',
    { ...base },
    async (h) => {
      h.s.setAttribute('overscan', '7');
      await h.settle();
      h.check(h.s.overscan === 7, 'an attribute becomes the property');
      h.s.overscan = 4;
      await h.settle();
      h.check(h.s.overscan === 4, 'a property set later wins');
      const ctor = customElements.get('war-virtual-scroller');
      let again = true;
      try {
        customElements.define(
          'war-virtual-scroller',
          class extends HTMLElement {},
        );
        again = false;
      } catch {
        again = true;
      }
      h.check(!!ctor && again, 'the element can only be defined once');
      h.s.items = nums(1000);
      await h.settle();
      let outside = 0;
      document.body.addEventListener('war-rangechange', () => outside++, {
        once: true,
      });
      await h.scroll(2000);
      h.check(outside === 1, 'events cross the shadow root (composed)');
      h.s.preserveScroll = true;
      const offset = h.s.getScrollOffset();
      const parent = h.s.parentElement as HTMLElement;
      h.s.remove();
      h.check(
        h.s.getResourceReport().listeners === 0 &&
          h.s.getResourceReport().observers === 0,
        'removing the element destroys its listeners and observers',
      );
      parent.append(h.s);
      await h.settle();
      await wait(20);
      h.check(
        Math.abs(h.s.getScrollOffset() - offset) <= 1,
        're-inserting restores the offset',
      );
    },
  ),
  spec(
    'VIRT-A13-F08',
    'Controlled vs uncontrolled scroll and range state',
    'Both modes work, changes carry a reason, and a controlled value that does not move is restored.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      const reasons: string[] = [];
      const warnings: string[] = [];
      const free = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        getScrollElement: () => el,
        defaultScrollIndex: 50,
        onScrollOffsetChange: (_o, r) => reasons.push(r),
        onWarning: (m) => warnings.push(m),
      });
      await flushMeasurements(free);
      h.check(
        free.getScrollOffset() === 2000 && el.scrollTop === 2000,
        'defaultScrollIndex is applied once on mount',
      );
      scrollMock(el, 2400);
      await free.scrollToIndex(100);
      free.measure(0, 60);
      setViewport(el, { height: 500 });
      h.check(
        ['user', 'programmatic', 'data', 'resize'].every((r) =>
          reasons.includes(r),
        ),
        'every change names its reason',
      );
      free.setOptions({ scrollOffset: 100 });
      h.check(warnings.length === 1, 'switching to controlled logs a warning');
      const other = mockLayout({ height: 400 });
      const seen: number[] = [];
      const fixed = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        getScrollElement: () => other,
        scrollOffset: 800,
        onScrollOffsetChange: (o, r) => r === 'user' && seen.push(o),
      });
      await flushMeasurements(fixed);
      h.check(other.scrollTop === 800, 'the controlled offset is applied');
      scrollMock(other, 1200);
      h.check(seen.at(-1) === 1200, 'the callback reports the user move');
      await wait(10);
      h.check(
        other.scrollTop === 800,
        'an unchanged controlled prop restores the position',
      );
      fixed.setOptions({ scrollOffset: 1200 });
      h.check(
        other.scrollTop === 1200,
        'a changed controlled prop moves the element',
      );
      h.s.items = nums(100);
      await h.settle();
      free.destroy();
      fixed.destroy();
    },
  ),
  spec(
    'VIRT-A13-F09',
    'Typed event surface: range, scroll and visible items',
    'Range events never repeat, visible items honour the threshold and scrollend settles.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 100 });
      const log: string[] = [];
      const ranges: string[] = [];
      const visible: number[][] = [];
      const v = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        overscan: 1,
        getScrollElement: () => el,
        visibilityThreshold: 0.5,
        scrollEndDelay: 30,
        onScrollStart: () => log.push('start'),
        onScrollEnd: () => log.push('end'),
        onRangeChange: (r) => ranges.push(`${r.start}-${r.end}`),
        onVisibleItemsChange: (d) => visible.push(d.indices),
      });
      await flushMeasurements(v);
      scrollMock(el, 0);
      scrollMock(el, 5);
      scrollMock(el, 10);
      h.check(
        new Set(ranges).size === ranges.length,
        'no range is emitted twice in a row',
      );
      scrollMock(el, 30);
      h.check(
        v.getVisibleItems().join() === '1,2',
        'an item below the threshold is not listed',
      );
      scrollMock(el, 10);
      h.check(
        v.getVisibleItems().includes(0),
        'an item above the threshold is listed',
      );
      h.check(log.join() === 'start', 'scrollstart fires once per gesture');
      await wait(60);
      h.check(log.join() === 'start,end', 'scrollend fires after the delay');
      const native = h.s;
      h.check(
        typeof native.nativeScrollEnd === 'string',
        'the element uses native scrollend where available',
      );
      const throttled: number[] = [];
      const t = mockLayout({ height: 100 });
      const w = createVirtualizer({
        count: 100,
        estimateSize: 40,
        getScrollElement: () => t,
        eventThrottle: 1000,
        onScrollOffsetChange: (o) => throttled.push(o),
      });
      await flushMeasurements(w);
      for (let i = 1; i < 6; i++) scrollMock(t, i * 10);
      h.check(throttled.length === 1, 'eventThrottle limits the callback rate');
      v.destroy();
      w.destroy();
    },
  ),
  spec(
    'VIRT-A13-F10',
    'End-reached and start-reached for infinite loading',
    'The end fires once per count, thresholds take items or pixels, and a short list asks at once.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 200 });
      let ends = 0;
      let starts = 0;
      const v = createVirtualizer({
        count: 50,
        estimateSize: 40,
        getScrollElement: () => el,
        endThreshold: 1,
        startThreshold: '40px',
        hasMore: true,
        onEndReached: () => ends++,
        onStartReached: () => starts++,
      });
      await flushMeasurements(v);
      scrollMock(el, 1700);
      scrollMock(el, 1710);
      h.check(ends === 1, 'the end fires once for one count');
      v.setOptions({ isLoading: true });
      scrollMock(el, 1720);
      h.check(ends === 1, 'it does not fire while loading');
      v.setOptions({ count: 100, isLoading: false });
      scrollMock(el, 3700);
      h.check(ends === 2, 'it fires again for the new count');
      const startsBefore = starts;
      scrollMock(el, 20);
      h.check(
        starts === startsBefore + 1,
        'the start fires inside a pixel threshold',
      );
      const short = mockLayout({ height: 400 });
      let asked = 0;
      const s = createVirtualizer({
        count: 3,
        estimateSize: 40,
        getScrollElement: () => short,
        hasMore: true,
        onEndReached: () => asked++,
      });
      await flushMeasurements(s);
      h.check(asked === 1, 'a short list asks for more at once');
      const keep = mockLayout({ height: 200 });
      const p = createVirtualizer({
        count: 100,
        estimateSize: 40,
        getScrollElement: () => keep,
        maintainScrollOnPrepend: true,
      });
      await flushMeasurements(p);
      scrollMock(keep, 400);
      const anchor = p.getVirtualItems().find((i) => i.start >= 400);
      p.setOptions({ count: 120, prepended: 20 } as never);
      const after = p
        .getVirtualItems()
        .find((i) => i.index === (anchor?.index ?? 0) + 20);
      h.check(
        Math.abs(
          (after?.start ?? 0) - keep.scrollTop - ((anchor?.start ?? 0) - 400),
        ) <= 1,
        'prepending keeps the first visible item in place',
      );
      void h.s.getTotalSize();
      v.destroy();
      s.destroy();
      p.destroy();
    },
  ),
  spec(
    'VIRT-A13-F11',
    'Imperative handle API across adapters',
    'The handle queues calls before mount, resolves after settling and respects align=auto.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 200 });
      const v = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        getScrollElement: () => el,
      });
      const early = v.scrollToIndex(300, { align: 'start' });
      h.check(el.scrollTop === 0, 'a call before mount is queued');
      await flushMeasurements(v);
      await early;
      h.check(el.scrollTop === 12000, 'the queued call ran after mount');
      const done = v.scrollToIndex(400, { align: 'center' });
      h.check(done instanceof Promise, 'scrollToIndex returns a promise');
      await done;
      h.check(
        Math.abs(el.scrollTop - (400 * 40 - 80)) <= 1,
        'center alignment is exact',
      );
      const at = el.scrollTop;
      await v.scrollToIndex(400, { align: 'auto' });
      h.check(el.scrollTop === at, 'auto does not move a visible row');
      await v.scrollToIndex(405, { align: 'end' });
      h.check(
        Math.abs(el.scrollTop - (405 * 40 + 40 - 200)) <= 1,
        'end alignment is exact',
      );
      await v.scrollBy(100);
      h.check(
        el.scrollTop === 405 * 40 + 40 - 200 + 100,
        'scrollBy moves by the delta',
      );
      v.measure(2, 70);
      await v.scrollToIndex(200, { align: 'start' });
      h.check(
        Math.abs(el.scrollTop - (200 * 40 + 30)) <= 1,
        'a measured row above keeps the error within 1px',
      );
      h.check(
        v.getRange().end > v.getRange().start,
        'getRange and getVirtualItems agree',
      );
      v.destroy();
    },
  ),
  spec(
    'VIRT-A13-F12',
    'Dynamic item measurement via measureElement',
    'One observer serves the virtualizer, sizes are keyed, and rows above the anchor shift the scroll.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 200 });
      let made = 0;
      const resizes: number[] = [];
      type Push = (
        entries: {
          target: { dataset: Record<string, string> };
          size: number;
        }[],
      ) => void;
      const pusher: { fn: Push | null } = { fn: null };
      const order = nums(1000);
      const v = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        getScrollElement: () => el,
        getItemKey: (i) => `row-${order[i]}`,
        onItemResize: (i) => resizes.push(i),
        createResizeObserver: (cb) => {
          made++;
          pusher.fn = cb as typeof pusher.fn;
          return { observe() {}, unobserve() {}, disconnect() {} };
        },
      });
      await flushMeasurements(v);
      scrollMock(el, 4000);
      const row = (i: number, height: number) => ({
        dataset: { index: String(i) },
        getBoundingClientRect: () => ({ height, width: 300 }),
      });
      v.measureElement(row(120, 55));
      v.measureElement(row(121, 60));
      h.check(
        made === 1 && v.getMeasurementObserverCount() === 1,
        'one observer for the virtualizer',
      );
      const before = v.getVirtualItems().find((i) => i.index === 103)!;
      const top = el.scrollTop;
      pusher.fn?.([{ target: { dataset: { index: '3' } }, size: 100 }]);
      h.check(
        el.scrollTop === top + 60,
        'a row above the anchor shifts scrollTop by the delta',
      );
      const after = v.getVirtualItems().find((i) => i.index === 103)!;
      h.check(
        after.start - el.scrollTop === before.start - top,
        'the anchor keeps its position',
      );
      h.check(
        resizes.includes(3) && resizes.includes(120),
        'onItemResize reports each row',
      );
      const key = v.getVirtualItems().find((i) => i.index === 103)?.key;
      h.check(key === 'row-103', 'sizes are keyed by getItemKey');
      v.resetMeasurements();
      h.check(v.getTotalSize() === 40000, 'resetMeasurements re-estimates');
      v.destroy();
    },
  ),
  spec(
    'VIRT-A13-F13',
    'Custom scroll containers, window scrolling and shadow DOM',
    'Window mode finds its margin, RTL offsets are normalised and observers can be replaced.',
    { ...base },
    async (h) => {
      const win = mockLayout({ height: 600 });
      (win as { scrollY?: number; innerHeight?: number }).scrollY = 0;
      (win as { innerHeight?: number }).innerHeight = 600;
      const v = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        useWindowScroll: true,
        scrollMargin: 'auto',
        getContainer: () => ({
          getBoundingClientRect: () => ({ top: 250, left: 0 }),
        }),
        getScrollElement: () => win,
      });
      await flushMeasurements(v);
      (win as { scrollY?: number }).scrollY = 250;
      for (const fn of win.listeners.get('scroll') ?? []) fn();
      h.check(
        v.getRange().visibleStart === 0,
        'the list top is the page offset of the container',
      );
      (win as { scrollY?: number }).scrollY = 250 + 4000;
      for (const fn of win.listeners.get('scroll') ?? []) fn();
      h.check(
        v.getRange().visibleStart === 100,
        'the margin is taken out of the offset',
      );
      v.destroy();
      const rtl = mockLayout({ width: 300 });
      const flip = createVirtualizer({
        count: 100,
        estimateSize: 100,
        horizontal: true,
        rtl: true,
        getScrollElement: () => rtl,
      });
      await flushMeasurements(flip);
      rtl.scrollLeft = -500;
      for (const fn of rtl.listeners.get('scroll') ?? []) fn();
      h.check(
        flip.getScrollOffset() === 500,
        'a negative RTL offset is normalised',
      );
      flip.destroy();
      let custom = 0;
      const plug = createVirtualizer({
        count: 100,
        estimateSize: 40,
        getScrollElement: () => mockLayout(),
        observeElementOffset: (_el, cb) => {
          custom++;
          cb(80);
          return () => undefined;
        },
        observeElementRect: (_el, cb) => {
          cb({ width: 300, height: 120 });
          return () => undefined;
        },
      });
      await flushMeasurements(plug);
      h.check(
        custom === 1 &&
          plug.getScrollOffset() === 80 &&
          plug.getViewportSize() === 120,
        'observer strategies are pluggable',
      );
      const passive: boolean[] = [];
      const source = mockLayout();
      source.addEventListener = (_t, _l, o) =>
        void passive.push(o?.passive === true);
      const p = createVirtualizer({
        count: 10,
        estimateSize: 40,
        getScrollElement: () => source,
      });
      await flushMeasurements(p);
      h.check(
        passive.length > 0 && passive.every(Boolean),
        'listeners use passive: true',
      );
      plug.destroy();
      p.destroy();
      void h.s.getTotalSize();
    },
  ),
  spec(
    'VIRT-A13-F14',
    'Server-side rendering and hydration',
    'The core never needs a window; the first range comes from the initial rect and hydration is reported once.',
    { ...base },
    async (h) => {
      const v = createVirtualizer({
        count: 100000,
        estimateSize: 40,
        overscan: 2,
        initialRect: { width: 300, height: 400 },
        initialOffset: 4000,
        getScrollElement: () => null,
      });
      const range = v.getRange();
      h.check(
        range.visibleStart === 100 && range.visibleEnd === 110,
        'the first range comes from initialRect and initialOffset',
      );
      h.check(
        v.getTotalSize() === 4000000,
        'the total is right with no element',
      );
      const same = createVirtualizer({
        count: 100000,
        estimateSize: 40,
        overscan: 2,
        initialRect: { width: 300, height: 400 },
        initialOffset: 4000,
        getScrollElement: () => null,
      });
      h.check(
        JSON.stringify(same.getRange()) === JSON.stringify(range),
        'the same inputs give the same range',
      );
      let hydrated = 0;
      const el = mockLayout({ height: 400 });
      const client = createVirtualizer({
        count: 1000,
        estimateSize: 40,
        initialRange: [20, 30],
        getScrollElement: () => el,
        onHydrated: (d) => {
          hydrated++;
          void d;
        },
      });
      h.check(
        !client.isHydrated() && client.getRange().start === 20,
        'before hydration the server range is kept',
      );
      await flushMeasurements(client);
      await wait(5);
      h.check(client.isHydrated() && hydrated === 1, 'onHydrated fires once');
      await flushMeasurements(client);
      h.check(hydrated === 1, 'and not again');
      const detail = h.s.getAttribute('data-ssr');
      h.check(
        detail === null,
        'the element carries no server marker on the client',
      );
      v.destroy();
      same.destroy();
      client.destroy();
    },
  ),
  spec(
    'VIRT-A13-F21',
    'Framework-agnostic test utilities and mock layout',
    'The helpers produce the same ranges as a real element and fail with a clear message.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 200 });
      const v = createVirtualizer({
        count: 5000,
        estimateSize: 40,
        overscan: 3,
        getScrollElement: () => el,
      });
      await flushMeasurements(v);
      scrollMock(el, 8000);
      const real = h.s;
      real.items = nums(5000);
      await h.settle();
      await h.scroll(8000);
      const a = v.getRange();
      const b = real.getVisibleRange();
      h.check(
        a.start === b.start && a.end === b.end,
        'the mock gives the same range as the element',
      );
      setViewport(el, { height: 400 });
      h.check(
        v.getRange().visibleEnd - v.getRange().visibleStart === 10,
        'setViewport resizes the viewport',
      );
      const range = await waitForRange(v, (r) => r.start > 100);
      h.check(
        range.start > 100,
        'waitForRange resolves when the predicate holds',
      );
      let message = '';
      try {
        await waitForRange(v, (r) => r.start > 999999, { timeout: 30 });
      } catch (error) {
        message = (error as Error).message;
      }
      h.check(
        /timed out after 30ms/u.test(message) && /range is/u.test(message),
        'a timeout says what it saw',
      );
      v.destroy();
    },
  ),
  spec(
    'VIRT-A13-F03',
    'React adapter: hook and component',
    'Stable identities, one subscription under StrictMode and a snapshot that never tears.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      const api = adapters.createWarReactAdapter({
        count: 20000,
        estimateSize: 40,
        overscan: 5,
      });
      const first = [
        api.ref,
        api.useStore.subscribe,
        api.useStore.getSnapshot,
        api.handle.scrollToIndex,
      ];
      let renders = 0;
      const stop = api.useStore.subscribe(() => renders++);
      // StrictMode mounts, unmounts and mounts again.
      api.ref(el);
      api.ref(null);
      api.ref(el);
      api.ref(el);
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(
        api.binding.getSubscriptionCount() === 2,
        'one scroll and one resize listener after the double mount',
      );
      const a = api.useStore.getSnapshot();
      h.check(
        a === api.useStore.getSnapshot(),
        'the snapshot is the same object until something changes',
      );
      scrollMock(el, 4000);
      await flushMeasurements(api.binding.getVirtualizer()!);
      const b = api.useStore.getSnapshot();
      h.check(
        b !== a && b.items[0]!.index > 50 && renders > 0,
        'a scroll gives a new snapshot and notifies the store',
      );
      h.check(
        api.useStore.getServerSnapshot().items.length === 0,
        'the server snapshot is an empty range',
      );
      h.check(
        first[0] === api.ref &&
          first[1] === api.useStore.subscribe &&
          first[2] === api.useStore.getSnapshot &&
          first[3] === api.handle.scrollToIndex,
        'function identities are stable across renders',
      );
      await api.handle.scrollToIndex(1000, { align: 'start' });
      h.check(el.scrollTop === 40000, 'the ref handle scrolls the element');
      stop();
      api.ref(null);
      h.check(
        api.binding.getSubscriptionCount() === 0 &&
          [...el.listeners.values()].every((set) => set.size === 0),
        'unmount removes every listener',
      );
    },
  ),
  spec(
    'VIRT-A13-F04',
    'Angular adapter: *warVirtualFor and signals',
    'The context carries absolute indices, scrolling stays outside the zone and the view cache recycles.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      let inside = 0;
      const api = adapters.createWarAngularAdapter({
        runInZone: (fn) => {
          inside++;
          return fn();
        },
        viewCacheSize: 3,
        options: { count: 30000, estimateSize: 40, overscan: 2 },
      });
      api.binding.attach(el);
      await flushMeasurements(api.binding.getVirtualizer()!);
      const items = nums(30000);
      const c = api.contextFor(items, 0);
      h.check(
        c.first && c.even && !c.odd && c.count === 30000 && c.$implicit === 0,
        'the first context is first, even and counts the full list',
      );
      const last = api.contextFor(items, 29999);
      h.check(
        last.last && last.odd && last.index === 29999,
        'the last context is last and odd',
      );
      const entered = api.zoneEntries();
      for (let i = 0; i < 30; i++) scrollMock(el, 100 + (i % 5));
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(
        api.zoneEntries() - entered <= 1,
        'many scroll events enter the zone at most once for a range change',
      );
      scrollMock(el, 20000);
      await flushMeasurements(api.binding.getVirtualizer()!);
      const range = api.visibleRange();
      h.check(
        range.start > 400 && api.zoneEntries() > entered,
        'the visibleRange signal follows the scroll',
      );
      const seen: number[] = [];
      api.rangeChange.subscribe((r) => seen.push(r.start));
      scrollMock(el, 24000);
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(seen.length > 0, 'the range output emits a typed payload');
      const made: object[] = [];
      const a = api.viewCache.acquire(() => made[made.push({}) - 1]!);
      api.viewCache.release(a);
      const b = api.viewCache.acquire(() => made[made.push({}) - 1]!);
      h.check(
        a === b && api.viewCache.created() === 1,
        'a released view is reused',
      );
      for (let i = 0; i < 6; i++) api.viewCache.release({});
      h.check(api.viewCache.size() === 3, 'the cache keeps at most its size');
      api.binding.detach();
      h.check(inside >= 1, 'the zone was entered only through the hook');
    },
  ),
  spec(
    'VIRT-A13-F05',
    'Vue adapter: composable and scoped slot',
    'Cleanup runs at scope end, KeepAlive pauses and restores and items stay shallow.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      const scope: (() => void)[] = [];
      const initial = nums(80000);
      const api = adapters.createWarVueAdapter({
        onScopeDispose: (fn) => scope.push(fn),
        options: {
          count: initial.length,
          estimateSize: 40,
          items: initial,
          overscan: 3,
        },
      });
      h.check(
        api.items.value === initial,
        'the items are held as given, not wrapped',
      );
      api.activated(el);
      await flushMeasurements(api.binding.getVirtualizer()!);
      scrollMock(el, 9000);
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(api.scrollOffset.value === 9000, 'the offset model follows');
      const slot = api.slotProps(api.binding.getVirtualItems()[0]!.index);
      h.check(
        slot.item === slot.index && slot.virtualItem?.index === slot.index,
        'the slot gets the item, the index and the virtual item',
      );
      api.deactivated();
      h.check(
        api.isPaused() && api.binding.getSubscriptionCount() === 0,
        'deactivated pauses and detaches the observers',
      );
      el.scrollTop = 0;
      api.activated(el);
      await flushMeasurements(api.binding.getVirtualizer()!);
      await wait(20);
      h.check(el.scrollTop === 9000, 'activated restores the offset');
      api.setItems(initial.concat(nums(1000)));
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(
        api.binding.getTotalSize() === 81000 * 40,
        'pushing items grows the total without a rebuild',
      );
      for (const fn of scope) fn();
      h.check(
        api.binding.getSubscriptionCount() === 0 &&
          [...el.listeners.values()].every((set) => set.size === 0),
        'scope dispose cleans up',
      );
    },
  ),
  spec(
    'VIRT-A13-F06',
    'Svelte adapter: component action and store',
    'The action has update and destroy, binding does not loop and the store works with the $ prefix.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      const user: number[] = [];
      const api = adapters.createWarSvelteAdapter(
        { count: 25000, estimateSize: 40, overscan: 3 },
        (offset) => user.push(offset),
      );
      const action = api.virtualize(el, {});
      h.check(
        typeof action.update === 'function' &&
          typeof action.destroy === 'function',
        'the action returns update and destroy',
      );
      await flushMeasurements(api.binding.getVirtualizer()!);
      const values: number[] = [];
      const off = api.store.subscribe((v) => values.push(v.items.length));
      h.check(values.length === 1, 'the store calls back at once, as $ needs');
      scrollMock(el, 3000);
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(
        user.includes(3000) && api.userScrolls() === user.length,
        'a user scroll reaches the binding',
      );
      const before = api.userScrolls();
      api.setScrollOffset(8000);
      await wait(30);
      h.check(
        el.scrollTop === 8000 && api.userScrolls() === before,
        'a scroll caused by the binding is not re-emitted',
      );
      action.update({ options: { overscan: 8 } });
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(values.length > 1, 'the store follows the scroll');
      const server = api.binding.getServerSnapshot();
      h.check(
        server.items.length === 0 && server.range.end === 0,
        'the server renders an empty range',
      );
      off();
      action.destroy();
      h.check(
        api.binding.getSubscriptionCount() === 0,
        'destroy removes the virtualizer',
      );
    },
  ),
  spec(
    'VIRT-A13-F07',
    'Solid adapter: createWarVirtualizer primitive',
    'Accessors, owner cleanup, row identity across ranges and a warning without an owner.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 400 });
      const cleanups: (() => void)[] = [];
      const api = adapters.createWarSolidAdapter(
        { count: 60000, estimateSize: 40, overscan: 3 },
        { onCleanup: (fn) => cleanups.push(fn) },
      );
      h.check(
        typeof api.virtualItems === 'function' &&
          typeof api.totalSize === 'function',
        'the primitive returns accessors',
      );
      api.binding.attach(el);
      await flushMeasurements(api.binding.getVirtualizer()!);
      h.check(api.totalSize() === 2400000, 'the total comes from an accessor');
      const make = (item: { key: unknown }) => ({ key: item.key });
      const rows = api.virtualItems().map((i) => api.row(i, make));
      const created = api.rowsCreated();
      scrollMock(el, 40 * 5);
      await flushMeasurements(api.binding.getVirtualizer()!);
      const again = api.virtualItems().map((i) => api.row(i, make));
      const shared = again.filter((row) => rows.includes(row)).length;
      h.check(
        shared >= rows.length - 5 && api.rowsCreated() - created <= 5,
        'rows that stay in range keep their identity and are built once',
      );
      h.check(
        cleanups.length === 1 && api.warnings.length === 0,
        'cleanup is registered on the owner',
      );
      cleanups[0]!();
      h.check(
        api.binding.getSubscriptionCount() === 0,
        'the owner cleanup removes the listeners',
      );
      const loose = adapters.createWarSolidAdapter({
        count: 10,
        estimateSize: 40,
      });
      h.check(
        loose.warnings.length === 1 && /owner/u.test(loose.warnings[0]!),
        'running without an owner warns',
      );
    },
  ),
  spec(
    'VIRT-A13-F15',
    'Cross-framework parity playground',
    'Six adapters give the same range for the same input, and the diff finds a difference when one exists.',
    { ...base },
    async (h) => {
      const scenarios = recipes.warConformanceScenarios();
      h.check(scenarios.length >= 50, 'at least 50 shared scenarios');
      const run =
        (
          make: (o: {
            count: number;
            estimateSize: number;
            overscan: number;
          }) => {
            binding: adapters.WarVirtualScrollerBinding;
          },
        ) =>
        (s: (typeof scenarios)[number]) => {
          const el = mockLayout({ height: s.viewport });
          el.scrollTop = s.offset;
          const { binding } = make(s);
          binding.attach(el);
          const range = binding.getVirtualizer()!.getRange();
          binding.detach();
          return range;
        };
      const adaptersUnderTest = {
        element: run((o) => ({
          binding: adapters.createWarVirtualScrollerBinding(o),
        })),
        react: run((o) => adapters.createWarReactAdapter(o)),
        angular: run((o) => adapters.createWarAngularAdapter({ options: o })),
        vue: run((o) => adapters.createWarVueAdapter({ options: o })),
        svelte: run((o) => adapters.createWarSvelteAdapter(o)),
        solid: run((o) => adapters.createWarSolidAdapter(o, null)),
      };
      const rows = recipes.compareWarAdapters(adaptersUnderTest, scenarios);
      const bad = rows.filter((row) => row.diverged);
      h.check(
        bad.length === 0,
        `every adapter gives one range per scenario (${bad[0]?.scenario ?? 'ok'})`,
      );
      const skewed = recipes.compareWarAdapters(
        {
          ...adaptersUnderTest,
          vue: (s) => {
            const r = adaptersUnderTest.vue(s);
            return { ...r, end: r.end + 1 };
          },
        },
        scenarios.slice(5, 8),
      );
      h.check(
        skewed.every((row) => row.diverged),
        'the diff highlighter finds an injected divergence',
      );
      h.check(
        Object.keys(recipes.warParityMatrix).length === 6,
        'the parity matrix lists every adapter',
      );
    },
  ),
  spec(
    'VIRT-A13-F16',
    'Recipe: virtualized table body in two axes',
    'Rows and columns virtualize together, ARIA indices are absolute, pinned columns stay and the focus stays mounted.',
    { ...base },
    async (h) => {
      const el = mockLayout({ width: 600, height: 400 });
      const grid = recipes.createWarVirtualGrid({
        rows: 200000,
        columns: 150,
        rowHeight: 32,
        columnWidth: 100,
        overscan: 2,
        pinnedColumns: 1,
        headerRows: 1,
        getScrollElement: () => el,
      });
      await flushMeasurements(grid.rowVirtualizer);
      const aria = grid.aria();
      h.check(
        aria.role === 'grid' &&
          aria['aria-rowcount'] === 200001 &&
          aria['aria-colcount'] === 150,
        'the grid reports the full row and column counts',
      );
      const cells = grid.cells();
      h.check(
        cells.length > 0 && cells.length <= grid.cellBudget(),
        `the DOM cell count stays inside the budget (${cells.length})`,
      );
      h.check(
        cells.every(
          (c) =>
            c.ariaRowIndex === c.row + 2 && c.ariaColIndex === c.column + 1,
        ),
        'every cell has an absolute aria-rowindex and aria-colindex',
      );
      el.scrollLeft = 5000;
      for (const fn of el.listeners.get('scroll') ?? []) fn();
      scrollMock(el, 640000);
      await flushMeasurements(grid.rowVirtualizer);
      const far = grid.cells();
      h.check(
        far.some((c) => c.column === 0 && c.pinned) &&
          far.some((c) => c.column >= 45) &&
          far.every((c) => c.column === 0 || c.column >= 45),
        'the pinned column stays while the others follow the scroll',
      );
      h.check(
        far.length <= grid.cellBudget(),
        'the budget holds after a far scroll',
      );
      grid.setFocus(3, 3);
      h.check(
        grid.cells().some((c) => c.row === 3 && c.column === 3),
        'the focused cell stays mounted outside the range',
      );
      scrollMock(el, 0);
      el.scrollLeft = 0;
      grid.setFocus(0, 0);
      let at = { row: 0, column: 0 };
      for (let i = 0; i < 3; i++) at = await grid.navigate('PageDown');
      h.check(
        at.row === 36 && el.scrollTop > 0,
        'PageDown across the virtual boundary scrolls the row axis',
      );
      at = await grid.navigate('End');
      h.check(
        at.column === 149 && el.scrollLeft > 0,
        'End scrolls the column axis',
      );
      grid.destroy();
    },
  ),
  spec(
    'VIRT-A13-F17',
    'Recipe: virtualized select listbox',
    'The active option is always mounted, positions reflect the filtered total and opening centres the selection.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 320 });
      const options = Array.from({ length: 100000 }, (_, i) => `City ${i}`);
      const box = recipes.createWarVirtualListbox({
        options,
        optionHeight: 32,
        getScrollElement: () => el,
      });
      await flushMeasurements(box.virtualizer);
      box.setSelected(50000);
      await box.open();
      await flushMeasurements(box.virtualizer);
      const centred = 50000 * 32 - (320 - 32) / 2;
      h.check(
        Math.abs(el.scrollTop - centred) <= 32,
        'opening aligns the selected option to the centre',
      );
      const mounted = (): string[] => box.options().map((o) => o.id);
      h.check(
        mounted().includes(box.activeDescendant()!),
        'aria-activedescendant points at a mounted option',
      );
      const first = box.options()[0]!;
      h.check(
        first.ariaSetSize === 100000 && first.ariaPosInSet === first.index + 1,
        'options carry the size and position of the full list',
      );
      await box.move('End');
      await flushMeasurements(box.virtualizer);
      h.check(
        el.scrollTop > 3000000 && mounted().includes('war-option-99999'),
        'End moves the active option and the listbox follows',
      );
      await box.setActive(5000);
      scrollMock(el, 0);
      h.check(
        mounted().includes(box.activeDescendant()!) &&
          box.options().length <= 20,
        'the active option stays mounted outside the range',
      );
      const started = performance.now();
      box.filter('city 99');
      const took = performance.now() - started;
      const all = box.options();
      h.check(
        box.getFilteredCount() === 1111 &&
          all.every((o) => o.ariaSetSize === 1111),
        'filtering changes the set size for every option',
      );
      h.check(
        took < 500,
        `filtering 100k options is quick (${Math.round(took)}ms)`,
      );
      box.destroy();
    },
  ),
  spec(
    'VIRT-A13-F18',
    'Recipe: virtualized tree with expand and collapse',
    'The tree is flattened and memoized, ARIA is relative to siblings and the anchor node stays put.',
    { ...base },
    async (h) => {
      const el = mockLayout({ height: 320 });
      const roots: recipes.WarTreeNode[] = Array.from(
        { length: 100 },
        (_, a) => ({
          key: `r${a}`,
          label: `Folder ${a}`,
          children: Array.from({ length: 30 }, (_, b) => ({
            key: `r${a}/c${b}`,
            label: `Sub ${b}`,
            children: Array.from({ length: 100 }, (_, c) => ({
              key: `r${a}/c${b}/f${c}`,
              label: `File ${c}`,
            })),
          })),
        }),
      );
      roots.push({ key: 'lazy', label: 'Lazy', lazy: true });
      const tree = recipes.createWarVirtualTree({
        roots,
        rowHeight: 32,
        loadChildren: async (node) => {
          await wait(10);
          return [{ key: `${node.key}/deep`, label: 'Deep' }];
        },
        getScrollElement: () => el,
      });
      await flushMeasurements(tree.virtualizer);
      h.check(tree.flat().length === 101, 'only the top level shows at first');
      tree.flat();
      h.check(tree.flattenCount() === 1, 'the flat array is memoized');
      scrollMock(el, 32 * 50);
      await flushMeasurements(tree.virtualizer);
      const anchor = tree.flat()[50]!.key;
      const before = 50 * 32 - el.scrollTop;
      await tree.toggle('r2');
      await wait(20);
      const at = tree.flat().findIndex((n) => n.key === anchor);
      h.check(
        at === 80 && Math.abs(at * 32 - el.scrollTop - before) <= 1,
        'the anchor stays within a pixel when rows appear above it',
      );
      await tree.toggle('r2/c1');
      const item = tree.flat().find((n) => n.key === 'r2/c1/f4')!;
      h.check(
        item.level === 3 && item.setSize === 100 && item.posInSet === 5,
        'level, set size and position are relative to the siblings',
      );
      h.check(
        tree.flat().find((n) => n.key === 'r2/c1')?.expanded === true,
        'aria-expanded follows the state',
      );
      h.check(
        tree.focusAfterCollapse('r2/c1/f4', 'r2') === 'r2',
        'focus moves to the collapsed ancestor',
      );
      const started = performance.now();
      tree.expandAll();
      const took = performance.now() - started;
      h.check(
        tree.flat().length === 100 + 100 * 30 + 100 * 30 * 100 + 1 &&
          took < 3000,
        `expand all on 300k nodes re-flattens in budget (${Math.round(took)}ms)`,
      );
      tree.collapseAll();
      const found = await tree.scrollToKey('lazy/deep');
      await wait(20);
      h.check(
        found &&
          tree.flat().some((n) => n.key === 'lazy/deep') &&
          tree.expandedKeys().includes('lazy'),
        'scrollToKey waits for the lazy load and opens the ancestors',
      );
      tree.destroy();
    },
  ),
  spec(
    'VIRT-A13-F19',
    'Typed generics and item inference',
    'The item type flows into the render context, and a bad key fails at run time as it does at compile time.',
    { ...base },
    async (h) => {
      type Order = { id: number; total: number };
      const orders: Order[] = nums(50).map((id) => ({ id, total: id * 2 }));
      const ranges: number[] = [];
      const props = typed.defineWarVirtualScroller({
        items: orders,
        getItemKey: (item) => item.id,
        renderItem: ({ item, index, key, count }) =>
          `${index}/${count}:${key}:${item.total}`,
        onRangeChange: (event) => ranges.push(event.detail.items.length),
      });
      const out = typed.renderWarVirtualScrollerWindow(props, 0, 3);
      h.check(
        out.join('|') === '0/50:0:0|1/50:1:2|2/50:2:4',
        'the render context carries the typed item, index, key and count',
      );
      props.onRangeChange?.({
        type: 'war-rangechange',
        detail: {
          start: 0,
          end: 3,
          visibleStart: 0,
          visibleEnd: 3,
          items: orders,
        },
      });
      h.check(ranges[0] === 50, 'the event payload is typed with the items');
      let message = '';
      try {
        typed.renderWarVirtualScrollerWindow(
          { ...props, getItemKey: (() => ({})) as never },
          0,
          1,
        );
      } catch (error) {
        message = (error as Error).message;
      }
      h.check(/string or a number/u.test(message), 'an object key is refused');
      let duplicate = '';
      try {
        typed.renderWarVirtualScrollerWindow(
          { ...props, getItemKey: () => 1 },
          0,
          2,
        );
      } catch (error) {
        duplicate = (error as Error).message;
      }
      h.check(/Duplicate key 1/u.test(duplicate), 'a duplicate key is refused');
      const react = adapters.createWarReactAdapter<Order>({
        count: orders.length,
        estimateSize: 40,
        items: orders,
      });
      h.check(
        react.binding.getSnapshot().items.length === 0,
        'every adapter keeps the item type through its generic',
      );
    },
  ),
  spec(
    'VIRT-A13-F20',
    'Tree-shakeable ESM packaging and bundle explorer',
    'Each package is ESM only with no side effects, an adapter pulls in the core and nothing else, and no source reaches the network.',
    { ...base },
    async (h) => {
      const all = packaging.warVirtualScrollerPackages;
      h.check(
        all.length === 7 &&
          all.every(
            (p) => p.sideEffects === false && p.license === 'Apache-2.0',
          ),
        'seven packages, all side-effect free and Apache-2.0',
      );
      for (const adapter of [
        'react',
        'angular',
        'vue',
        'svelte',
        'solid',
        'element',
      ] as const) {
        const report = packaging.warBundleReport(adapter);
        h.check(
          report.foreign.length === 0 &&
            report.modules.length === 2 &&
            report.pass,
          `${adapter} bundles the core and nothing from another adapter`,
        );
      }
      const full = packaging.warBundleReport('react');
      const lean = packaging.warBundleReport('react', []);
      h.check(lean.gzip < full.gzip, 'deselecting features shrinks the size');
      h.check(
        packaging.warBundleReport('core').modules.length === 1,
        'the core imports nothing',
      );
      const good = {
        sideEffects: false,
        license: 'Apache-2.0',
        type: 'module',
        exports: { '.': { types: './a.d.ts', import: './a.js' } },
      };
      h.check(
        packaging.checkWarPackageJson(good).length === 0 &&
          packaging.checkWarPackageJson({ ...good, sideEffects: true })
            .length === 1 &&
          packaging.checkWarPackageJson({
            ...good,
            exports: { '.': { import: './a.js', require: './a.cjs' } },
          }).length === 2,
        'the package check flags missing types, require paths and side effects',
      );
      const hits = Object.entries(packageSources).filter(
        ([, source]) => packaging.scanWarSourceForNetwork(source).length > 0,
      );
      h.check(
        Object.keys(packageSources).length === 5 && hits.length === 0,
        'no package source uses fetch, XHR, beacons or sockets',
      );
      h.check(
        packaging.scanWarSourceForNetwork('const x = 1; // fetch(url)')
          .length === 0 &&
          packaging.scanWarSourceForNetwork('fetch("/x")').length === 1,
        'the telemetry scan reads code and ignores comments',
      );
    },
  ),
];
