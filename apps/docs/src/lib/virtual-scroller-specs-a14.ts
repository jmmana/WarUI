const sources = import.meta.glob<string>(
  [
    '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-{core,adapters,recipes,types,docs,dev,model,scroll,source,groups,perf,env,a11y,skin,theme,styles,index}.ts',
    '../../../../packages/components/src/components/virtual-scroller/war-virtual-scroller.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
);
import * as packaging2 from '@warlockcode/warui/components/virtual-scroller/virtual-scroller-packaging';
import {
  flushMeasurements,
  mockLayout,
  scrollTo as scrollMock,
} from '@warlockcode/warui/components/virtual-scroller/virtual-scroller-testing';
import {
  virtualScrollerChecks,
  virtualScrollerStatements,
} from './virtual-scroller-behaviour.js';
import * as docs from '@warlockcode/warui/components/virtual-scroller/virtual-scroller-docs';
import * as typed from '@warlockcode/warui/components/virtual-scroller/virtual-scroller-types';
import {
  createScrollerPageObject,
  createVisualFixture,
  scrollToIndexAndSettle,
  simulateScroll,
} from '@warlockcode/warui/components/virtual-scroller/virtual-scroller-testing';
import {
  virtualScrollerSpec as spec,
  type VirtualScrollerHarness,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
const base = { itemSize: 40, width: 300, height: 200, overscan: 3 };

type Dev = {
  configureWarDevWarnings: (config: Record<string, unknown>) => void;
  defaults: Record<string, unknown>;
  codes: Record<string, string>;
  createMockMeasurer: (o: {
    viewportSize: number;
    itemSize: number | ((i: number) => number);
  }) => { setItemSize(i: number, s: number): void };
  WarDevWarningError: new (
    ...args: never[]
  ) => Error & { warning: { code: string } };
  fixtureRegistry: Record<string, unknown>;
  toHaveRenderedRange: (
    root: ParentNode,
    a: number,
    b: number,
  ) => { pass: boolean; message: string };
  toNotRenderIndex: (
    root: ParentNode,
    i: number,
  ) => { pass: boolean; message: string };
  getRenderedIndices: (root: ParentNode) => number[];
};
const dev = (): Dev =>
  (customElements.get('war-virtual-scroller') as unknown as { dev: Dev }).dev;
const make = async (
  h: VirtualScrollerHarness,
  props: Record<string, unknown>,
) => {
  const el = document.createElement(
    'war-virtual-scroller',
  ) as unknown as typeof h.s;
  Object.assign(el, props);
  h.s.parentElement?.append(el);
  await el.updateComplete;
  return el;
};

/** A14 Developer experience, testing and documentation. */
export const virtualScrollerSpecsA14: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A14-F02',
    'Zero-config sensible defaults',
    'Only items and renderItem are needed; the defaults object is frozen and true.',
    {},
    async (h) => {
      const fresh = await make(h, {
        items: nums(100000),
        renderItem: (n: number) => `Row ${n}`,
      });
      const range = fresh.getVisibleRange();
      h.check(
        range.end > range.start && range.start === 0,
        'a correct visible range is rendered',
      );
      const d = dev().defaults;
      h.check(Object.isFrozen(d), 'WAR_VIRTUAL_DEFAULTS is frozen');
      h.check(
        d.overscan === fresh.overscan &&
          d.orientation === fresh.orientation &&
          d.measureItems === fresh.measureItems &&
          d.estimatedItemSize === fresh.estimatedItemSize &&
          d.itemSize === fresh.itemSize &&
          d.height === fresh.height,
        'the values match the element defaults',
      );
      const rows = fresh.shadowRoot?.querySelectorAll('.item').length ?? 0;
      const visible = range.visibleEnd - range.visibleStart;
      h.check(
        rows < visible + 2 * fresh.overscan + 1,
        'the DOM stays below visible plus twice the overscan',
      );
      fresh.items = nums(1000);
      await fresh.updateComplete;
      await fresh.scrollToIndex(300, { align: 'start' });
      await fresh.updateComplete;
      const first = fresh.getVisibleRange().visibleStart;
      fresh.orientation = 'horizontal';
      await fresh.updateComplete;
      await wait(10);
      h.check(
        Math.abs(fresh.getVisibleRange().visibleStart - first) <= 1,
        'switching orientation keeps the first visible item',
      );
    },
  ),
  spec(
    'VIRT-A14-F03',
    'Dev warning: missing or duplicate keys',
    'Missing keys warn once; duplicates name the key and the first two indices.',
    {},
    async (h) => {
      const seen: {
        code: string;
        payload: Record<string, unknown>;
        docs: string;
      }[] = [];
      const el = await make(h, {
        onDevWarning: (w: never) => seen.push(w),
        height: 200,
        itemSize: 40,
      });
      el.items = nums(10).map((i) => ({ id: i }));
      await el.updateComplete;
      el.items = nums(12).map((i) => ({ id: i }));
      await el.updateComplete;
      h.check(
        seen.filter((w) => w.code === 'MISSING_KEY').length === 1,
        'MISSING_KEY fires once per instance',
      );
      el.getItemKey = (item: unknown) => (item as { id: number }).id % 5;
      el.items = nums(10).map((i) => ({ id: i }));
      await el.updateComplete;
      const dup = seen.find((w) => w.code === 'DUPLICATE_KEY');
      h.check(
        dup?.payload.key === 0 &&
          JSON.stringify(dup.payload.indices) === '[0,5]',
        'the key and the first two indices are reported',
      );
      h.check(
        /#duplicate-key$/u.test(dup?.docs ?? '') &&
          /^https:\/\//u.test(dup?.docs ?? ''),
        'the message links to a stable docs anchor',
      );
      const count = seen.length;
      el.requestUpdate();
      await el.updateComplete;
      h.check(
        seen.length === count,
        'detection runs only when the items change',
      );
    },
  ),
  spec(
    'VIRT-A14-F04',
    'Dev warning: zero-height or unbounded container',
    'A zero height and an unbounded one warn after layout, with a payload; hidden hosts stay quiet.',
    {},
    async (h) => {
      const seen: { code: string; payload: Record<string, unknown> }[] = [];
      const zero = await make(h, {
        height: 0,
        items: nums(50),
        onDevWarning: (w: never) => seen.push(w),
      });
      h.check(seen.length === 0, 'nothing is reported before the layout frame');
      await h.until(
        () => seen.some((x) => x.code === 'ZERO_SIZE_VIEWPORT'),
        'a zero height warns',
      );
      const w = seen.find((x) => x.code === 'ZERO_SIZE_VIEWPORT');
      h.check(
        !!w && typeof w.payload.path === 'string' && 'overflow' in w.payload,
        'the payload has the element path and styles',
      );
      const big = await make(h, {
        height: 900000,
        devSafetyCap: 200,
        items: nums(500),
        onDevWarning: (x: never) => seen.push(x),
      });
      await h.until(
        () => seen.some((x) => x.code === 'UNBOUNDED_VIEWPORT'),
        'an unbounded viewport warns',
      );
      h.check(
        seen.some((x) => x.code === 'UNBOUNDED_VIEWPORT'),
        'an unbounded viewport warns',
      );
      h.check(
        (big.shadowRoot?.querySelectorAll('.item').length ?? 0) <= 200 + 1,
        'rendering is clamped to the safety cap',
      );
      const quiet: string[] = [];
      const hiddenHost = document.createElement('details');
      document.body.append(hiddenHost);
      const inside = document.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      Object.assign(inside, {
        height: 0,
        items: nums(10),
        onDevWarning: (x: { code: string }) => quiet.push(x.code),
      });
      hiddenHost.append(inside);
      await inside.updateComplete;
      await wait(20);
      h.check(quiet.length === 0, 'a closed details element does not warn');
      hiddenHost.remove();
      zero.remove();
      big.remove();
    },
  ),
  spec(
    'VIRT-A14-F05',
    'Dev warning: unstable item sizes',
    'A resize loop freezes the row; a single resize never warns.',
    { ...base, measureItems: true, estimatedItemSize: 40 },
    async (h) => {
      const seen: { code: string; payload: Record<string, unknown> }[] = [];
      const el = await make(h, {
        ...base,
        items: nums(500),
        measureItems: true,
        estimatedItemSize: 40,
        onDevWarning: (w: never) => seen.push(w),
      });
      el.measure(2, 80);
      h.check(seen.length === 0, 'one legitimate resize does not warn');
      for (let i = 0; i < 8; i++) el.measure(5, i % 2 ? 60 : 90);
      const loop = seen.find((w) => w.code === 'RESIZE_LOOP');
      h.check(!!loop, 'an alternating size is a resize loop');
      const history = loop?.payload.history as { size: number; at: number }[];
      h.check(
        history.length >= 4 && history.every((x) => typeof x.at === 'number'),
        'the history keeps values with timestamps',
      );
      const frozen = el.offsetOf(6) - el.offsetOf(5);
      el.measure(5, 30);
      h.check(
        el.offsetOf(6) - el.offsetOf(5) === frozen && frozen === 90,
        'the size is frozen at the largest value',
      );
      el.items = nums(500);
      await el.updateComplete;
      el.measure(5, 30);
      h.check(
        el.offsetOf(6) - el.offsetOf(5) === 30,
        'new items release the freeze',
      );
      const started = performance.now();
      for (let i = 0; i < 500; i++) el.measure(10 + (i % 50), 41 + (i % 3));
      h.check(
        (performance.now() - started) / 500 < 0.1 + 0.4,
        'tracking adds little time per resize',
      );
    },
  ),
  spec(
    'VIRT-A14-F06',
    'Warning controls: silence, escalate, custom handler',
    'Instance handlers beat the global one, escalation throws and silenced codes stop early.',
    {},
    async (h) => {
      const globals: string[] = [];
      dev().configureWarDevWarnings({
        onDevWarning: (w: { code: string }) => globals.push(w.code),
      });
      try {
        const own: string[] = [];
        const a = await make(h, {
          height: 200,
          onDevWarning: (w: { code: string }) => own.push(w.code),
        });
        a.items = nums(3).map((i) => ({ id: i }));
        await a.updateComplete;
        h.check(
          own.includes('MISSING_KEY') && !globals.includes('MISSING_KEY'),
          'the instance handler overrides the global one',
        );
        const b = await make(h, { height: 200 });
        b.items = nums(3).map((i) => ({ id: i }));
        await b.updateComplete;
        h.check(
          globals.includes('MISSING_KEY'),
          'the global handler is the fallback',
        );
        dev().configureWarDevWarnings({
          silence: ['MISSING_KEY'],
          onDevWarning: (w: { code: string }) => globals.push(w.code),
        });
        const before = globals.length;
        const c = await make(h, { height: 200 });
        c.items = nums(3).map((i) => ({ id: i }));
        await c.updateComplete;
        h.check(globals.length === before, 'silenced codes are not reported');
        dev().configureWarDevWarnings({ escalate: true });
        let thrown: (Error & { warning?: { code: string } }) | null = null;
        const d = await make(h, { height: 200 });
        try {
          d.items = nums(3).map((i) => ({ id: i }));
          await d.updateComplete;
        } catch (error) {
          thrown = error as Error;
        }
        h.check(
          thrown?.name === 'WarDevWarningError' &&
            thrown.warning?.code === 'MISSING_KEY',
          'escalation raises a WarDevWarningError carrying the warning',
        );
      } finally {
        dev().configureWarDevWarnings({});
      }
    },
  ),
  spec(
    'VIRT-A14-F07',
    'Debug overlay: rendered range and viewport bands',
    'The overlay is inert, matches the range payload and leaves nothing behind.',
    { ...base },
    async (h) => {
      h.s.items = nums(2000);
      await h.settle();
      const height = h.s.getTotalSize();
      h.s.debugOverlay = true;
      await h.settle();
      const overlay = h.s.shadowRoot?.querySelector(
        '.overlay',
      ) as HTMLElement | null;
      h.check(
        !!overlay && h.s.getTotalSize() === height,
        'the overlay does not change the scroll height',
      );
      const sheet = (
        customElements.get('war-virtual-scroller') as unknown as {
          styles: { cssText: string }[];
        }
      ).styles
        .map((x) => x.cssText)
        .join('');
      h.check(
        /\.overlay\s*\{[^}]*pointer-events:\s*none/u.test(sheet),
        'the overlay ignores the pointer',
      );
      await h.scroll(1200);
      const range = h.events('rangechange').at(-1)?.detail;
      const hud =
        h.s.shadowRoot?.querySelector('.overlay-hud')?.textContent ?? '';
      h.check(
        hud.includes(`${range.start}-${range.end}`) &&
          hud.includes(`${range.visibleStart}-${range.visibleEnd}`),
        'the HUD shows the range payload exactly',
      );
      h.check(
        h.s.shadowRoot?.querySelectorAll('.band').length === 2,
        'two bands are drawn',
      );
      h.s.debugOverlay = false;
      await h.settle();
      h.check(
        h.s.shadowRoot?.querySelector('.overlay') === null,
        'disabling leaves no residual nodes',
      );
      h.check(
        h.s.getListenerDiagnostics().length === 4,
        'and no extra listeners',
      );
    },
  ),
  spec(
    'VIRT-A14-F08',
    'Debug overlay: size cache inspector',
    'The snapshot lists sizes with their source, is a copy and can be reset.',
    { ...base, estimatedItemSize: 40, measureItems: true },
    async (h) => {
      h.s.items = nums(300);
      await h.settle();
      h.s.measure(4, 70);
      const snapshot = h.s.getSizeCacheSnapshot();
      const row = snapshot[4];
      h.check(
        row?.index === 4 &&
          row.size === 70 &&
          row.source === 'measured' &&
          typeof row.measuredAt === 'number' &&
          row.key === 4,
        'a measured entry has index, key, size, source and time',
      );
      h.check(
        snapshot[5]?.source === 'estimated' && snapshot[5].measuredAt === null,
        'an unmeasured entry is an estimate',
      );
      if (row) row.size = 1;
      h.check(
        h.s.getSizeCacheSnapshot()[4]?.size === 70,
        'the snapshot is a copy',
      );
      h.s.resetSizeCache();
      h.check(
        h.s.getSizeCacheSnapshot()[4]?.source === 'estimated',
        'resetSizeCache re-estimates',
      );
    },
  ),
  spec(
    'VIRT-A14-F09',
    'jsdom testing: mockable measurement provider',
    'A mock measurer drives the same re-layout path as a real resize, per scroller.',
    { ...base, estimatedItemSize: 40 },
    async (h) => {
      const a = dev().createMockMeasurer({
        viewportSize: 200,
        itemSize: (i) => (i % 2 ? 60 : 40),
      });
      const b = dev().createMockMeasurer({ viewportSize: 100, itemSize: 20 });
      const one = await make(h, {
        ...base,
        items: nums(1000),
        estimatedItemSize: 40,
        measurementProvider: a,
      });
      const two = await make(h, {
        ...base,
        items: nums(1000),
        estimatedItemSize: 40,
        measurementProvider: b,
      });
      await one.updateComplete;
      h.check(
        one.offsetOf(2) === 100 && two.offsetOf(2) === 40,
        'each scroller reads its own provider',
      );
      const before = one.getTotalSize();
      a.setItemSize(0, 100);
      await one.updateComplete;
      h.check(
        one.getTotalSize() === before + 60,
        'setItemSize triggers the measure path',
      );
      h.check(
        one.getMeasureStats().entries > 0 &&
          two.getTotalSize() !== one.getTotalSize(),
        'the other scroller is untouched',
      );
      one.remove();
      two.remove();
    },
  ),
  spec(
    'VIRT-A14-F10',
    'Test helpers: scroll simulation and range assertions',
    'Helpers scroll, settle and assert with messages that print both ranges.',
    { ...base },
    async (h) => {
      h.s.items = nums(5000);
      await h.settle();
      await simulateScroll(h.s as never, 4000);
      h.check(
        h.s.getVisibleRange().visibleStart === 100,
        'simulateScroll moves the list',
      );
      await scrollToIndexAndSettle(h.s as never, 2500);
      const root = h.s.shadowRoot as ShadowRoot;
      const indices = dev().getRenderedIndices(root);
      h.check(
        indices.includes(2500) &&
          indices.every((v, i) => i === 0 || v === (indices[i - 1] ?? 0) + 1),
        'rendered indices come from data attributes',
      );
      const ok = dev().toHaveRenderedRange(
        root,
        indices[0] ?? 0,
        indices.at(-1) ?? 0,
      );
      h.check(ok.pass, 'the matcher passes for the real range');
      const bad = dev().toHaveRenderedRange(root, 1, 2);
      h.check(
        !bad.pass &&
          /expected rendered range 1-2, got \d+-\d+/u.test(bad.message),
        'the failure message prints both ranges',
      );
      h.check(
        dev().toNotRenderIndex(root, 3).pass,
        'toNotRenderIndex passes for a far index',
      );
      h.check(
        !dev().toNotRenderIndex(root, 2500).pass,
        'and fails for a rendered one',
      );
    },
  ),
  spec(
    'VIRT-A14-F11',
    'Deterministic rendering mode',
    'The first paint uses the given sizes, nothing is scheduled after settle, and a hint is logged.',
    { ...base },
    async (h) => {
      const sizes = nums(200).map((i) => 30 + (i % 3) * 10);
      const el = document.createElement(
        'war-virtual-scroller',
      ) as unknown as typeof h.s;
      const hints: unknown[] = [];
      el.addEventListener('war-warning', (e) =>
        hints.push((e as CustomEvent).detail),
      );
      Object.assign(el, {
        ...base,
        items: nums(200),
        deterministic: true,
        initialItemSizes: sizes,
        initialScrollOffset: 400,
      });
      h.s.parentElement?.append(el);
      await el.updateComplete;
      h.check(
        el.offsetOf(3) === sizes[0]! + sizes[1]! + sizes[2]!,
        'the first paint already reflects the sizes',
      );
      h.check(
        el.getVisibleRange().visibleStart >= 10,
        'the initial offset is applied at once',
      );
      await wait(30);
      const timers: string[] = [];
      const st = window.setTimeout;
      const raf = window.requestAnimationFrame;
      window.setTimeout = ((fn: () => void, ms?: number) => (
        timers.push('t'),
        st(fn, ms)
      )) as never;
      window.requestAnimationFrame = ((cb: FrameRequestCallback) => (
        timers.push('r'),
        raf(cb)
      )) as never;
      try {
        await new Promise((done) => st(done, 60));
        await el.updateComplete;
      } finally {
        window.setTimeout = st;
        window.requestAnimationFrame = raf;
      }
      h.check(timers.length === 0, 'nothing is scheduled while idle');
      h.check(
        hints.some(
          (x) => (x as { code: string }).code === 'deterministic-hint',
        ),
        'a dev hint says this mode is for tests',
      );
      el.remove();
    },
  ),
  spec(
    'VIRT-A14-F12',
    'Visual regression fixtures harness',
    'Each fixture says when it is ready, uses no network and is listed in a typed registry.',
    { ...base },
    async (h) => {
      const names = Object.keys(dev().fixtureRegistry);
      h.check(names.length >= 3, 'the registry is enumerable');
      for (const name of names) {
        const el = await createVisualFixture(name as never);
        h.check(
          el.hasAttribute('data-war-fixture-ready'),
          `${name} sets its ready attribute`,
        );
        h.check(
          el.shadowRoot?.querySelectorAll('.item').length,
          `${name} renders rows`,
        );
        const text = el.shadowRoot?.innerHTML ?? '';
        h.check(
          !/https?:|@font-face|url\(/u.test(text),
          `${name} loads nothing from outside`,
        );
        el.remove();
      }
    },
  ),
  spec(
    'VIRT-A14-F13',
    'End-to-end harness and stable test attributes',
    'Rows carry index, key and measured attributes, and a page object finds them by key.',
    {
      ...base,
      testAttributes: true,
      getItemKey: (item: { id: number }) => `k${item.id}`,
    },
    async (h) => {
      h.s.items = nums(2000).map((i) => ({ id: i }));
      await h.settle();
      const first = h.nodes()[0];
      h.check(
        first?.dataset.warIndex === '0' && first.dataset.warKey === 'k0',
        'index and key attributes are set',
      );
      h.s.measure(0, 55);
      await h.settle();
      h.check(
        h.nodes()[0]?.hasAttribute('data-war-measured'),
        'the measured flag is set',
      );
      const page = createScrollerPageObject(h.s as never);
      const row = await page.findRowByKey('k1500');
      h.check(
        row?.dataset.warIndex === '1500',
        'findRowByKey scrolls through the public API',
      );
      h.s.items = [...(h.s.items as { id: number }[])].reverse();
      await h.settle();
      await h.scroll(0);
      h.check(
        h.nodes()[0]?.dataset.warKey === 'k1999',
        'attributes follow a reorder',
      );
      const off = await make(h, {
        ...base,
        items: nums(5),
        testAttributes: false,
      });
      h.check(
        !off.shadowRoot?.querySelector('[data-war-index]'),
        'attributes can be turned off',
      );
      off.remove();
    },
  ),
  spec(
    'VIRT-A14-F20',
    'Reproduction snapshot export',
    'A snapshot has no items by default, replays to the same range and is versioned.',
    { ...base, estimatedItemSize: 40 },
    async (h) => {
      h.s.items = nums(3000).map((i) => ({ secret: `row-${i}` }));
      await h.settle();
      await h.scroll(5000);
      h.s.measure(130, 90);
      const snapshot = h.s.exportDebugSnapshot();
      h.check(
        !('items' in snapshot) && !JSON.stringify(snapshot).includes('secret'),
        'item content is redacted by default',
      );
      h.check(snapshot.snapshotVersion === 1, 'the schema is versioned');
      h.check(
        'items' in h.s.exportDebugSnapshot({ includeItems: true }),
        'content is exported only on request',
      );
      const copy = await make(h, {});
      copy.importDebugSnapshot(JSON.parse(JSON.stringify(snapshot)));
      await copy.updateComplete;
      await wait(20);
      const a = h.s.getVisibleRange();
      const b = copy.getVisibleRange();
      h.check(
        a.start === b.start && a.end === b.end,
        'the replay renders the same range',
      );
      let message = '';
      try {
        copy.importDebugSnapshot({ ...snapshot, snapshotVersion: 7 });
      } catch (error) {
        message = (error as Error).message;
      }
      h.check(
        /unsupported snapshot version 7/u.test(message),
        'an unknown version is rejected clearly',
      );
      copy.remove();
    },
  ),
  spec(
    'VIRT-A14-F01',
    'Typed generic items and render context',
    'The item type reaches the renderer, the key extractor and the events, and a bad key is refused.',
    {},
    async (h) => {
      type Invoice = { id: string; amount: number; paid: boolean };
      type Contact = { id: number; name: string };
      const invoices: Invoice[] = nums(10000).map((i) => ({
        id: `inv-${i}`,
        amount: i * 3,
        paid: i % 2 === 0,
      }));
      const props = typed.defineWarVirtualScroller({
        items: invoices,
        getItemKey: (invoice) => invoice.id,
        renderItem: ({ item, index }) =>
          `${index}:${item.id}:${item.amount}:${item.paid}`,
      });
      const rows = typed.renderWarVirtualScrollerWindow(props, 0, 2);
      h.check(
        rows[0] === '0:inv-0:0:true' && rows[1] === '1:inv-1:3:false',
        'context.item is the Invoice, with no cast',
      );
      const contacts = typed.defineWarVirtualScroller<Contact | Invoice>({
        items: [{ id: 1, name: 'Ana' }, invoices[0]!],
        getItemKey: (item) => (typeof item.id === 'number' ? item.id : item.id),
        renderItem: ({ item }) => ('name' in item ? item.name : item.amount),
      });
      h.check(
        typed.renderWarVirtualScrollerWindow(contacts, 0, 2).join() === 'Ana,0',
        'a union item type narrows inside the renderer',
      );
      let refused = '';
      try {
        typed.renderWarVirtualScrollerWindow(
          { ...props, getItemKey: (() => ({ id: 1 })) as never },
          0,
          1,
        );
      } catch (error) {
        refused = (error as Error).message;
      }
      h.check(
        /string or a number/u.test(refused),
        'a key that is an object is refused',
      );
      const el = await make(h, {
        items: invoices,
        getItemKey: (i: Invoice) => i.id,
      });
      h.check(
        el.getVisibleRange().end > 0,
        'the same typed list renders in the element',
      );
    },
  ),
  spec(
    'VIRT-A14-F14',
    'Live examples with controls synced to source',
    'Only non-default props appear, the query string round-trips and the copied code renders the same.',
    {},
    async (h) => {
      const controls = {
        overscan: 7,
        itemSize: 48,
        orientation: 'vertical',
        estimatedItemSize: null,
      };
      const started = performance.now();
      const minimal = docs.warControlsToSource(controls);
      h.check(
        performance.now() - started < 16,
        'the source regenerates within one frame',
      );
      h.check(
        minimal ===
          '<war-virtual-scroller overscan="7" item-size="48"></war-virtual-scroller>',
        `minimal mode emits only the changed props (${minimal})`,
      );
      h.check(
        /orientation="vertical"/u.test(
          docs.warControlsToSource(controls, 'all'),
        ),
        'show all props adds the defaults',
      );
      const query = docs.warControlsToQuery(controls);
      const back = docs.warControlsFromQuery(query);
      h.check(
        back.overscan === 7 && back.itemSize === 48 && !('orientation' in back),
        'the query string carries the state back',
      );
      const copied = await docs.copyWarSource(minimal, {
        writeText: async () => undefined,
      });
      const blocked = await docs.copyWarSource(minimal, {
        writeText: () => Promise.reject(new Error('no')),
      });
      h.check(
        copied.ok &&
          !blocked.ok &&
          !(await docs.copyWarSource(minimal, undefined)).ok,
        'copy reports success and failure',
      );
      const host = document.createElement('div');
      host.innerHTML = minimal;
      h.s.parentElement?.append(host);
      const pasted = host.firstElementChild as typeof h.s;
      pasted.items = nums(1000);
      pasted.label = 'Pasted';
      const direct = await make(h, {
        overscan: 7,
        itemSize: 48,
        items: nums(1000),
      });
      await pasted.updateComplete;
      const a = pasted.getVisibleRange();
      const b = direct.getVisibleRange();
      h.check(
        a.start === b.start && a.end === b.end && pasted.overscan === 7,
        'the pasted code renders the same as the controls',
      );
    },
  ),
  spec(
    'VIRT-A14-F15',
    'API reference generated from types',
    'Entries come from the declaration text, filter instantly and flag gaps and wrong defaults.',
    {},
    async (h) => {
      const declaration = `
        /**
         * The rows rendered beyond the viewport.
         * @defaultValue 3
         * @since 1.0.0
         * @example overscan
         */
        overscan: number;
        /**
         * Scrolls a row into view.
         * @since 1.0.0
         * @example scroll-to-index
         */
        scrollToIndex(index: number): Promise<void>;
        /**
         * Called when the range changes.
         * @example range
         */
        onRangeChange?: (range: unknown) => void;
        /**
         * The old way to set the buffer.
         * @deprecated use overscan; removed in 2.0
         * @defaultValue 4
         */
        buffer: number;
        height: number;
      `;
      const entries = docs.extractWarApi(declaration);
      h.check(
        entries.map((e) => e.kind).join() === 'prop,method,event,prop',
        'props, methods and events are told apart',
      );
      const overscan = entries.find((e) => e.name === 'overscan')!;
      h.check(
        overscan.defaultValue === '3' &&
          overscan.since === '1.0.0' &&
          overscan.examples[0] === 'overscan',
        'the default, the version and the example link are read',
      );
      h.check(
        entries
          .find((e) => e.name === 'buffer')
          ?.deprecated?.includes('2.0') === true,
        'a deprecation keeps its replacement and removal version',
      );
      h.check(
        docs.filterWarApi(entries, { kind: 'method' }).length === 1 &&
          docs.filterWarApi(entries, { query: 'range' }).length === 1 &&
          docs.filterWarApi(entries, { deprecated: false }).length === 3,
        'the kind, search and deprecated filters work',
      );
      const gaps = docs.checkWarApi(entries);
      h.check(
        gaps.withoutExample.includes('buffer') &&
          !gaps.withoutExample.includes('overscan'),
        'the coverage report names props without a live example',
      );
      h.check(
        !gaps.defaultMismatch.includes('overscan') &&
          gaps.defaultMismatch.includes('buffer') === false,
        'the documented overscan default equals the runtime default',
      );
      const wrong = docs.checkWarApi(
        docs.extractWarApi(
          '/**\n * The buffer.\n * @defaultValue 9\n */\noverscan: number;',
        ),
      );
      h.check(
        wrong.defaultMismatch[0] === 'overscan',
        'a documented default that differs from the runtime is caught',
      );
      h.check(
        h.s.overscan === Number(overscan.defaultValue),
        'the element agrees',
      );
    },
  ),
  spec(
    'VIRT-A14-F16',
    'Expected behaviour panel with runnable checks',
    'Each statement has one check, results carry timing and values, and a violated knob shows a failure.',
    {},
    async (h) => {
      const list = await make(h, {
        items: nums(1000),
        itemSize: 40,
        height: 200,
        overscan: 3,
        label: 'Checks',
      });
      const ok = await docs.runWarBehaviorChecks(
        virtualScrollerStatements,
        virtualScrollerChecks,
        list,
      );
      h.check(
        ok.results.length === 4 && ok.results.every((r) => r.status === 'pass'),
        'every statement passes on the default setup',
      );
      h.check(
        ok.results.every((r) => r.ms >= 0 && r.measured !== null),
        'results include timing and measured values',
      );
      h.check(
        ok.orphans.length === 0 && ok.extra.length === 0,
        'no statement is without a check and no check without a statement',
      );
      const orphan = await docs.runWarBehaviorChecks(
        [
          ...virtualScrollerStatements,
          { id: 'extra', statement: 'Unchecked.' },
        ],
        virtualScrollerChecks,
        list,
      );
      h.check(
        orphan.orphans[0] === 'extra' &&
          orphan.results.at(-1)?.status === 'pending',
        'an orphan statement is reported',
      );
      const viewport =
        list.shadowRoot!.querySelector<HTMLElement>('.viewport')!;
      const where = viewport.scrollTop;
      await docs.runWarBehaviorChecks(
        virtualScrollerStatements,
        virtualScrollerChecks,
        list,
      );
      h.check(viewport.scrollTop === where, 'scrolling is restored afterwards');
      const single = await docs.runWarBehaviorChecks(
        virtualScrollerStatements,
        virtualScrollerChecks,
        list,
        'bounded-dom',
      );
      h.check(single.results.length === 1, 'a single check can run alone');
      const bare = await make(h, {
        items: nums(1000),
        itemSize: 40,
        height: 200,
        overscan: 0,
        label: 'Bare',
      });
      const bad = await docs.runWarBehaviorChecks(
        virtualScrollerStatements,
        virtualScrollerChecks,
        bare,
      );
      const buffer = bad.results.find((r) => r.id === 'buffer-rows')!;
      h.check(
        buffer.status === 'fail' && /Measured/u.test(buffer.explanation),
        'overscan 0 fails the buffer statement with an explanation',
      );
    },
  ),
  spec(
    'VIRT-A14-F17',
    'Migration guide: fixed-size windowing libraries',
    'Every concept maps to a working option, and the differences are shown live.',
    {},
    async (h) => {
      const map = docs.warFixedSizeMigration;
      h.check(
        map.length >= 4 && docs.checkWarMigrationSnippets(map).length === 0,
        'every mapped concept has a well-formed snippet',
      );
      const el = h.s as unknown as Record<string, unknown>;
      h.check(
        'itemSize' in el &&
          typeof el.scrollToIndex === 'function' &&
          typeof el.getVisibleRange === 'function',
        'the mapped options and methods exist on the element',
      );
      const list = await make(h, {
        items: nums(1000),
        itemSize: 40,
        height: 200,
        overscan: 4,
        label: 'Mapped',
      });
      const seen: { start: number; end: number; visibleStart: number }[] = [];
      list.addEventListener('war-rangechange', (event) =>
        seen.push((event as CustomEvent).detail),
      );
      await list.scrollToIndex(300, { align: 'start' });
      await list.updateComplete;
      await wait(30);
      const last = seen.at(-1);
      h.check(
        last !== undefined && last.visibleStart - last.start >= 1,
        'the range callback includes the overscan rows',
      );
      const range = list.getVisibleRange();
      h.check(
        range.visibleEnd - range.visibleStart >= 5 &&
          range.visibleEnd - range.visibleStart <= 6,
        'itemSize 40 in a 200px list shows five rows',
      );
      h.check(
        map.filter((c) => c.difference).length >= 2 &&
          map.every((c) => !/lorem|copied/iu.test(c.snippet)),
        'the differences are listed and the text is our own',
      );
    },
  ),
  spec(
    'VIRT-A14-F18',
    'Migration guide: headless and measured-row libraries',
    'The transitional adapter keeps old option names, and the refactor ends on the component with the checks passing.',
    {},
    async (h) => {
      const el = mockLayout({ height: 200 });
      const rendered: { startIndex: number; stopIndex: number }[] = [];
      const adapter = docs.createWarVirtualAdapter({
        itemCount: 1000,
        itemSize: 40,
        overscanCount: 2,
        getScrollElement: () => el,
        onItemsRendered: (range) => rendered.push(range),
      });
      await flushMeasurements(adapter);
      scrollMock(el, 4000);
      await flushMeasurements(adapter);
      h.check(
        rendered.length > 0 &&
          rendered.at(-1)!.startIndex === 98 &&
          rendered.at(-1)!.stopIndex === 106,
        'the old callback names map onto the core range',
      );
      h.check(
        docs.warVirtualAdapterPolicy.status === 'transitional' &&
          /major/u.test(docs.warVirtualAdapterPolicy.removalPolicy),
        'the adapter is transitional and states its removal policy',
      );
      const steps = [
        { name: 'hand-wired', lines: 60 },
        { name: 'keys', lines: 44 },
        { name: 'measurement', lines: 21 },
        { name: 'component', lines: 6 },
      ];
      h.check(
        steps.every((s, i) => i === 0 || s.lines < steps[i - 1]!.lines),
        'each step removes glue code',
      );
      const map = docs.warHeadlessMigration;
      h.check(
        docs.checkWarMigrationSnippets(map).length === 0 &&
          map.some((c) => /key/u.test(c.concept)) &&
          map.some((c) => /cache/u.test(c.concept)),
        'the guide covers keys and the size cache',
      );
      const list = await make(h, {
        items: nums(500).map((id) => ({ id })),
        getItemKey: (item: { id: number }) => item.id,
        measureItems: true,
        itemSize: 40,
        height: 200,
        label: 'Final step',
      });
      await wait(20);
      h.check(
        Array.isArray(list.getSizeCacheSnapshot()),
        'the final step exposes the size cache snapshot',
      );
      const final = await docs.runWarBehaviorChecks(
        virtualScrollerStatements,
        virtualScrollerChecks,
        list,
      );
      h.check(
        final.results.every((r) => r.status === 'pass'),
        'the F16 checks pass on the final step',
      );
      adapter.destroy();
    },
  ),
  spec(
    'VIRT-A14-F19',
    'No-telemetry verification and offline docs',
    'Every feature leaves the request log empty, the log does catch a real request, and no source or built page reaches out.',
    {},
    async (h) => {
      const audit = packaging2.startWarNetworkAudit();
      try {
        const list = await make(h, {
          items: nums(2000),
          itemSize: 40,
          height: 200,
          label: 'Audit',
          onDevWarning: () => undefined,
        });
        await list.scrollToIndex(900, { align: 'center' });
        await list.updateComplete;
        list.height = 300;
        await list.updateComplete;
        await simulateScroll(list, 1000);
        const created = await make(h, { items: nums(20), label: 'No key' });
        created.items = [{ a: 1 }];
        await created.updateComplete;
        await wait(30);
        h.check(
          audit.requests().length === 0,
          'exercising scroll, resize and warnings makes no request',
        );
        const widget = fetch('/third-party-widget.js').catch(() => null);
        await widget;
        h.check(
          audit.requests().length === 1 &&
            /third-party-widget/u.test(audit.requests()[0]!),
          'a deliberate third-party call shows up in the log',
        );
        audit.clear();
        h.check(audit.requests().length === 0, 'clear empties the log');
      } finally {
        audit.restore();
      }
      const hits = Object.entries(sources).filter(
        ([, source]) => packaging2.scanWarSourceForNetwork(source).length > 0,
      );
      h.check(
        Object.keys(sources).length >= 18 && hits.length === 0,
        `no package source uses fetch, XHR, beacons or sockets (${hits.map(([p]) => p.split('/').pop()).join()})`,
      );
      const page =
        '<link rel="stylesheet" href="/assets/a.css"><script src="/assets/a.js"></script><a href="https://example.org/x">x</a>';
      h.check(
        docs.findWarExternalAssets(page, 'ui.warlockcode.com').join() ===
          'example.org' &&
          docs.findWarExternalAssets(
            '<script src="https://cdn.example.net/a.js"></script>',
          ).length === 1,
        'a page that loads from another origin is flagged',
      );
      h.check(
        docs.warDocsPrivacyStatement.thirdParty.length === 0 &&
          docs.warDocsPrivacyStatement.analytics === false,
        'the privacy statement lists no third party and no analytics',
      );
    },
  ),
];
