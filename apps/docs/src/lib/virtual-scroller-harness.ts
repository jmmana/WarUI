import type { WarVirtualScroller } from '@warlockcode/warui';

/** What a spec can do with the real element. */
export interface VirtualScrollerHarness {
  s: WarVirtualScroller;
  log(text: unknown): void;
  check(condition: unknown, message: string): void;
  settle(): Promise<void>;
  /**
   * Settles until the condition holds, and fails with the message if it never
   * does. Use it instead of a fixed delay: a busy machine is late, not wrong.
   */
  until(condition: () => unknown, message: string): Promise<void>;
  /** Scrolls the viewport and lets the element react. */
  scroll(offset: number): Promise<void>;
  viewport(): HTMLElement;
  nodes(): HTMLElement[];
  indices(): number[];
  /** Another scroller next to the first one. */
  fresh(props?: Record<string, unknown>): Promise<WarVirtualScroller>;
  key(key: string, init?: KeyboardEventInit): Promise<void>;
  events(type: string): CustomEvent[];
}

/** One planned feature as data: its text, its setup and its check. */
export interface VirtualScrollerSpec {
  id: string;
  title: string;
  description: string;
  props: Record<string, unknown>;
  code: string;
  run(h: VirtualScrollerHarness): Promise<void> | void;
}

/** Defines a spec; the code sample is the setup and the check source. */
export function virtualScrollerSpec(
  id: string,
  title: string,
  description: string,
  props: Record<string, unknown>,
  run: VirtualScrollerSpec['run'],
): VirtualScrollerSpec {
  const body = run
    .toString()
    .replace(/^[^{]*\{\n?/u, '')
    .replace(/\}\s*$/u, '')
    .replace(/^ {4}/gmu, '');
  return {
    id,
    title,
    description,
    props,
    code: `Object.assign(s, ${JSON.stringify(props)});\n${body}`.trim(),
    run,
  };
}

/** Builds the harness for an element that already has its spec props. */
export function createVirtualScrollerHarness(
  s: WarVirtualScroller,
  log: (text: unknown) => void,
): VirtualScrollerHarness {
  const seen: CustomEvent[] = [];
  for (const type of [
    'war-rangechange',
    'war-scroll',
    'war-measure',
    'war-anchoradjust',
    'war-scrollcomplete',
    'war-warning',
    'war-columnschange',
    'war-layoutchange',
    'war-bottomchange',
    'war-startreached',
    'war-innerevict',
    'war-measurebatch',
    'war-invalidate',
    'war-stickchange',
    'war-anchorchange',
    'war-restore',
    'war-totalsizechange',
    'war-scrollrequeststart',
    'war-scrollrequestend',
    'war-scrollcorrection',
    'war-keynotfound',
    'war-ready',
    'war-jumpcontrolchange',
    'war-unreadchange',
    'war-followchange',
    'war-requeststart',
    'war-requestend',
    'war-requestcancelled',
    'war-rangefailed',
    'war-blockevicted',
    'war-cacheinvalidated',
    'war-thresholdreached',
    'war-loadmore',
    'war-loadmorebefore',
    'war-iteratordone',
    'war-reset',
    'war-activegroupchange',
    'war-groupschange',
    'war-grouptoggle',
    'war-collapsedgroupschange',
    'war-stickyprogress',
    'war-stickystackchange',
    'war-nodetoggle',
    'war-childrenfailed',
    'war-indexselect',
    'war-pagechanged',
    'war-sourceerror',
    'war-selectionchange',
    'war-beforeselectionchange',
    'war-selectionblocked',
    'war-focuschange',
    'war-beforefocus',
    'war-missingkeys',
    'war-dragstart',
    'war-reorder',
    'war-beforereorder',
    'war-reordercancel',
    'war-transfer',
    'war-transferred',
    'war-contextmenu',
    'war-swipeaction',
    'war-refreshstart',
    'war-refreshend',
    'war-refresherror',
    'war-autoscroll',
    'war-announce',
    'war-activeindexchange',
    'war-totalcountresolved',
    'war-focusrecovered',
    'war-fallbackchange',
    'war-beforeprint',
    'war-afterprint',
    'war-motionchange',
    'war-activecellchange',
    'war-dirchange',
    'war-restored',
    'war-i18nwarning',
    'war-themechange',
    'war-densitychange',
    'war-stylewarning',
    'war-scrollbarfallback',
    'war-retry',
    'war-layoutviolation',
    'war-scrollend',
    'war-sizechange',
    'war-itemrecycled',
    'war-metricssample',
    'war-scrollparentresolved',
    'war-scrolltargetchange',
    'war-resize',
    'war-visibilitychange',
    'war-reachend',
    'war-orientationchange',
    'war-breakpointchange',
    'war-dprchange',
    'war-statictruncate',
    'war-hydrated',
    'war-fallback',
    'war-devwarning',
  ])
    s.addEventListener(type, (event) => seen.push(event as CustomEvent));
  const settle = async () => {
    await new Promise((done) => setTimeout(done, 0));
    await s.updateComplete;
  };
  const viewport = () =>
    s.shadowRoot?.querySelector('.viewport') as HTMLElement;
  const nodes = () => [
    ...(s.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? []),
  ];
  return {
    s,
    log,
    check(condition, message) {
      if (!condition) throw new Error(message);
    },
    settle,
    async until(condition, message) {
      const deadline = Date.now() + 10_000;
      for (;;) {
        await settle();
        if (condition()) return;
        if (Date.now() > deadline) throw new Error(message);
        await new Promise((done) => setTimeout(done, 5));
      }
    },
    async scroll(offset) {
      const el = viewport();
      if (s.orientation === 'horizontal') el.scrollLeft = offset;
      else el.scrollTop = offset;
      el.dispatchEvent(new Event('scroll'));
      await settle();
    },
    viewport,
    nodes,
    indices: () => nodes().map((node) => Number(node.dataset.index)),
    async fresh(props = {}) {
      const other = s.ownerDocument.createElement(
        'war-virtual-scroller',
      ) as unknown as WarVirtualScroller;
      Object.assign(other, props);
      s.parentElement?.append(other);
      await other.updateComplete;
      return other;
    },
    async key(key, init = {}) {
      viewport().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
      );
      await settle();
    },
    events: (type) => seen.filter((event) => event.type === `war-${type}`),
  };
}

/** Applies a spec to an element, runs it and returns the failure, if any. */
export async function runVirtualScrollerSpec(
  spec: VirtualScrollerSpec,
  s: WarVirtualScroller,
  log: (text: unknown) => void = () => undefined,
): Promise<string | null> {
  Object.assign(s, spec.props);
  await s.updateComplete;
  try {
    await spec.run(createVirtualScrollerHarness(s, log));
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}
