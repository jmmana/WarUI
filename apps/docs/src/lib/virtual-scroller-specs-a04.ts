import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const screen = (
  h: { s: { offsetOf(i: number): number; scrollPosition: number } },
  i: number,
) => h.s.offsetOf(i) - h.s.scrollPosition;
const rows = (n: number, prefix = 'k') =>
  Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, from: i % 3 }));
const key = (item: unknown) => (item as { id: string }).id;

/** A04 Programmatic Scrolling and Navigation API. */
export const virtualScrollerSpecsA04: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A04-F01',
    'Scroll to an item by index',
    'scrollToIndex brings any item into view, clamps the index and never mounts the items in between.',
    { itemCount: 100000, itemSize: 32, height: 320, overscan: 3 },
    async (h) => {
      const result = await h.s.scrollToIndex(5000, 'start');
      h.check(result.status === 'completed', 'the request completes');
      h.check(
        Math.abs(screen(h, 5000)) <= 1,
        'the item top equals the viewport top within 1px',
      );
      await h.settle();
      const mounted = h.indices();
      h.check(mounted.includes(5000), 'the target item is rendered');
      h.check(
        mounted.every((i) => i >= 4990 && i <= 5020),
        'only the target window and its overscan are rendered',
      );
      await h.s.scrollToIndex(-5, 'start');
      h.check(h.s.scrollPosition === 0, 'a negative index is the first item');
      await h.s.scrollToIndex(100010, 'start');
      h.check(
        h.s.scrollPosition === h.s.getTotalSize() - 320,
        'an index past the end is the last item, at the maximum offset',
      );
      await h.s.scrollToIndex(7.9, 'start');
      h.check(h.s.scrollPosition === 7 * 32, 'a fraction is floored');
      await h.s.scrollToIndex(Number.NaN, 'start');
      h.check(h.s.scrollPosition === 0, 'NaN is treated as the first item');
      const empty = await h.fresh({ itemCount: 0 });
      const none = await empty.scrollToIndex(3);
      h.check(none.status === 'noop', 'an empty list is a no-op');
    },
  ),
  spec(
    'VIRT-A04-F02',
    'Alignment modes: start, center, end, auto',
    'The align option places the item; auto moves the minimum and leaves a visible item alone.',
    {
      itemCount: 10000,
      itemSizes: [],
      itemSize: 40,
      height: 300,
    },
    async (h) => {
      h.s.itemSizes = (i) => 30 + (i % 5) * 10;
      await h.settle();
      await h.s.scrollToIndex(500, 'center');
      const middle = screen(h, 500) + h.s.sizeOf(500) / 2;
      h.check(
        Math.abs(middle - 150) <= 1,
        'center puts the midpoint in the middle',
      );
      await h.s.scrollToIndex(500, 'start');
      h.check(Math.abs(screen(h, 500)) <= 1, 'start aligns the top edge');
      await h.s.scrollToIndex(500, 'end');
      h.check(
        Math.abs(screen(h, 500) + h.s.sizeOf(500) - 300) <= 1,
        'end aligns the bottom edge',
      );
      const before = h.s.scrollPosition;
      const scrolls = h.events('scroll').length;
      const result = await h.s.scrollToIndex(500, 'auto');
      h.check(
        result.status === 'noop' && h.s.scrollPosition === before,
        'auto on a visible item does not move',
      );
      h.check(
        h.events('scroll').length === scrolls,
        'and emits no scroll event',
      );
      await h.s.scrollToIndex(480, 'auto');
      h.check(
        Math.abs(screen(h, 480)) <= 1,
        'auto above the viewport behaves like start',
      );
      h.s.itemSizes = (i) => (i === 700 ? 500 : 40);
      await h.settle();
      await h.s.scrollToIndex(700, 'center');
      h.check(
        Math.abs(screen(h, 700)) <= 1,
        'an item taller than the viewport falls back to start',
      );
      h.s.itemSizes = (i) => 30 + (i % 5) * 10;
      h.s.defaultAlign = 'end';
      await h.settle();
      await h.s.scrollToIndex(900);
      h.check(
        Math.abs(screen(h, 900) + h.s.sizeOf(900) - 300) <= 1,
        'defaultAlign is used when align is omitted',
      );
      const other = await h.fresh();
      h.check(other.defaultAlign === 'auto', 'the built-in default is auto');
    },
  ),
  spec(
    'VIRT-A04-F03',
    'Scroll to an absolute offset and scroll by a delta',
    'scrollToOffset clamps, scrollDelta moves by pixels, items or pages and a mirror does not loop.',
    { itemCount: 5000, itemSize: 40, height: 300 },
    async (h) => {
      await h.s.scrollToOffset(1234);
      h.check(h.s.getScrollOffset() === 1234, 'the exact offset is reached');
      await h.s.scrollToOffset(10 ** 9);
      h.check(
        h.s.getScrollOffset() === h.s.getTotalSize() - 300,
        'a large offset is clamped to the maximum',
      );
      await h.s.scrollToOffset(130);
      await h.s.scrollDelta(1, { unit: 'item' });
      h.check(
        h.s.getScrollOffset() === 160,
        'one item moves to the next item boundary',
      );
      await h.s.scrollToOffset(0);
      await h.s.scrollDelta(1, { unit: 'page' });
      h.check(
        h.s.getScrollOffset() === 300 - 40,
        'a page is the viewport minus one item',
      );
      await h.s.scrollDelta(-10, { unit: 'page' });
      h.check(h.s.getScrollOffset() === 0, 'a negative delta clamps at zero');
      await h.s.scrollDelta(75);
      h.check(h.s.getScrollOffset() === 75, 'pixels are the default unit');
      const right = await h.fresh({
        itemCount: 5000,
        itemSize: 40,
        height: 300,
      });
      let mirrored = 0;
      h.s.addEventListener('war-scroll', (event) => {
        mirrored++;
        void right.scrollToOffset((event as CustomEvent).detail.offset);
      });
      await h.scroll(800);
      h.check(right.getScrollOffset() === 800, 'the other list follows');
      const again = await right.scrollToOffset(800);
      h.check(
        again.status === 'noop',
        'mirroring the same offset does nothing',
      );
      h.check(mirrored === 1, 'one user scroll gives one mirrored update');
    },
  ),
  spec(
    'VIRT-A04-F04',
    'Smooth versus instant scroll behaviour',
    'Smooth ends where instant does, jumps long distances first and does not use CSS scroll-behavior.',
    {
      itemCount: 200000,
      itemSize: 32,
      height: 320,
      overscan: 3,
      smoothScrollMaxDistance: 640,
    },
    async (h) => {
      h.check(
        (await h.fresh()).defaultBehavior === 'instant',
        'the built-in default is instant',
      );
      h.s.scrollToIndex(1000, 'start');
      const instant = h.s.scrollPosition;
      h.check(instant === 32000, 'instant arrives in the same frame');
      h.s.scrollToOffset(0);
      const seen = h.events('rangechange').length;
      const result = await h.s.scrollToIndex(1000, {
        align: 'start',
        behavior: 'smooth',
        duration: 80,
      });
      h.check(result.effectiveBehavior === 'smooth', 'the behaviour is smooth');
      h.check(
        h.s.scrollPosition === instant,
        'smooth ends at the instant offset',
      );
      const widest = Math.max(
        ...h
          .events('rangechange')
          .slice(seen)
          .map((e) => e.detail.end - e.detail.start),
      );
      h.check(
        widest <= 640 / 32 + 320 / 32 + 2 * 3 + 2,
        `a long smooth jump mounts few rows (widest ${widest})`,
      );
      h.s.defaultBehavior = 'smooth';
      const far = h.s.scrollToIndex(5000, { align: 'start', duration: 60 });
      h.check(
        h.s.isProgrammaticScrolling(),
        'defaultBehavior applies when omitted',
      );
      await far;
      h.check(
        getComputedStyle(h.viewport()).scrollBehavior !== 'smooth',
        'the animation does not use the CSS scroll-behavior',
      );
    },
  ),
  spec(
    'VIRT-A04-F05',
    'Scroll margin and padding offsets for sticky chrome',
    'Padding keeps the target clear of sticky headers and footers; margin shifts for content above the list.',
    {
      itemCount: 2000,
      itemSize: 40,
      height: 400,
      scrollPaddingStart: 48,
      scrollPaddingEnd: 64,
    },
    async (h) => {
      await h.s.scrollToIndex(100, 'start');
      h.check(
        Math.abs(screen(h, 100) - 48) <= 1,
        'start leaves room for the header',
      );
      await h.s.scrollToIndex(100, 'end');
      h.check(
        Math.abs(screen(h, 100) + 40 - (400 - 64)) <= 1,
        'end leaves room for the footer',
      );
      await h.s.scrollToIndex(100, 'start');
      h.s.scrollPaddingStart = 100;
      await h.settle();
      const result = await h.s.scrollToIndex(100, 'auto');
      h.check(
        result.status === 'completed' && Math.abs(screen(h, 100) - 100) <= 1,
        'auto tests against the padded region, not the raw viewport',
      );
      const keep = h.s.scrollPosition;
      h.s.scrollPaddingStart = 10;
      h.s.scrollPaddingEnd = 10;
      await h.settle();
      h.check(h.s.scrollPosition === keep, 'changing padding does not scroll');
      h.s.scrollPaddingStart = 0;
      h.s.scrollPaddingEnd = 0;
      h.s.scrollMarginStart = 120;
      await h.settle();
      await h.s.scrollToIndex(50, 'start');
      h.check(
        h.s.scrollPosition === 50 * 40 + 120,
        'the margin accounts for content above the list',
      );
      await h.s.scrollToIndex(50, { align: 'start', offset: -10 });
      h.check(
        h.s.scrollPosition === 50 * 40 + 110,
        'the offset option nudges the result',
      );
    },
  ),
  spec(
    'VIRT-A04-F06',
    'Scroll a keyed item into view',
    'scrollToKey finds an item by its key, follows it through a sort and reports a missing key.',
    { itemSize: 36, height: 360 },
    async (h) => {
      const list = rows(20000, 'INV-');
      h.s.getItemKey = key;
      h.s.items = list;
      await h.settle();
      await h.s.scrollToKey('INV-5000', 'start');
      const direct = h.s.scrollPosition;
      await h.s.scrollToIndex(h.s.getIndexForKey('INV-5000'), 'start');
      h.check(
        h.s.scrollPosition === direct,
        'same position as scrolling to its index',
      );
      h.s.items = [...list].reverse();
      await h.settle();
      h.check(
        h.s.getIndexForKey('INV-5000') === 14999,
        'the key resolves to its new index',
      );
      await h.s.scrollToKey('INV-5000', 'start');
      h.check(
        Math.abs(screen(h, 14999)) <= 1,
        'the item is found at its new place after a sort',
      );
      const here = h.s.scrollPosition;
      const result = await h.s.scrollToKey('INV-nope');
      h.check(result.status === 'not-found', 'a missing key says not-found');
      h.check(h.events('keynotfound').length === 1, 'the event fires');
      h.check(h.s.scrollPosition === here, 'and nothing scrolls');
      const started = performance.now();
      for (let i = 0; i < 3000; i++) h.s.getIndexForKey(`INV-${i}`);
      h.check(
        performance.now() - started < 400,
        'a lookup does not rebuild the index',
      );
    },
  ),
  spec(
    'VIRT-A04-F07',
    'Initial scroll position on mount',
    'The initial index or offset is applied before the first paint, once, and the index wins.',
    { itemCount: 1000, itemSize: 40, height: 300 },
    async (h) => {
      const make = (props: Record<string, unknown>) => {
        const el = h.s.ownerDocument.createElement('war-virtual-scroller');
        Object.assign(el, props);
        return el as unknown as typeof h.s;
      };
      const ready: number[] = [];
      const warnings: string[] = [];
      const a = make({
        itemCount: 1000,
        itemSize: 40,
        height: 300,
        initialScrollIndex: 200,
        initialScrollOffset: 50,
      });
      a.addEventListener('war-ready', (e) =>
        ready.push((e as CustomEvent).detail.offset),
      );
      a.addEventListener('war-warning', (e) =>
        warnings.push((e as CustomEvent).detail.code),
      );
      h.s.parentElement?.append(a);
      await a.updateComplete;
      h.check(
        a.scrollPosition === 8000,
        'the index wins and is in place after mount',
      );
      h.check(
        ready.length === 1 && ready[0] === 8000,
        'ready fires once, already at the target',
      );
      h.check(warnings.includes('initial-both'), 'both options warn');
      a.initialScrollIndex = 10;
      await h.settle();
      h.check(
        a.scrollPosition === 8000,
        'changing the initial option later has no effect',
      );
      const b = make({
        itemCount: 1000,
        itemSize: 40,
        height: 300,
        initialScrollOffset: 777,
      });
      h.s.parentElement?.append(b);
      await b.updateComplete;
      h.check(b.scrollPosition === 777, 'an initial offset works too');
      const c = make({
        itemCount: 1000,
        itemSize: 40,
        height: 300,
        initialScrollIndex: 500,
        initialAlign: 'center',
      });
      h.s.parentElement?.append(c);
      await c.updateComplete;
      h.check(
        c.scrollPosition === 500 * 40 - 130,
        'initialAlign centres the item',
      );
    },
  ),
  spec(
    'VIRT-A04-F08',
    'Jump-to-top and jump-to-bottom affordances',
    'The controls show past a threshold with hysteresis, work without the UI and can be restyled.',
    {
      itemCount: 50000,
      itemSize: 30,
      height: 300,
      jumpTop: true,
      jumpBottom: true,
      jumpThreshold: 2,
    },
    async (h) => {
      await h.settle();
      const top = () => h.s.shadowRoot?.querySelector('[data-direction="top"]');
      const bottom = () =>
        h.s.shadowRoot?.querySelector('[data-direction="bottom"]');
      h.check(
        !top() && !!bottom(),
        'at the start only the bottom control shows',
      );
      await h.scroll(500);
      h.check(!top(), 'below the threshold the top control stays hidden');
      await h.scroll(700);
      h.check(!!top(), 'past the threshold it shows');
      await h.scroll(595);
      h.check(!!top(), 'inside the hysteresis band it does not flicker');
      await h.scroll(580);
      h.check(!top(), 'and it hides once clearly below');
      h.check(
        h
          .events('jumpcontrolchange')
          .filter((e) => e.detail.direction === 'top').length === 2,
        'one event per transition',
      );
      await h.scroll(900);
      (top() as HTMLElement).click();
      await h.settle();
      h.check(h.s.scrollPosition === 0, 'the top control jumps to the start');
      await h.s.scrollToEnd();
      h.check(h.s.atBottom, 'scrollToEnd works without the UI');
      await h.s.scrollToStart();
      h.check(h.s.scrollPosition === 0, 'so does scrollToStart');
      const acts: Record<string, () => void> = {};
      h.s.renderJumpControl = (control) => {
        acts[control.direction] = control.activate;
        return `pill ${control.direction} ${control.visible}`;
      };
      await h.scroll(5000);
      const text =
        h.s.shadowRoot?.querySelector('.jump[data-direction="top"]')
          ?.textContent ?? '';
      h.check(
        text.includes('pill top true'),
        'the slot receives direction and visibility',
      );
      acts.top?.();
      await h.settle();
      h.check(h.s.scrollPosition === 0, 'and the activate callback jumps');
    },
  ),
  spec(
    'VIRT-A04-F09',
    'Scroll request lifecycle: promise and events',
    'Every request settles once with a status that matches its end event.',
    { itemCount: 5000, itemSize: 40, height: 300 },
    async (h) => {
      const run = h.s.scrollToIndex(100, {
        align: 'start',
        behavior: 'smooth',
        duration: 60,
      });
      h.check(h.s.isProgrammaticScrolling(), 'active after the start event');
      h.check(
        h.events('scrollrequeststart').length === 1,
        'a start event fires',
      );
      const result = await run;
      h.check(result.status === 'completed', 'the promise reports completion');
      h.check(!h.s.isProgrammaticScrolling(), 'inactive after the end event');
      h.check(
        h.events('scrollrequestend').at(-1)?.detail.status === result.status,
        'the end event has the same status',
      );
      const noop = await h.s.scrollToOffset(h.s.scrollPosition + 0.4);
      h.check(noop.status === 'noop', 'a move below 1px is a noop');
      const slow = h.s.scrollToIndex(3000, {
        behavior: 'smooth',
        duration: 500,
      });
      await wait(30);
      h.s.cancelScroll();
      h.check(
        (await slow).status === 'cancelled',
        'cancel settles with cancelled',
      );
      const other = await h.fresh({
        itemCount: 5000,
        itemSize: 40,
        height: 300,
      });
      const pending = other.scrollToIndex(3000, {
        behavior: 'smooth',
        duration: 500,
      });
      other.remove();
      h.check(
        (await pending).status === 'cancelled',
        'unmounting settles a pending request',
      );
    },
  ),
  spec(
    'VIRT-A04-F10',
    'Cancellable animated scrolling',
    'cancelScroll, an AbortSignal and user input stop a smooth scroll where it is.',
    { itemCount: 100000, itemSize: 32, height: 320 },
    async (h) => {
      const slow = { behavior: 'smooth', duration: 600 } as const;
      const run = h.s.scrollToIndex(90000, slow);
      await wait(100);
      h.s.cancelScroll();
      const stop = h.s.scrollPosition;
      h.check((await run).status === 'cancelled', 'cancel resolves cancelled');
      await wait(80);
      h.check(
        h.s.scrollPosition === stop,
        'the scroll does not move after cancel',
      );
      const control = new AbortController();
      const abortable = h.s.scrollToIndex(80000, {
        ...slow,
        signal: control.signal,
      });
      await wait(60);
      control.abort();
      h.check((await abortable).status === 'cancelled', 'abort cancels');
      const before = h.s.scrollPosition;
      const done = new AbortController();
      done.abort();
      const instant = await h.s.scrollToIndex(50000, { signal: done.signal });
      h.check(
        instant.status === 'cancelled' && h.s.scrollPosition === before,
        'an already aborted signal does nothing',
      );
      h.check(
        h.s.interruptOnUserInput === true,
        'user input interrupts by default',
      );
      const touched = h.s.scrollToIndex(70000, slow);
      h.viewport().dispatchEvent(
        new WheelEvent('wheel', { deltaY: 10, bubbles: true }),
      );
      h.check((await touched).status === 'cancelled', 'the wheel interrupts');
      h.s.interruptOnUserInput = false;
      const stubborn = h.s.scrollToIndex(60000, {
        behavior: 'smooth',
        duration: 120,
      });
      h.viewport().dispatchEvent(
        new WheelEvent('wheel', { deltaY: 10, bubbles: true }),
      );
      h.check(
        (await stubborn).status === 'completed',
        'unless it is turned off',
      );
      h.s.cancelScroll();
      h.check(
        !h.s.isProgrammaticScrolling(),
        'cancel with nothing running is safe',
      );
    },
  ),
  spec(
    'VIRT-A04-F11',
    'Reduced motion, duration and easing control',
    'Reduced motion turns smooth into instant, durations are clamped and easing is configurable.',
    { itemCount: 20000, itemSize: 30, height: 300 },
    async (h) => {
      h.check(
        h.s.respectReducedMotion === true,
        'reduced motion is respected by default',
      );
      h.s.reducedMotion = true;
      const instant = h.s.scrollToIndex(500, {
        align: 'start',
        behavior: 'smooth',
      });
      h.check(h.s.scrollPosition === 15000, 'reduced motion arrives at once');
      h.check(
        (await instant).effectiveBehavior === 'instant',
        'and reports instant',
      );
      h.s.reducedMotion = false;
      // A clock that moves 10ms each time it is read: the animations run the
      // same number of frames however late the machine draws them.
      let time = 0;
      h.s.clock = () => (time += 10);
      const smooth = await h.s.scrollToIndex(600, {
        align: 'start',
        behavior: 'smooth',
        duration: 40,
      });
      h.check(
        smooth.effectiveBehavior === 'smooth',
        'a runtime change applies to the next request',
      );
      h.s.reducedMotion = true;
      h.s.respectReducedMotion = false;
      const forced = await h.s.scrollToIndex(700, {
        align: 'start',
        behavior: 'smooth',
        duration: 30,
      });
      h.check(
        forced.effectiveBehavior === 'smooth',
        'the preference can be ignored',
      );
      h.s.respectReducedMotion = true;
      h.s.reducedMotion = false;
      let calls = 0;
      await h.s.scrollToIndex(800, {
        align: 'start',
        behavior: 'smooth',
        duration: 50,
        easing: (t) => {
          calls++;
          return t;
        },
      });
      h.check(calls > 1, 'a custom easing function is used');
      await h.s.scrollToIndex(900, {
        align: 'start',
        behavior: 'smooth',
        duration: 50,
        easing: [0.4, 0, 0.2, 1],
      });
      h.check(
        Math.abs(screen(h, 900)) <= 1,
        'a cubic bezier easing ends on target',
      );
      const short = time;
      await h.s.scrollToOffset(h.s.scrollPosition + 20, { behavior: 'smooth' });
      h.check(time - short >= 140, 'a short move still takes at least 150ms');
      const long = time;
      await h.s.scrollToIndex(15000, { align: 'start', behavior: 'smooth' });
      h.check(time - long < 900, 'a long move stays below the maximum');
    },
  ),
  spec(
    'VIRT-A04-F12',
    'Keyboard navigation with focus-on-arrive',
    'Home, End and paging move the active item, scroll it in and focus it without a second scroll.',
    {
      itemCount: 10000,
      itemSize: 32,
      height: 320,
      activeIndex: 0,
      focusOnArrive: true,
      pageStep: 7,
    },
    async (h) => {
      const focused = () =>
        (h.s.shadowRoot?.activeElement as HTMLElement | null)?.dataset.index;
      await h.key('End');
      await h.settle();
      await h.settle();
      h.check(h.s.activeIndex === 9999, 'End goes to the last item');
      h.check(focused() === '9999', 'and that item has focus');
      h.check(
        h
          .viewport()
          .getAttribute('aria-activedescendant')
          ?.endsWith('-9999') === true,
        'aria-activedescendant agrees',
      );
      await h.scroll(0);
      h.check(
        h.indices().includes(9999),
        'a focused item stays mounted when scrolled away',
      );
      await h.key('Home');
      await h.settle();
      h.check(
        h.s.activeIndex === 0 && focused() === '0',
        'Home returns to the first item',
      );
      await h.key('PageDown');
      h.check(h.s.activeIndex === 7, 'the page step is configurable');
      h.s.keyboardNavigation = false;
      await h.key('End');
      h.check(h.s.activeIndex === 7, 'the handler can be switched off');
    },
  ),
  spec(
    'VIRT-A04-F13',
    'Accurate targeting with dynamic and unmeasured item sizes',
    'Correction passes re-aim after sizes change, and each correction is reported.',
    { itemCount: 10000, itemSize: 100, height: 400, measureItems: true },
    async (h) => {
      const real = (i: number) => 60 + (i % 7) * 30;
      h.s.addEventListener('war-rangechange', () => {
        const range = h.s.getVisibleRange();
        for (let i = range.start; i < range.end; i++)
          if (!h.s.isMeasured(i)) h.s.measure(i, real(i));
      });
      const result = await h.s.scrollToIndex(7000, 'start');
      h.check(
        Math.abs(screen(h, 7000)) <= 1,
        `the final error is within 1px (${screen(h, 7000)})`,
      );
      const events = h.events('scrollcorrection');
      h.check(
        events.length === result.corrections &&
          events.every(
            (e) =>
              typeof e.detail.pass === 'number' &&
              typeof e.detail.delta === 'number',
          ),
        'each correction reports its pass and delta',
      );
      h.s.maxCorrectionPasses = 0;
      h.check(h.s.maxCorrectionPasses === 0, 'passes can be turned off');
      h.s.maxCorrectionPasses = 3;
      const late = h.s.scrollToIndex(3000, 'start');
      h.s.measure(2999, 500);
      await late;
      h.check(
        Math.abs(screen(h, 3000)) <= 1,
        'a size change above the target does not move it',
      );
    },
  ),
  spec(
    'VIRT-A04-F14',
    'Request coalescing and scrolling during data changes',
    'Last-wins supersedes older requests, queue keeps order and keyed requests follow the data.',
    { itemSize: 40, height: 400 },
    async (h) => {
      const list = rows(3000);
      h.s.getItemKey = key;
      h.s.items = list;
      await h.settle();
      const slow = {
        behavior: 'smooth',
        duration: 120,
        align: 'start',
      } as const;
      const [a, b, c] = [
        h.s.scrollToIndex(100, slow),
        h.s.scrollToIndex(200, slow),
        h.s.scrollToIndex(300, slow),
      ];
      const statuses = (await Promise.all([a, b, c])).map((r) => r.status);
      h.check(
        statuses.join() === 'superseded,superseded,completed',
        `last-wins: ${statuses.join()}`,
      );
      h.s.requestPolicy = 'queue';
      const starts = h.events('scrollrequeststart').length;
      const queued = await Promise.all([
        h.s.scrollToIndex(10, { ...slow, duration: 40 }),
        h.s.scrollToIndex(20, { ...slow, duration: 40 }),
        h.s.scrollToIndex(30, { ...slow, duration: 40 }),
      ]);
      h.check(
        queued.map((r) => r.index).join() === '10,20,30' &&
          queued.every((r) => r.status === 'completed'),
        'queue keeps the call order',
      );
      h.check(
        h.events('scrollrequeststart').length - starts === 3,
        'each ran in turn',
      );
      h.s.requestPolicy = 'last-wins';
      const keyed = h.s.scrollToKey('k1500', { ...slow, duration: 150 });
      await wait(40);
      h.s.items = [...rows(50, 'new'), ...list];
      const arrived = await keyed;
      h.check(
        arrived.status === 'completed',
        'the keyed request survives an insert above',
      );
      h.check(
        Math.abs(screen(h, h.s.getIndexForKey('k1500'))) <= 1,
        'and ends on the item at its new index',
      );
      const gone = h.s.scrollToKey('k2500', { ...slow, duration: 150 });
      await wait(40);
      h.s.items = h.s.items!.filter((item) => key(item) !== 'k2500');
      h.check(
        (await gone).status === 'not-found',
        'a removed target resolves not-found',
      );
    },
  ),
  spec(
    'VIRT-A04-F15',
    'Stick-to-bottom / follow-output mode',
    'While at the bottom new items and resizes keep the end in view; otherwise the position holds.',
    { itemSize: 30, height: 300, followOutput: 'instant' },
    async (h) => {
      h.s.items = rows(100);
      await h.settle();
      await h.s.scrollToEnd();
      const gap = () => h.s.getTotalSize() - 300 - h.s.scrollPosition;
      h.s.appendItems(rows(5, 'a'));
      await h.settle();
      h.check(gap() <= 1, 'an append keeps the end in view');
      h.s.measure(h.s.totalItems - 1, 120);
      await h.settle();
      h.check(gap() <= 1, 'a resize of the last item keeps the end in view');
      const flips = h.events('bottomchange').length;
      await h.scroll(0);
      h.s.appendItems(rows(5, 'b'));
      await h.settle();
      h.check(
        h.s.scrollPosition === 0,
        'appends do not move a list that is not at the bottom',
      );
      h.check(
        h.events('bottomchange').length === flips + 1,
        'bottomchange fires only on a transition',
      );
      await h.s.scrollToEnd();
      const before = h.s.getFollowStats().adjustments;
      for (let i = 0; i < 100; i++) h.s.appendItems(rows(1, `c${i}-`));
      await h.settle();
      h.check(gap() <= 1, 'a burst of appends stays pinned');
      h.check(
        h.s.getFollowStats().adjustments - before <= 1,
        'a burst makes one adjustment, not one per item',
      );
      h.s.followOutput = 'smooth';
      await h.s.scrollToEnd();
      h.s.appendItems(rows(3, 'd'));
      await wait(700);
      h.check(gap() <= 1, 'smooth following also ends at the bottom');
    },
  ),
  spec(
    'VIRT-A04-F16',
    'Detached follow mode with an unread indicator',
    'Scrolling away detaches; wanted items are counted until the view resumes or jumps to the first.',
    { itemSize: 30, height: 300, followOutput: 'instant' },
    async (h) => {
      h.s.getItemKey = key;
      h.s.items = rows(60);
      h.s.unreadFilter = (item) => (item as { from: number }).from !== 0;
      await h.settle();
      await h.s.scrollToEnd();
      await h.scroll(h.s.scrollPosition);
      h.check(h.s.following, 'at the end the list follows');
      await h.scroll(0);
      h.check(!h.s.following, 'scrolling up detaches');
      const fresh = [
        { id: 'u1', from: 1 },
        { id: 'u2', from: 0 },
        { id: 'u3', from: 2 },
      ];
      h.s.appendItems(fresh);
      await h.settle();
      h.check(h.s.unreadCount === 2, 'only items passing the filter count');
      h.check(
        h.events('unreadchange').length >= 1,
        'the count change is reported',
      );
      await h.scroll(0);
      await h.s.jumpToFirstUnread({ align: 'start' });
      await h.settle();
      h.check(
        h.indices().includes(h.s.getIndexForKey('u1')),
        'jumpToFirstUnread brings the first item after the detach into view',
      );
      await h.s.resumeFollow();
      h.check(
        h.s.following && h.s.atBottom,
        'resume scrolls to the end and follows again',
      );
      h.check(h.s.unreadCount === 0, 'the count resets');
    },
  ),
  spec(
    'VIRT-A04-F17',
    'Scroll position snapshot and restore API',
    'A versioned, JSON-safe snapshot restores by anchor, falls back to the offset or fails clearly.',
    { itemSize: 40, height: 300, measureItems: true },
    async (h) => {
      const list = rows(2000);
      h.s.getItemKey = key;
      h.s.items = list;
      await h.settle();
      h.s.measure(10, 120);
      await h.s.scrollToIndex(500, 'start');
      await h.scroll(h.s.scrollPosition + 15);
      const anchor = h.s.getAnchor();
      const snapshot = h.s.captureScroll({ includeMeasurements: true });
      const copy = JSON.parse(JSON.stringify(snapshot));
      h.check(
        copy.version === 1 && copy.anchorKey === anchor.key,
        'the snapshot is versioned plain data',
      );
      await h.s.scrollToOffset(0);
      h.check(
        h.s.restoreScroll(copy).strategy === 'anchor',
        'the anchor strategy is used',
      );
      h.check(
        Math.abs(
          h.s.offsetOf(anchor.index) - h.s.scrollPosition - anchor.offset,
        ) <= 1,
        'the anchor keeps its place within 1px',
      );
      h.s.items = list.filter((item) => key(item) !== anchor.key);
      await h.settle();
      h.check(
        h.s.restoreScroll(copy).strategy === 'offset',
        'a removed anchor falls back to the offset',
      );
      h.check(
        h.s.restoreScroll({ ...copy, version: 9 }).strategy === 'failed',
        'an unknown version fails',
      );
      const other = await h.fresh({
        itemSize: 40,
        height: 300,
        measureItems: true,
      });
      other.getItemKey = key;
      other.items = list;
      await other.updateComplete;
      other.restoreScroll(copy);
      h.check(
        other.isMeasured('k10'),
        'includeMeasurements brings the sizes back',
      );
      const plain = await h.fresh({
        itemSize: 40,
        height: 300,
        measureItems: true,
      });
      plain.getItemKey = key;
      plain.items = list;
      await plain.updateComplete;
      plain.restoreScroll({ ...copy, sizes: undefined });
      h.check(!plain.isMeasured('k10'), 'without it no size is restored');
    },
  ),
  spec(
    'VIRT-A04-F18',
    'Restore scroll position across remounts',
    'A list with a restoreKey comes back where it was; keys are isolated and the default store is bounded.',
    { itemCount: 20000, itemSize: 36, height: 300 },
    async (h) => {
      const props = { itemCount: 20000, itemSize: 36, height: 300 };
      const a = await h.fresh({ ...props, restoreKey: 'inbox' });
      await a.scrollToOffset(3600);
      a.remove();
      const results: string[] = [];
      const b = h.s.ownerDocument.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(b, { ...props, restoreKey: 'inbox' });
      b.addEventListener('war-restore', (e) =>
        results.push((e as CustomEvent).detail.strategy),
      );
      h.s.parentElement?.append(b);
      await b.updateComplete;
      h.check(
        Math.abs(b.scrollPosition - 3600) <= 1,
        'the position is back after the first update',
      );
      h.check(
        results.length === 1 && results[0] !== 'failed',
        'onRestore reports the strategy',
      );
      const c = await h.fresh({ ...props, restoreKey: 'archive' });
      h.check(
        c.scrollPosition === 0,
        'another key does not share the position',
      );
      b.remove();
      b.clearSavedScroll();
      const d = await h.fresh({ ...props, restoreKey: 'inbox' });
      h.check(d.scrollPosition === 0, 'a cleared position is gone');
      const store = (
        h.s.constructor as typeof h.s.constructor & {
          stores: {
            memory(limit: number): {
              get(k: string): unknown;
              set(k: string, v: unknown): void;
            };
          };
        }
      ).stores.memory(2);
      store.set('one', 1);
      store.set('two', 2);
      store.set('three', 3);
      h.check(
        store.get('one') === undefined && store.get('three') === 3,
        'the store drops the oldest entry',
      );
      const custom = new Map<string, unknown>();
      const e = await h.fresh({
        ...props,
        restoreKey: 'x',
        scrollStore: {
          get: (k: string) => custom.get(k),
          set: (k: string, v: unknown) => void custom.set(k, v),
          delete: (k: string) => void custom.delete(k),
        },
      });
      await e.scrollToOffset(720);
      e.remove();
      h.check(custom.has('x'), 'a custom store adapter is used');
    },
  ),
  spec(
    'VIRT-A04-F19',
    'Restore across routes and deep-link to items',
    'Stores in a Storage or the history entry keep only the snapshot; failures fall back; a deep link wins.',
    { itemSize: 30, height: 300 },
    async (h) => {
      const stores = (
        h.s.constructor as unknown as {
          stores: Record<string, (...args: never[]) => never>;
        }
      ).stores as unknown as {
        storage(
          s: unknown,
          onFail: (e: unknown) => void,
        ): { get(k: string): unknown; set(k: string, v: unknown): void };
        history(): {
          get(k: string): unknown;
          set(k: string, v: unknown): void;
        };
      };
      const failures: unknown[] = [];
      const full = {
        getItem: () => null,
        setItem: () => {
          throw new Error('quota');
        },
        removeItem: () => undefined,
      };
      const guarded = stores.storage(full, (e) => failures.push(e));
      guarded.set('list', {
        version: 1,
        anchorKey: 'k1',
        anchorOffset: 0,
        offset: 30,
      });
      h.check(failures.length === 1, 'a failing storage is reported');
      h.check(
        (guarded.get('list') as { offset: number }).offset === 30,
        'and the position is kept in memory',
      );
      const items = rows(1000);
      const a = await h.fresh({
        itemSize: 30,
        height: 300,
        restoreKey: 'cat',
      });
      a.getItemKey = key;
      a.items = items;
      await a.updateComplete;
      const snapshot = a.captureScroll();
      h.check(
        JSON.stringify(snapshot).length < 200 && !('items' in snapshot),
        'a snapshot holds a position, not item content',
      );
      const history = stores.history();
      history.set('cat', snapshot);
      h.check(
        history.get('cat') !== undefined,
        'the history entry holds the snapshot',
      );
      globalThis.history.pushState({}, '');
      h.check(
        history.get('cat') === undefined,
        'a new entry starts without the old position',
      );
      const saved = {
        version: 1 as const,
        anchorKey: 'k100',
        anchorOffset: 0,
        offset: 3000,
      };
      const store = stores.history();
      store.set('detail', saved);
      const link = h.s.ownerDocument.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(link, {
        itemSize: 30,
        height: 300,
        getItemKey: key,
        items,
        restoreKey: 'detail',
        scrollStore: store,
        initialScrollKey: 'k700',
      });
      h.s.parentElement?.append(link);
      await link.updateComplete;
      h.check(
        Math.abs(link.offsetOf(700) - link.scrollPosition) <= 1,
        'a deep link wins over a restored position',
      );
    },
  ),
  spec(
    'VIRT-A04-F20',
    'Horizontal, grid and RTL navigation',
    'Cells scroll on both axes in one request; logical padding holds in both directions.',
    {
      layout: 'grid',
      itemCount: 1000,
      columnCount: 200,
      itemSize: 30,
      columnWidth: 100,
      height: 300,
      width: 600,
    },
    async (h) => {
      const result = await h.s.scrollToCell(500, 150, {
        align: 'start',
        behavior: 'smooth',
        duration: 60,
      });
      h.check(
        result.status === 'completed',
        'a combined smooth move completes',
      );
      h.check(
        h.events('scrollrequeststart').length === 1,
        'as a single request',
      );
      const cells = h.s.getVisibleCells();
      h.check(
        cells.rowStart <= 500 &&
          cells.rowEnd > 500 &&
          cells.colStart <= 150 &&
          cells.colEnd > 150,
        'both axes arrive',
      );
      await h.s.scrollToCell(99999, 99999, 'end');
      const size = h.s.getGridSize();
      h.check(
        h.s.scrollPosition <= size.height &&
          h.s.getVisibleCells().rowEnd === 1000,
        'each axis clamps on its own',
      );
      const list = await h.fresh({
        itemCount: 500,
        itemSize: 60,
        orientation: 'horizontal',
        width: 400,
        height: 60,
        scrollPaddingStart: 30,
      });
      await list.scrollToIndex(10, 'start');
      const ltr = list.getScrollOffset();
      list.setAttribute('dir', 'rtl');
      await list.updateComplete;
      await list.scrollToIndex(20, 'start');
      h.check(ltr === 10 * 60 - 30, 'padding is on the start edge in LTR');
      h.check(list.getScrollOffset() === 20 * 60 - 30, 'and in RTL');
    },
  ),
];
