import {
  virtualScrollerSpec as spec,
  type VirtualScrollerHarness,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
const base = { itemSize: 40, width: 300, height: 200, overscan: 3 };

/** A page whose scroll position the spec controls, with the list at `top`. */
function fakePage(h: VirtualScrollerHarness, top: number, innerHeight = 600) {
  const win = window as unknown as Record<string, unknown>;
  const saved = {
    scrollY: Object.getOwnPropertyDescriptor(win, 'scrollY'),
    innerHeight: Object.getOwnPropertyDescriptor(win, 'innerHeight'),
    scrollTo: win.scrollTo,
  };
  let y = 0;
  const calls: number[] = [];
  Object.defineProperty(win, 'scrollY', { configurable: true, get: () => y });
  Object.defineProperty(win, 'innerHeight', {
    configurable: true,
    value: innerHeight,
  });
  win.scrollTo = (_x: number, to: number) => {
    calls.push(to);
    y = to;
    window.dispatchEvent(new Event('scroll'));
  };
  const place = (el: HTMLElement) => {
    el.getBoundingClientRect = () =>
      ({
        top: top - y,
        left: 0,
        bottom: top - y + 1,
        right: 1,
        width: 300,
        height: 1,
      }) as DOMRect;
  };
  place(h.s);
  return {
    calls,
    place,
    set top(value: number) {
      top = value;
    },
    scrollTo(to: number) {
      (win.scrollTo as (x: number, y: number) => void)(0, to);
    },
    restore() {
      for (const key of ['scrollY', 'innerHeight'] as const) {
        const d = saved[key];
        if (d) Object.defineProperty(win, key, d);
        else delete win[key];
      }
      win.scrollTo = saved.scrollTo;
    },
  };
}

/** A12 Scroll containers and environment support. */
export const virtualScrollerSpecsA12: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A12-F01',
    'Element scrolling in a fixed-height container',
    'Only the visible rows plus overscan exist, and the scroll listeners belong to the container.',
    { ...base, height: 400, overscan: 5 },
    async (h) => {
      h.s.items = nums(100000);
      await h.settle();
      const log = h.s.getListenerDiagnostics();
      h.check(
        log.every((l) => l.target === 'viewport'),
        'listeners attach only to the container',
      );
      for (const top of [0, 4000, 123456, 3999000]) {
        await h.scroll(top);
        h.check(
          h.nodes().length <= Math.ceil(400 / 40) + 2 * 5 + 1,
          `row count stays within the bound at ${top}`,
        );
      }
      h.check(
        h.s.getTotalSize() === 4000000,
        'the scroll size is count times size',
      );
      await h.s.scrollToIndex(5000, { align: 'start' });
      await h.settle();
      h.check(
        Math.abs(h.viewport().scrollTop - h.s.offsetOf(5000)) <= 1,
        'row 5000 sits at the container top',
      );
      await h.scroll(h.viewport().scrollTop + 10);
      const before = h.events('rangechange').length;
      await h.scroll(h.viewport().scrollTop + 1);
      h.check(
        h.events('rangechange').length === before,
        'the range event does not fire when the range is the same',
      );
      h.s.items = [];
      await h.settle();
      h.check(
        h.s.getTotalSize() === 0 && h.nodes().length === 0,
        'no items means no spacer',
      );
      const flat = await h.fresh({ ...base, height: 0, items: nums(100) });
      h.check(
        (flat.shadowRoot?.querySelectorAll('.item').length ?? 0) <= 4,
        'a zero height mounts only the overscan rows',
      );
    },
  ),
  spec(
    'VIRT-A12-F02',
    'Window (document) scrolling mode',
    'The window provides the scroll; the range follows the list position on the page.',
    { ...base, scrollTarget: 'window' },
    async (h) => {
      const page = fakePage(h, 300, 600);
      try {
        h.s.items = nums(10000);
        await h.settle();
        const types = h.s.getListenerDiagnostics();
        h.check(
          types.some((l) => l.target === 'window' && l.type === 'scroll') &&
            !types.some((l) => l.target === 'viewport' && l.type === 'scroll'),
          'listeners attach to the window and none to the container',
        );
        h.check(
          h.s.getVisibleRange().visibleStart === 0,
          'a list below the fold starts at row 0',
        );
        page.scrollTo(100000);
        await h.settle();
        h.check(
          h.s.getVisibleRange().visibleStart ===
            Math.floor((100000 - 300) / 40),
          'the range uses scrollY minus the list offset',
        );
        page.top = 600;
        page.place(h.s);
        window.dispatchEvent(new Event('scroll'));
        await h.settle();
        h.check(
          h.s.getVisibleRange().visibleStart ===
            Math.floor((100000 - 600) / 40),
          'a header height change moves the range',
        );
        await h.s.scrollToIndex(2000, { align: 'start' });
        await h.settle();
        h.check(page.calls.length > 0, 'scrollToIndex calls window.scrollTo');
        h.check(
          Math.abs(window.scrollY - (600 + 2000 * 40)) <= 1,
          'row 2000 lands at the viewport top',
        );
        page.scrollTo(0);
        await h.settle();
        h.check(
          h.s.getVisibleRange().end === 0,
          'the range is empty while the list is below the fold',
        );
        h.s.scrollTarget = 'element';
        await h.settle();
        h.check(
          h.s.getListenerDiagnostics().every((l) => l.target === 'viewport'),
          'switching to element mode removes the window listeners',
        );
      } finally {
        page.restore();
      }
    },
  ),
  spec(
    'VIRT-A12-F03',
    'Custom scroll parent',
    'An element, a ref, a selector, a function or auto-detection can be the scroll parent.',
    { ...base },
    async (h) => {
      const host = document.createElement('div');
      host.id = 'scroll-parent';
      host.style.overflowY = 'auto';
      document.body.append(host);
      const seen: unknown[] = [];
      const make = async (target: unknown) => {
        const el = document.createElement(
          'war-virtual-scroller',
        ) as unknown as typeof h.s;
        el.addEventListener('war-scrollparentresolved', (e) =>
          seen.push((e as CustomEvent).detail.element),
        );
        Object.assign(el, { ...base, items: nums(500), scrollTarget: target });
        host.append(el);
        await el.updateComplete;
        return el;
      };
      const element = await make(host);
      const byRef = await make({ current: host });
      const bySelector = await make('#scroll-parent');
      const byFunction = await make(() => host);
      const auto = await make('auto');
      for (const el of [element, byRef, bySelector, byFunction, auto]) {
        h.check(
          el.getListenerDiagnostics().some((l) => l.target === 'parent'),
          'the scroller listens on its parent',
        );
      }
      h.check(
        seen.length === 5 && seen.every((e) => e === host),
        'the resolved element is reported after each bind',
      );
      const lost = await make('#nothing-here');
      await lost.updateComplete;
      lost.requestUpdate();
      await lost.updateComplete;
      h.check(
        lost.getListenerDiagnostics().every((l) => l.target === 'viewport'),
        'an unresolvable selector falls back to element mode',
      );
      const bare = document.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(bare, { ...base, items: nums(50), scrollTarget: 'auto' });
      document.body.append(bare);
      await bare.updateComplete;
      h.check(
        bare.getListenerDiagnostics().some((l) => l.target === 'window'),
        'auto falls back to the window',
      );
      host.remove();
      bare.remove();
    },
  ),
  spec(
    'VIRT-A12-F04',
    'Scroll offsets for sticky headers and fixed overlays',
    'Start and end insets shift alignment, widen overscan and clamp negative values.',
    { ...base, scrollInsetStart: 48, scrollInsetEnd: 32 },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      await h.s.scrollToIndex(1000, { align: 'start' });
      await h.settle();
      h.check(
        Math.abs(h.s.offsetOf(1000) - h.s.getScrollOffset() - 48) <= 1,
        'start alignment leaves the start inset',
      );
      await h.s.scrollToIndex(2000, { align: 'end' });
      await h.settle();
      const bottom = h.s.getScrollOffset() + 200 - (h.s.offsetOf(2000) + 40);
      h.check(Math.abs(bottom - 32) <= 1, 'end alignment leaves the end inset');
      const r = h.s.getVisibleRange();
      h.check(
        h.s.getVisibleRange().visibleStart - r.start >= 3 + 2,
        'overscan grows to cover the inset area',
      );
      h.s.scrollInsetStart = -10;
      h.check(h.s.scrollInsetStart === 0, 'a negative inset is clamped to 0');
      h.check(
        h.events('warning').some((e) => e.detail.code === 'negative-inset'),
        'and warns',
      );
      h.s.scrollInsetStart = 20;
      h.s.scrollInsetEnd = 40;
      const synced = await h.fresh({
        ...base,
        items: nums(100),
        scrollPaddingSync: true,
      });
      const el = synced.shadowRoot?.querySelector('.viewport') as HTMLElement;
      const original = window.getComputedStyle;
      window.getComputedStyle = ((node: Element) =>
        node === el
          ? ({
              scrollPaddingTop: '12px',
              scrollPaddingBottom: '8px',
            } as CSSStyleDeclaration)
          : original(node)) as never;
      try {
        synced.requestUpdate();
        await synced.updateComplete;
      } finally {
        window.getComputedStyle = original;
      }
      h.check(
        synced.scrollInsetStart === 12 && synced.scrollInsetEnd === 8,
        'scrollPaddingSync reads the computed scroll-padding',
      );
    },
  ),
  spec(
    'VIRT-A12-F05',
    'Container resize handling',
    'A new size updates the range, keeps the anchor, resets widths and reports itself.',
    {
      ...base,
      fitContainer: true,
      anchorOnResize: true,
      measureItems: true,
      estimatedItemSize: 40,
    },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      h.s.notifyContainer({ width: 300, height: 200 });
      await h.settle();
      await h.scroll(2013);
      const first = h.s.getAnchor();
      h.s.notifyContainer({ width: 300, height: 400 });
      await h.settle();
      const moved = h.s.getAnchor();
      h.check(
        moved.index === first.index &&
          Math.abs(moved.offset - first.offset) <= 1,
        'the first visible item keeps its viewport offset',
      );
      h.check(h.s.height === 400, 'the height followed the container');
      const range = h.s.getVisibleRange();
      h.check(
        range.visibleEnd - range.visibleStart >= 10,
        'the range grew with the viewport',
      );
      const event = h.events('resize').at(-1)?.detail;
      h.check(
        event?.width === 300 &&
          event.height === 400 &&
          event.previousHeight === 200 &&
          event.previousWidth === 300,
        'the resize event carries the old and new size',
      );
      h.s.measure(3, 77);
      h.check(h.s.isMeasured(3), 'a size is cached');
      h.s.notifyContainer({ width: 250, height: 400 });
      await h.settle();
      h.check(!h.s.isMeasured(3), 'a width change clears cached sizes');
      const count = h.events('resize').length;
      h.s.notifyContainer({ width: 0, height: 0 });
      h.check(
        h.events('resize').length === count,
        'a 0x0 resize is not a resize',
      );
      h.s.notifyContainer({ width: 250, height: 400 });
      h.s.resizeDebounce = 30;
      h.s.notifyContainer({ width: 250, height: 300 });
      h.s.notifyContainer({ width: 250, height: 350 });
      h.check(h.s.height === 400, 'a debounced resize waits');
      await wait(80);
      h.check(h.s.height === 350, 'and then applies the last size');
    },
  ),
  spec(
    'VIRT-A12-F06',
    'Hidden and lazily shown containers',
    'Nothing is measured while hidden; the last jump is applied on reveal.',
    { ...base, measureItems: true, estimatedItemSize: 40 },
    async (h) => {
      h.s.items = nums(2000);
      await h.settle();
      h.s.notifyContainer({ width: 300, height: 200 });
      h.s.notifyContainer({ width: 0, height: 0 });
      h.check(
        h.events('visibilitychange').at(-1)?.detail.visible === false,
        'hiding is reported',
      );
      h.s.measure(2, 90);
      h.check(
        h.s.getMeasureStats().entries === 0,
        'no measurement is written while hidden',
      );
      void h.s.scrollToIndex(100, { align: 'start' });
      void h.s.scrollToIndex(500, { align: 'start' });
      void h.s.scrollToIndex(900, { align: 'start' });
      h.s.items = nums(2500);
      await h.settle();
      h.check(h.s.getScrollOffset() === 0, 'jumps are held while hidden');
      h.s.notifyContainer({ width: 300, height: 200 });
      await h.settle();
      await wait(30);
      h.check(
        h.events('visibilitychange').at(-1)?.detail.visible === true,
        'showing is reported',
      );
      h.check(
        h.s.getVisibleRange().visibleStart === 900,
        'only the last queued jump is applied',
      );
      h.check(h.nodes().length > 0, 'the range renders on reveal');
      h.check(
        h.events('visibilitychange').length === 2,
        'one event per transition',
      );
    },
  ),
  spec(
    'VIRT-A12-F07',
    'Use inside modal dialogs',
    'Layout measuring ignores transforms, the first selection is in view and scroll survives a reopen.',
    {
      ...base,
      measureItems: true,
      measureStrategy: 'layout',
      estimatedItemSize: 40,
      preserveScroll: true,
    },
    async (h) => {
      const first = await h.fresh({
        ...base,
        items: nums(2000),
        initialScrollIndex: 300,
      });
      h.check(
        first.getVisibleRange().visibleStart <= 300 &&
          first.getVisibleRange().visibleEnd > 300,
        'the initial item is in view on the first render',
      );
      h.s.items = nums(2000);
      await h.settle();
      const node = h.nodes()[0];
      Object.defineProperty(node, 'offsetHeight', {
        configurable: true,
        value: 52,
      });
      Object.defineProperty(node, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({ height: 26, width: 300 }),
      });
      h.check(h.s.measureStrategy === 'layout', 'layout measuring is selected');
      await h.scroll(8000);
      const offset = h.s.getScrollOffset();
      const parent = h.s.parentElement as HTMLElement;
      h.s.remove();
      parent.append(h.s);
      await h.settle();
      await wait(20);
      h.check(
        Math.abs(h.s.getScrollOffset() - offset) <= 1,
        'reopening restores the last offset',
      );
      const wheel = new WheelEvent('wheel', {
        deltaY: -50,
        bubbles: true,
        cancelable: true,
      });
      h.s.overscrollBehavior = 'contain';
      await h.settle();
      h.viewport().dispatchEvent(wheel);
      h.check(
        h.s.getAttribute('overscroll-behavior') === 'contain',
        'boundary wheel is contained by CSS',
      );
    },
  ),
  spec(
    'VIRT-A12-F08',
    'Touch momentum scrolling',
    'The scroller never writes the scroll position during user scrolling and leans overscan forward.',
    { ...base, adaptiveOverscan: 6, scrollSettleDelay: 100 },
    async (h) => {
      h.s.items = nums(100000);
      await h.settle();
      const writes = h.s.getScrollWrites();
      for (let i = 1; i <= 30; i++) await h.scroll(i * 600);
      h.check(
        h.s.getScrollWrites() === writes,
        'no scroll position write during momentum',
      );
      const r = h.s.getVisibleRange();
      h.check(
        r.end - r.visibleEnd > r.visibleStart - r.start,
        'overscan is larger ahead of the travel',
      );
      h.check(r.end - r.visibleEnd <= 3 + 6, 'and capped by adaptiveOverscan');
      h.check(
        h.s.getListenerDiagnostics().every((l) => l.passive),
        'listeners are passive',
      );
      h.check(h.s.hasAttribute('data-scrolling'), 'isScrolling is on');
      await wait(190);
      h.check(
        !h.s.hasAttribute('data-scrolling'),
        'isScrolling ends within 150ms of the last event plus the delay',
      );
      h.check(
        h.s.getBlankRatio() < 0.02,
        'no blank frames in a scripted fling',
      );
    },
  ),
  spec(
    'VIRT-A12-F09',
    'Overscroll behaviour and scroll chaining control',
    'The CSS property is applied, and the end event fires once per arrival.',
    { ...base, overscrollBehavior: 'contain', reachThreshold: 80 },
    async (h) => {
      h.s.items = nums(300);
      await h.settle();
      h.check(
        getComputedStyle(h.viewport()).overscrollBehavior === 'contain' ||
          h.s.getAttribute('overscroll-behavior') === 'contain',
        'overscroll-behavior reaches the scroll element',
      );
      await h.scroll(11750);
      h.check(h.events('reachend').length === 1, 'the end is reported once');
      await h.scroll(11760);
      h.check(
        h.events('reachend').length === 1,
        'staying near the end does not repeat it',
      );
      await h.scroll(5000);
      await h.scroll(11800);
      h.check(
        h.events('reachend').length === 2,
        'it fires again after leaving and returning',
      );
      h.s.appendItems(nums(100));
      await h.settle();
      await h.scroll(5000);
      await h.scroll(h.s.getTotalSize() - 200);
      h.check(
        h.events('reachend').length === 3,
        'it fires again after the list grew',
      );
      const short = await h.fresh({ ...base, items: nums(3) });
      const quiet: unknown[] = [];
      short.addEventListener('war-reachend', (e) => quiet.push(e));
      await short.updateComplete;
      h.check(quiet.length === 0, 'a short list reports no end');
    },
  ),
  spec(
    'VIRT-A12-F10',
    'Orientation change and visual viewport handling',
    'A rotation keeps the anchor and is reported once; the visual viewport sets the window range.',
    { ...base },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      await h.scroll(4021);
      const anchor = h.s.getAnchor();
      const win = window as unknown as Record<string, unknown>;
      const saved = [
        Object.getOwnPropertyDescriptor(win, 'innerWidth'),
        Object.getOwnPropertyDescriptor(win, 'innerHeight'),
      ];
      let counted = 0;
      try {
        Object.defineProperty(win, 'innerWidth', {
          configurable: true,
          value: 400,
        });
        Object.defineProperty(win, 'innerHeight', {
          configurable: true,
          value: 800,
        });
        window.dispatchEvent(new Event('resize'));
        await h.settle();
        counted = h.events('orientationchange').length;
        Object.defineProperty(win, 'innerWidth', {
          configurable: true,
          value: 800,
        });
        Object.defineProperty(win, 'innerHeight', {
          configurable: true,
          value: 400,
        });
        window.dispatchEvent(new Event('resize'));
        await h.settle();
        window.dispatchEvent(new Event('resize'));
        await h.settle();
      } finally {
        saved.forEach((d, i) => {
          const key = i ? 'innerHeight' : 'innerWidth';
          if (d) Object.defineProperty(win, key, d);
          else delete win[key];
        });
      }
      const changes = h.events('orientationchange');
      h.check(
        changes.length - counted === 1 &&
          changes.at(-1)?.detail.orientation === 'landscape',
        'one change was reported with its name',
      );
      const after = h.s.getAnchor();
      h.check(
        after.index === anchor.index &&
          Math.abs(after.offset - anchor.offset) <= 40,
        'the anchor index is unchanged',
      );
      h.check(h.s.getMeasureStats().entries === 0, 'no re-measure happened');
      const page = fakePage(h, 0, 800);
      const vv = Object.getOwnPropertyDescriptor(window, 'visualViewport');
      Object.defineProperty(window, 'visualViewport', {
        configurable: true,
        value: { height: 500, width: 300 },
      });
      try {
        const win2 = await h.fresh({
          ...base,
          items: nums(1000),
          scrollTarget: 'window',
          useVisualViewport: true,
        });
        page.place(win2);
        win2.requestUpdate();
        window.dispatchEvent(new Event('resize'));
        await win2.updateComplete;
        const r = win2.getVisibleRange();
        h.check(
          r.visibleEnd - r.visibleStart === Math.ceil(500 / 40),
          'the range height is the visual viewport height',
        );
        win2.remove();
      } finally {
        if (vv) Object.defineProperty(window, 'visualViewport', vv);
        else
          delete (window as unknown as Record<string, unknown>).visualViewport;
        page.restore();
      }
    },
  ),
  spec(
    'VIRT-A12-F11',
    'Container queries and responsive item layouts',
    'Crossing a width breakpoint clears the cache and uses that breakpoint size.',
    {
      ...base,
      containerType: 'inline-size',
      sizeBreakpoints: { 0: 64, 600: 40, 900: 28 },
    },
    async (h) => {
      h.s.items = nums(2000);
      await h.settle();
      h.check(
        h.s.getAttribute('container-type') === 'inline-size',
        'container-type is set on the host',
      );
      h.s.notifyContainer({ width: 400, height: 200 });
      await h.settle();
      h.check(
        h.s.estimatedItemSize === 64,
        'the narrow breakpoint size is used',
      );
      h.s.measure(1, 70);
      h.s.notifyContainer({ width: 700, height: 200 });
      await h.settle();
      h.check(h.s.estimatedItemSize === 40, 'the next breakpoint size is used');
      h.check(!h.s.isMeasured(1), 'cached sizes were cleared');
      const change = h.events('breakpointchange').at(-1)?.detail;
      h.check(
        change?.from === 0 && change.to === 600 && change.width === 700,
        'the change event has from, to and width',
      );
      const rows = h
        .nodes()
        .map((n) => Number(n.dataset.index))
        .sort((a, b) => a - b);
      h.check(
        rows.every((v, i) => i === 0 || v === (rows[i - 1] ?? 0) + 1),
        'no gaps after the change',
      );
      h.s.notifyContainer({ width: 710, height: 200 });
      h.check(
        h.events('breakpointchange').length === 1,
        'staying in a band is not a change',
      );
    },
  ),
  spec(
    'VIRT-A12-F12',
    'Browser zoom and device pixel ratio support',
    'Positions snap to device pixels and a ratio change is reported.',
    { ...base, pixelSnapping: true, itemSize: 33.3 },
    async (h) => {
      const win = window as unknown as Record<string, unknown>;
      const saved = Object.getOwnPropertyDescriptor(win, 'devicePixelRatio');
      Object.defineProperty(win, 'devicePixelRatio', {
        configurable: true,
        value: 1.5,
      });
      try {
        h.s.items = nums(1000);
        h.s.requestUpdate();
        await h.settle();
        const starts = h.nodes().map((n) => {
          const m = /translateY\(([-\d.]+)px\)/u.exec(n.style.transform);
          return Number(m?.[1] ?? 0);
        });
        h.check(starts.length > 3, 'rows are positioned');
        h.check(
          starts.every((v) => Math.abs(v * 1.5 - Math.round(v * 1.5)) < 1e-6),
          'every position is a whole number of device pixels',
        );
        h.s.itemSize = 40;
        h.s.items = nums(100000);
        await h.settle();
        const last = h.s.offsetOf(99999) + 40;
        h.check(
          Math.abs(h.s.getTotalSize() - last) < 1,
          'no error builds up at row 99,999',
        );
        const handlers: (() => void)[] = [];
        const original = window.matchMedia;
        window.matchMedia = (() => ({
          matches: false,
          addEventListener: (_: string, fn: () => void) => handlers.push(fn),
          removeEventListener: () => undefined,
        })) as never;
        const parent = h.s.parentElement as HTMLElement;
        try {
          h.s.remove();
          parent.append(h.s);
          await h.settle();
          Object.defineProperty(win, 'devicePixelRatio', {
            configurable: true,
            value: 2,
          });
          for (const fn of handlers) fn();
          await h.settle();
        } finally {
          window.matchMedia = original;
        }
        h.check(
          h.events('dprchange').at(-1)?.detail.ratio === 2,
          'a ratio change is reported',
        );
      } finally {
        if (saved) Object.defineProperty(win, 'devicePixelRatio', saved);
        else delete win.devicePixelRatio;
      }
    },
  ),
  spec(
    'VIRT-A12-F13',
    'Runtime scroll target switching',
    'Switching keeps the anchor, leaves no listener behind and survives rapid switches.',
    { ...base },
    async (h) => {
      const page = fakePage(h, 0, 600);
      try {
        h.s.items = nums(5000);
        await h.settle();
        await h.scroll(2000);
        const anchor = h.s.getAnchor();
        h.s.scrollTarget = 'window';
        await h.settle();
        const change = h.events('scrolltargetchange').at(-1)?.detail;
        h.check(
          change?.from === 'element' &&
            change.to === 'window' &&
            change.anchorIndex === anchor.index,
          'the change event names both targets and the anchor',
        );
        h.check(
          h.s.getListenerDiagnostics().some((l) => l.target === 'window'),
          'the window listener exists',
        );
        const kept = h.s.getAnchor();
        h.check(
          kept.index === anchor.index &&
            Math.abs(kept.offset - anchor.offset) <= 1,
          'the anchor is kept within 1px',
        );
        for (let i = 0; i < 50; i++) {
          h.s.scrollTarget = i % 2 ? 'element' : 'window';
          await h.settle();
        }
        h.s.scrollTarget = 'element';
        await h.settle();
        const scrolls = h.s
          .getListenerDiagnostics()
          .filter((l) => l.type === 'scroll');
        h.check(
          scrolls.length === 1 && scrolls[0]?.target === 'viewport',
          'after 50 switches only the container listener remains',
        );
      } finally {
        page.restore();
      }
    },
  ),
  spec(
    'VIRT-A12-F14',
    'Shadow DOM support',
    'Selectors resolve in the root first and ancestors are found across shadow boundaries.',
    { ...base },
    async (h) => {
      const outer = document.createElement('div');
      document.body.append(outer);
      const shadow = outer.attachShadow({ mode: 'open' });
      const box = document.createElement('div');
      box.id = 'inner-scroll';
      box.style.overflowY = 'auto';
      const decoy = document.createElement('div');
      decoy.id = 'inner-scroll';
      document.body.append(decoy);
      shadow.append(box);
      const list = document.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(list, {
        ...base,
        items: nums(300),
        scrollTarget: '#inner-scroll',
      });
      box.append(list);
      await list.updateComplete;
      const resolved = list
        .getListenerDiagnostics()
        .some((l) => l.target === 'parent');
      h.check(resolved, 'the selector resolves inside the shadow root');
      const auto = document.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(auto, { ...base, items: nums(300), scrollTarget: 'auto' });
      box.append(auto);
      await auto.updateComplete;
      h.check(
        auto.getListenerDiagnostics().some((l) => l.target === 'parent'),
        'auto detection finds the ancestor in the same root',
      );
      const slot = document.createElement('div');
      slot.style.overflowY = 'scroll';
      shadow.append(slot);
      const deep = document.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(deep, { ...base, items: nums(300), scrollTarget: 'auto' });
      slot.append(deep);
      await deep.updateComplete;
      h.check(
        deep.getListenerDiagnostics().some((l) => l.target === 'parent'),
        'a scroller found at a shadow boundary is used',
      );
      const heads = document.head.querySelectorAll('style').length;
      h.check(
        list.shadowRoot !== null &&
          (list.shadowRoot.adoptedStyleSheets.length > 0 ||
            list.shadowRoot.querySelector('style') !== null),
        'styles are inside the shadow root',
      );
      h.check(
        document.head.querySelectorAll('style').length === heads,
        'nothing is added to document.head',
      );
      outer.remove();
      decoy.remove();
    },
  ),
  spec(
    'VIRT-A12-F15',
    'Iframe and cross-document rendering',
    'The window, observers and frame callbacks come from the owning view.',
    { ...base },
    async (h) => {
      const log: string[] = [];
      const fake = {
        addEventListener: (type: string) => log.push(`add:${type}`),
        removeEventListener: (type: string) => log.push(`remove:${type}`),
        scrollTo: () => log.push('scrollTo'),
        scrollY: 0,
        innerHeight: 300,
        innerWidth: 400,
        devicePixelRatio: 1,
        getComputedStyle: window.getComputedStyle.bind(window),
        requestAnimationFrame: (cb: () => void) => {
          log.push('raf');
          setTimeout(cb, 0);
          return 1;
        },
      } as unknown as Window;
      const other = await h.fresh({
        ...base,
        items: nums(500),
        scrollTarget: 'window',
        environment: { window: fake },
      });
      await other.updateComplete;
      h.check(
        log.includes('add:scroll') && log.includes('add:resize'),
        'window mode binds to the injected window',
      );
      const before = log.filter((x) => x === 'add:scroll').length;
      h.check(before === 1, 'only the owning view is bound');
      await other.scrollToIndex(100, { align: 'start' });
      h.check(log.includes('scrollTo'), 'scrolling uses the owning window');
      h.check(
        other.getCapabilities().requestAnimationFrame &&
          !other.getCapabilities().resizeObserver,
        'capabilities come from the owning view',
      );
      other.remove();
      h.check(
        log.includes('remove:scroll') && log.includes('remove:resize'),
        'closing the view disposes its listeners',
      );
      h.check(
        other.getResourceReport().listeners === 0,
        'nothing is left bound',
      );
    },
  ),
  spec(
    'VIRT-A12-F16',
    'Print support',
    'All or capped rows print, with a notice when truncated, and the view returns afterwards.',
    { ...base, printMode: 'capped', printMaxItems: 50 },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      await h.scroll(3000);
      const offset = h.s.getScrollOffset();
      let loaded = false;
      h.s.beforePrintHook = async () => {
        await wait(5);
        loaded = true;
      };
      await h.s.renderForPrint();
      await h.settle();
      h.check(loaded, 'the hook is awaited before rendering');
      const out = h.s.shadowRoot?.querySelector('.printout');
      h.check(!!out, 'the print markup exists');
      h.check(
        (out?.textContent.match(/\bItem \d+|\d+/gu)?.length ?? 0) > 0,
        'rows are printed',
      );
      h.check(
        !!h.s.shadowRoot?.querySelector('.printnote'),
        'a truncation notice is shown',
      );
      h.s.endPrint();
      await h.settle();
      await wait(20);
      h.check(
        Math.abs(h.s.getScrollOffset() - offset) <= 1,
        'the anchor is restored after printing',
      );
      h.s.printMode = 'all' as never;
      await h.s.renderForPrint();
      await h.settle();
      h.check(
        !h.s.shadowRoot?.querySelector('.printnote'),
        'all renders every row without a notice',
      );
      h.s.endPrint();
      const sheet = (
        customElements.get('war-virtual-scroller') as unknown as {
          styles: { cssText: string }[];
        }
      ).styles
        .map((x) => x.cssText)
        .join('');
      h.check(
        sheet.includes('break-inside: avoid'),
        'rows avoid breaking across pages',
      );
    },
  ),
  spec(
    'VIRT-A12-F17',
    'Static render mode (non-virtualized output)',
    'Static mode renders rows in flow, attaches nothing and reports truncation.',
    { ...base, renderMode: 'static', staticMaxItems: 120 },
    async (h) => {
      h.s.items = nums(500);
      await h.settle();
      h.check(h.nodes().length === 120, 'rows up to the maximum are rendered');
      h.check(
        h.s.getListenerDiagnostics().length === 0,
        'no scroll, resize or intersection listener is attached',
      );
      h.check(
        h.nodes().every((n) => n.style.transform === ''),
        'no positioning transform is used',
      );
      h.check(
        h.nodes()[5]?.getAttribute('aria-posinset') === '6',
        'the row markup matches the virtual rows',
      );
      const note = h.s.shadowRoot?.querySelector('.staticnote');
      h.check(
        note?.textContent.trim() === '380 more items',
        'an accessible notice counts the rest',
      );
      h.check(
        h.events('statictruncate').length === 1,
        'onStaticTruncate fires once',
      );
      h.viewport().scrollTop = 40 * 30;
      h.s.renderMode = 'virtual';
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart === 30,
        'switching to virtual keeps the first visible item',
      );
      h.check(h.nodes().length < 120, 'only the visible rows remain');
    },
  ),
  spec(
    'VIRT-A12-F18',
    'Server-side rendering with an initial range',
    'The server markup is deterministic, has no DOM access and sizes its spacers.',
    { ...base },
    async (h) => {
      const ssr = (
        customElements.get('war-virtual-scroller') as unknown as {
          ssr: {
            render: (o: Record<string, unknown>) => string;
            range: (o: Record<string, unknown>) => [number, number];
          };
        }
      ).ssr;
      const options = {
        count: 10000,
        itemSize: 40,
        initialRange: [20, 35] as [number, number],
      };
      const a = ssr.render(options);
      const b = ssr.render(options);
      h.check(a === b, 'the same input gives the same output');
      h.check(
        (a.match(/class="item"/gu) ?? []).length === 15,
        'exactly the rows of the range are drawn',
      );
      h.check(
        a.includes('height="800"') &&
          a.includes(`height="${(10000 - 35) * 40}"`),
        'spacers equal the sum of the sizes',
      );
      const byIndex = ssr.range({
        count: 10000,
        itemSize: 40,
        initialScrollIndex: 500,
        ssrViewportHeight: 400,
        overscan: 2,
      });
      h.check(
        byIndex[0] === 498 && byIndex[1] === 512,
        'a scroll index and a viewport height give the range',
      );
      const clamped = ssr.range({
        count: 100,
        itemSize: 40,
        initialScrollIndex: 5000,
        ssrViewportHeight: 400,
      });
      h.check(
        clamped[1] === 100 && clamped[0] === 99,
        'an index past the end is clamped',
      );
      h.check(!a.includes('style='), 'the markup needs no inline style');
      h.check(
        /data-initial-range="20,35"/u.test(a),
        'the range travels with the markup',
      );
      const source = ssr.render.toString();
      h.check(
        !/\b(window|document|ResizeObserver)\b/u.test(source),
        'the renderer touches no browser global',
      );
    },
  ),
  spec(
    'VIRT-A12-F19',
    'Mismatch-free hydration and scroll restoration',
    'The first client render equals the server range; hydration is reported once.',
    { ...base, initialRange: [20, 35] },
    async (h) => {
      const seen: CustomEvent[] = [];
      const make = async (props: Record<string, unknown>) => {
        const el = document.createElement(
          'war-virtual-scroller',
        ) as unknown as typeof h.s;
        for (const type of ['hydrated', 'rangechange', 'warning'])
          el.addEventListener(`war-${type}`, (e) =>
            seen.push(e as CustomEvent),
          );
        Object.assign(el, props);
        h.s.parentElement?.append(el);
        await el.updateComplete;
        await wait(10);
        return el;
      };
      await make({ ...base, items: nums(10000), initialRange: [20, 35] });
      const of = (type: string) => seen.filter((e) => e.type === `war-${type}`);
      h.check(of('hydrated').length === 1, 'onHydrated fires once');
      const first = of('rangechange')[0]?.detail;
      h.check(
        first?.start === 20 && first.end === 35,
        'the first render is exactly the server range',
      );
      const done = of('hydrated')[0]?.detail;
      h.check(
        done.range && typeof done.measuredCount === 'number',
        'the event has the range and the measured count',
      );
      h.check(
        of('warning').some((e) => e.detail.code === 'hydration-range-mismatch'),
        'a client range that differs from the server range warns',
      );
      const user = await make({
        ...base,
        items: nums(10000),
        initialRange: [20, 35],
      });
      const el = user.shadowRoot?.querySelector('.viewport') as HTMLElement;
      el.scrollTop = 4000;
      el.dispatchEvent(new Event('scroll'));
      await user.updateComplete;
      h.check(
        user.getVisibleRange().visibleStart === 100,
        'a scroll before hydration takes priority',
      );
      const lazy = await make({
        ...base,
        items: nums(100),
        initialRange: [0, 10],
        hydrationStrategy: 'visible',
      });
      await lazy.updateComplete;
      await wait(10);
      h.check(
        lazy.getVisibleRange().end > 0,
        'a visible-strategy list still renders its rows',
      );
    },
  ),
  spec(
    'VIRT-A12-F20',
    'Environment feature detection and graceful fallbacks',
    'Capabilities are listed, fallbacks are reported once, and diagnostics stay local.',
    { ...base },
    async (h) => {
      const caps = h.s.getCapabilities();
      const wanted = [
        'resizeObserver',
        'intersectionObserver',
        'requestAnimationFrame',
        'scrollend',
        'visualViewport',
        'matchMedia',
        'containerQueries',
        'contentVisibility',
        'overscrollBehavior',
        'adoptedStyleSheets',
      ];
      h.check(
        wanted.every((k) => typeof caps[k] === 'boolean'),
        'every documented API has a flag',
      );
      const win = window as unknown as Record<string, unknown>;
      const saved = Object.getOwnPropertyDescriptor(win, 'visualViewport');
      Object.defineProperty(win, 'visualViewport', {
        configurable: true,
        value: undefined,
      });
      try {
        const a = await h.fresh({
          ...base,
          items: nums(10),
          useVisualViewport: true,
        });
        const b = await h.fresh({
          ...base,
          items: nums(10),
          useVisualViewport: true,
        });
        a.requestUpdate();
        await a.updateComplete;
        h.check(
          a.getCapabilities().visualViewport === false,
          'a missing API is flagged false',
        );
        const fallbacks: Record<string, unknown>[] = [];
        const c = document.createElement(
          'war-virtual-scroller',
        ) as unknown as typeof h.s;
        c.addEventListener('war-fallback', (e) =>
          fallbacks.push((e as CustomEvent).detail),
        );
        Object.assign(c, { ...base, items: nums(10), useVisualViewport: true });
        h.s.parentElement?.append(c);
        await c.updateComplete;
        h.check(
          fallbacks.length === 1 &&
            fallbacks[0]?.capability === 'visualViewport' &&
            fallbacks[0].fallback === 'inner-height',
          'onFallback names the capability and its fallback',
        );
        c.remove();
        h.s.parentElement?.append(c);
        await c.updateComplete;
        h.check(
          fallbacks.length === 1,
          'a capability is reported once per instance',
        );
        const s = document.createElement(
          'war-virtual-scroller',
        ) as unknown as typeof h.s;
        Object.assign(s, {
          ...base,
          items: nums(10),
          useVisualViewport: true,
          fallbackPolicy: 'static',
        });
        h.s.parentElement?.append(s);
        await s.updateComplete;
        h.check(
          s.renderMode === 'static',
          'the static policy switches to static output',
        );
        let threw = false;
        try {
          const e = document.createElement(
            'war-virtual-scroller',
          ) as unknown as typeof h.s;
          Object.assign(e, {
            ...base,
            useVisualViewport: true,
            fallbackPolicy: 'error',
          });
          h.s.parentElement?.append(e);
        } catch {
          threw = true;
        }
        h.check(threw, 'the error policy fails loudly');
      } finally {
        if (saved) Object.defineProperty(win, 'visualViewport', saved);
        else delete win.visualViewport;
      }
      const text = await h.s.copyDiagnostics();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      h.check(
        parsed.tag === 'war-virtual-scroller' && 'capabilities' in parsed,
        'diagnostics are plain JSON',
      );
      h.check(
        !/https?:\/\//u.test(text),
        'diagnostics hold no address and nothing is sent',
      );
    },
  ),
];
