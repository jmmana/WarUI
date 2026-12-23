import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  setTooltipReliability,
  setTooltipFeature,
  applyTooltipReliabilityReset,
  getTooltipMetrics,
  tooltipReferenceStates,
  getTooltipReplay,
} from './tooltip-reliability.js';
import { WarTooltip } from './war-tooltip.js';
// Spanish is an explicit import: the tooltip texts in `es`.
import './locales/es.js';

vi.mock('@floating-ui/dom', () => ({
  autoUpdate: (_reference: unknown, _panel: unknown, refresh: () => void) => {
    refresh();
    return () => undefined;
  },
  computePosition: (
    reference: { getBoundingClientRect(): DOMRect },
    _panel: HTMLElement,
    options: { placement: string },
  ) => {
    const { x, y } = reference.getBoundingClientRect();
    return Promise.resolve({
      x,
      y,
      placement: options.placement,
      middlewareData: {},
    });
  },
  flip: () => ({ name: 'flip' }),
  offset: () => ({ name: 'offset' }),
  shift: () => ({ name: 'shift' }),
  size: () => ({ name: 'size' }),
  platform: {},
}));

/** Hand-driven clock: timers and frames only run when the test says so. */
function fakeClock(start = 0) {
  let time = start;
  let next = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  const frames = new Map<number, () => void>();
  return {
    now: () => time,
    setTimeout(run: () => void, delay: number) {
      timers.set(++next, { at: time + delay, run });
      return next;
    },
    clearTimeout: (handle: unknown) => void timers.delete(handle as number),
    frame(run: () => void) {
      frames.set(++next, run);
      return next;
    },
    cancelFrame: (handle: unknown) => void frames.delete(handle as number),
    advance(ms: number) {
      time += ms;
      for (const [id, timer] of [...timers])
        if (timer.at <= time) {
          timers.delete(id);
          timer.run();
        }
    },
    runFrame() {
      const due = [...frames.values()];
      frames.clear();
      for (const run of due) run();
    },
    get frames() {
      return frames.size;
    },
    get timers() {
      return timers.size;
    },
  };
}

type Clock = ReturnType<typeof fakeClock>;

class FakeObserver {
  static created: FakeObserver[] = [];
  observed = new Set<Element>();
  constructor(readonly callback: (entries: unknown[]) => void) {
    FakeObserver.created.push(this);
  }
  observe(element: Element) {
    this.observed.add(element);
  }
  unobserve(element: Element) {
    this.observed.delete(element);
  }
  disconnect() {
    this.observed.clear();
  }
}

async function add(
  options: Partial<WarTooltip> = {},
  mount: HTMLElement = document.body,
) {
  const tip = new WarTooltip();
  const trigger = document.createElement('button');
  trigger.textContent = 'Report options';
  tip.append(trigger);
  Object.assign(tip, { content: 'Read the report', openDelay: 0 }, options);
  mount.append(tip);
  await tip.updateComplete;
  return { tip, trigger, panel: panelOf(tip) };
}

const panelOf = (tip: WarTooltip) =>
  tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
const part = (tip: WarTooltip, name: string) =>
  tip.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`);
const status = (tip: WarTooltip) =>
  tip.shadowRoot!.querySelector<HTMLElement>('[data-state]')!.textContent;
const alert = (tip: WarTooltip) =>
  tip.shadowRoot!.querySelector<HTMLElement>('[data-error]')!;
const described = (target: HTMLElement) =>
  document.getElementById(
    target.getAttribute('aria-describedby')!.split(' ').at(-1)!,
  )!.textContent;

async function settle(tip: WarTooltip) {
  await tip.updateComplete;
  await Promise.resolve();
  await tip.updateComplete;
}

async function flush(tip: WarTooltip, clock: Clock) {
  clock.runFrame();
  await settle(tip);
}

function points(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    x: i / (count - 1),
    y: ((i * 7919) % 100) / 100,
    label: `p${i}`,
  }));
}

/** A chart tooltip whose trigger is a 1000 by 100 pixel surface. */
async function chart(options: Partial<WarTooltip>) {
  const stage = document.createElement('div');
  stage.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 100 });
  const tip = new WarTooltip();
  Object.assign(tip, { pattern: 'chart', openDelay: 0 }, options);
  tip.append(stage);
  document.body.append(tip);
  await tip.updateComplete;
  const send = (type: string, x: number, y: number) =>
    stage.dispatchEvent(
      new PointerEvent(type, {
        clientX: x,
        clientY: y,
        pointerType: 'mouse',
        bubbles: true,
      }),
    );
  const hover = async (x: number, y = 50) => {
    send('pointerover', x, y);
    send('pointermove', x, y);
    await settle(tip);
    return tip.getState().content;
  };
  return { tip, stage, hover };
}

beforeEach(() => {
  FakeObserver.created = [];
});

afterEach(() => {
  document.body.replaceChildren();
  applyTooltipReliabilityReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (document as { hidden?: boolean }).hidden;
});

// ---- F01 -----------------------------------------------------------------

test('TOOL-A11-F01: updates are batched into one render per frame', async () => {
  const clock = fakeClock();
  const { tip } = await add({ clock });
  const before = tip.diagnostics();
  for (let i = 0; i < 100; i++) tip.updateData({ content: `Row ${i}` });
  expect(clock.frames).toBe(1);
  await settle(tip);
  expect(tip.getState().content).toBe('Read the report');
  await flush(tip, clock);
  const after = tip.diagnostics();
  expect(tip.getState().content).toBe('Row 99');
  expect(after.batches - before.batches).toBe(1);
  expect(after.renders - before.renders).toBe(1);
  expect(after.coalesced).toBe(99);
});

test('TOOL-A11-F01: layout reads do not grow with the number of updates', async () => {
  const clock = fakeClock();
  const { tip, trigger } = await add({ clock });
  const reads = vi.spyOn(trigger, 'getBoundingClientRect');
  tip.updateData({ content: 'One' });
  await flush(tip, clock);
  const single = reads.mock.calls.length;
  reads.mockClear();
  for (let i = 0; i < 50; i++) tip.updateData({ content: `Row ${i}` });
  await flush(tip, clock);
  expect(reads.mock.calls.length).toBeLessThanOrEqual(single);
});

test('TOOL-A11-F01: the budget has a documented default and flags slow renders', async () => {
  const clock = fakeClock();
  const slow = vi.fn(() => {
    clock.advance(30);
    return 'Slow text';
  });
  const { tip } = await add({ clock, perf: true, content: '' });
  expect(tip.renderBudget).toBe(16);
  tip.renderer = slow;
  await settle(tip);
  const perf = tip.diagnostics().perf;
  expect(perf).toMatchObject({ enabled: true, budget: 16, worstMs: 30 });
  expect(perf.overBudget).toBe(1);
  expect(tip.diagnostics().warnings).toContain(
    '1 render(s) exceeded the 16 ms budget',
  );
});

test('TOOL-A11-F01: errors are announced without waiting for a frame', async () => {
  const clock = fakeClock();
  const { tip } = await add({
    clock,
    renderer: () => {
      throw new Error('boom');
    },
  });
  await settle(tip);
  expect(alert(tip).getAttribute('role')).toBe('alert');
  expect(alert(tip).textContent).toContain('last good view');
  expect(clock.frames).toBe(0);
});

// ---- F02 -----------------------------------------------------------------

test('TOOL-A11-F02: a large data set is capped and still answers lookups', async () => {
  const { tip, hover } = await chart({
    chartPoints: points(20000),
    maxPoints: 200,
  });
  const summary = tip.getState().summary!;
  expect(summary).toMatchObject({ total: 20000, shown: 200, method: 'stride' });
  expect(await hover(500)).toMatch(/^p\d+$/);
});

test('TOOL-A11-F02: summaries are marked and available as text', async () => {
  const { tip, stage } = await chart({
    chartPoints: points(1000),
    maxPoints: 100,
  });
  expect(tip.hasAttribute('data-summarised')).toBe(true);
  expect(tip.getState().summary?.hidden).toBe(900);
  expect(described(stage)).toContain(
    'Showing 100 of 1000 points; 900 summarised by stride.',
  );
});

test('TOOL-A11-F02: sampling methods and windowing follow the documented accuracy rules', async () => {
  const data = points(500);
  const head = await chart({
    chartPoints: data,
    maxPoints: 10,
    sampling: 'head',
  });
  expect(Number((await head.hover(0)).slice(1))).toBeLessThan(10);
  expect(Number((await head.hover(1000)).slice(1))).toBeLessThan(10);
  const exact = await chart({ chartPoints: data });
  const windowed = await chart({ chartPoints: data, windowing: true });
  for (const x of [0, 137, 500, 733, 1000])
    expect(await windowed.hover(x, 20)).toBe(await exact.hover(x, 20));
});

test('TOOL-A11-F02: empty, extreme and changing data are handled', async () => {
  const { tip, hover } = await chart({ chartPoints: [] });
  expect(tip.getState().summary).toBeNull();
  tip.chartPoints = [
    { x: Number.NaN, y: 0.5, label: 'nan' },
    { x: 0.5, y: Number.POSITIVE_INFINITY, label: 'inf' },
    { x: 5, y: 0.5, label: 'out' },
    { x: 0.5, y: 0.5, label: 'ok' },
  ];
  await settle(tip);
  expect(tip.getState().summary).toMatchObject({
    total: 4,
    shown: 1,
    invalid: 3,
  });
  expect(await hover(500)).toBe('ok');
  tip.chartPoints = points(3);
  await settle(tip);
  expect(tip.getState().summary).toMatchObject({ total: 3, hidden: 0 });
});

// ---- F03 -----------------------------------------------------------------

test('TOOL-A11-F03: updates reuse the existing elements and skip unchanged values', async () => {
  const clock = fakeClock();
  const { tip, panel } = await add({ clock });
  const text = panel.querySelector('[data-text]');
  expect(tip.updateData({ content: 'Read the report' })).toBe(0);
  expect(tip.updateData({ content: 'Fresh', unit: 'ms' })).toBe(2);
  await flush(tip, clock);
  expect(panelOf(tip)).toBe(panel);
  expect(panel.querySelector('[data-text]')).toBe(text);
  expect(text!.textContent).toBe('Fresh');
});

test('TOOL-A11-F03: animation is optional and follows the motion preference', async () => {
  const clock = fakeClock();
  const { tip, panel } = await add({ clock });
  tip.show();
  await settle(tip);
  tip.updateData({ content: 'Second' });
  await flush(tip, clock);
  const content = panel.querySelector('[data-content]')!;
  expect(content.hasAttribute('data-updated')).toBe(true);
  clock.advance(160);
  expect(content.hasAttribute('data-updated')).toBe(false);
  tip.animateChanges = false;
  tip.updateData({ content: 'Third' });
  await flush(tip, clock);
  expect(content.hasAttribute('data-updated')).toBe(false);
  tip.animateChanges = true;
  vi.stubGlobal('matchMedia', undefined);
  window.matchMedia = () => ({ matches: true }) as MediaQueryList;
  tip.updateData({ content: 'Fourth' });
  await flush(tip, clock);
  expect(content.hasAttribute('data-updated')).toBe(false);
});

test('TOOL-A11-F03: pausing stops work and resuming applies one merged update', async () => {
  const clock = fakeClock();
  const { tip } = await add({ clock });
  tip.pause();
  tip.updateData({ content: 'A' });
  tip.updateData({ content: 'B' });
  expect(clock.frames).toBe(0);
  clock.runFrame();
  await settle(tip);
  expect(tip.getState()).toMatchObject({
    content: 'Read the report',
    paused: true,
  });
  tip.resume();
  expect(clock.frames).toBe(1);
  await flush(tip, clock);
  expect(tip.getState()).toMatchObject({ content: 'B', paused: false });
});

test('TOOL-A11-F03: a hidden tab does no work until it is visible again', async () => {
  const clock = fakeClock();
  const { tip } = await add({ clock });
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    value: true,
  });
  tip.updateData({ content: 'Offscreen' });
  expect(clock.frames).toBe(0);
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    value: false,
  });
  document.dispatchEvent(new Event('visibilitychange'));
  expect(clock.frames).toBe(1);
  await flush(tip, clock);
  expect(tip.getState().content).toBe('Offscreen');
});

// ---- F04 -----------------------------------------------------------------

test('TOOL-A11-F04: no listeners, observers, frames or timers remain after removal', async () => {
  const clock = fakeClock();
  const balance = new Map<string, number>();
  const tracked = new Map<unknown, Set<string>>();
  const signals: AbortSignal[] = [];
  for (const target of [document, window] as EventTarget[]) {
    const add = target.addEventListener.bind(target);
    const remove = target.removeEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation(
      (
        type: string,
        listener: EventListenerOrEventListenerObject | null,
        options?: boolean | AddEventListenerOptions,
      ) => {
        if (typeof options === 'object' && options.signal)
          signals.push(options.signal);
        else {
          balance.set(type, (balance.get(type) ?? 0) + 1);
          tracked.set(listener, (tracked.get(listener) ?? new Set()).add(type));
        }
        add(type, listener, options);
      },
    );
    vi.spyOn(target, 'removeEventListener').mockImplementation(
      (
        type: string,
        listener: EventListenerOrEventListenerObject | null,
        options?: boolean | EventListenerOptions,
      ) => {
        if (tracked.get(listener)?.has(type))
          balance.set(type, (balance.get(type) ?? 0) - 1);
        remove(type, listener, options);
      },
    );
  }
  for (let i = 0; i < 50; i++) {
    const { tip } = await add({ clock, resizeMode: 'container' });
    tip.show();
    tip.updateData({ content: `Cycle ${i}` });
    tip.remove();
  }
  expect([...balance].filter(([, count]) => count !== 0)).toEqual([]);
  expect(signals.length).toBeGreaterThan(0);
  expect(signals.every((signal) => signal.aborted)).toBe(true);
  expect(clock.frames).toBe(0);
  expect(clock.timers).toBe(0);
  expect(getTooltipMetrics().instances).toBe(0);
});

test('TOOL-A11-F04: re-attaching restores a working tooltip', async () => {
  const { tip, trigger } = await add();
  const home = document.createElement('section');
  document.body.append(home);
  for (let i = 0; i < 25; i++) (i % 2 ? document.body : home).append(tip);
  await settle(tip);
  expect(tip.show()).toBe(true);
  expect(tip.getState()).toMatchObject({ open: true, target: trigger });
  expect(getTooltipMetrics().instances).toBe(1);
});

test('TOOL-A11-F04: rapid mounting leaves no registered instances', () => {
  for (let i = 0; i < 300; i++) {
    const tip = new WarTooltip();
    tip.content = 'x';
    document.body.append(tip);
    tip.remove();
  }
  const metrics = getTooltipMetrics();
  expect(metrics.instances).toBe(0);
});

test('TOOL-A11-F04: destroy detaches, frees caches and the element can be reused', async () => {
  const { tip } = await add();
  await tip.loadContent(() => Promise.resolve('Loaded text'));
  expect(tip.getState().content).toBe('Loaded text');
  tip.destroy();
  expect(tip.isConnected).toBe(false);
  document.body.append(tip);
  await settle(tip);
  expect(tip.getState().content).toBe('Read the report');
  expect(await tip.retry()).toBe(false);
});

test('TOOL-A11-F04: a pending request is aborted on removal and focus returns to an external trigger', async () => {
  const outside = document.createElement('button');
  outside.id = 'outside-trigger';
  document.body.append(outside);
  const { tip } = await add({ target: '#outside-trigger', interactive: true });
  let signal: AbortSignal | undefined;
  void tip.loadContent(
    (received) =>
      new Promise<string>(() => {
        signal = received;
      }),
  );
  const inner = document.createElement('button');
  inner.slot = 'actions';
  tip.append(inner);
  tip.show();
  await settle(tip);
  inner.focus();
  tip.destroy();
  expect(signal?.aborted).toBe(true);
  expect(document.activeElement).toBe(outside);
});

// ---- F05 -----------------------------------------------------------------

test('TOOL-A11-F05: start-up cost per instance is measured and shared state stays small', async () => {
  let ticks = 0;
  const clock = { ...fakeClock(), now: () => ticks++ };
  for (let i = 0; i < 200; i++) await add({ clock });
  const metrics = getTooltipMetrics();
  expect(metrics.instances).toBe(200);
  expect(metrics.perInstanceMs).toBeGreaterThan(0);
  expect(metrics.perInstanceMs).toBe(metrics.startupMs / 200);
});

test('TOOL-A11-F05: heavy parts are created when the tooltip becomes visible', async () => {
  const { tip } = await add({ lazyParts: true });
  expect(part(tip, 'image')).toBeNull();
  expect(part(tip, 'more')).toBeNull();
  expect(tip.getState().materialised).toBe(false);
  tip.show();
  await settle(tip);
  expect(part(tip, 'image')).not.toBeNull();
  expect(tip.getState().materialised).toBe(true);
});

test('TOOL-A11-F05: an intersecting trigger creates the heavy parts before any interaction', async () => {
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  window.IntersectionObserver = FakeObserver as never;
  const { tip } = await add({ lazyParts: true });
  const observer = FakeObserver.created.find((o) => o.observed.has(tip))!;
  observer.callback([{ target: tip, isIntersecting: false }]);
  await settle(tip);
  expect(tip.getState().materialised).toBe(false);
  observer.callback([{ target: tip, isIntersecting: true }]);
  await settle(tip);
  expect(tip.getState().materialised).toBe(true);
  expect(observer.observed.size).toBe(0);
});

test('TOOL-A11-F05: hundreds of instances share one observer', async () => {
  window.ResizeObserver = FakeObserver as never;
  const stage = document.createElement('div');
  document.body.append(stage);
  for (let i = 0; i < 200; i++)
    await add({ resizeMode: 'container', minSize: 100 }, stage);
  expect(getTooltipMetrics().observersCreated).toBe(1);
  const created = FakeObserver.created.filter((o) => o.observed.has(stage));
  expect(created).toHaveLength(1);
  expect(created[0]!.observed.size).toBe(1);
  document.body.replaceChildren();
  applyTooltipReliabilityReset();
  for (let i = 0; i < 5; i++)
    await add({ resizeMode: 'container', sharedObservers: false });
  expect(getTooltipMetrics().observersCreated).toBe(5);
});

test('TOOL-A11-F05: lazy parts keep the accessible description intact', async () => {
  const { tip, trigger } = await add({
    lazyParts: true,
    title: 'Export',
    shortcut: 'Ctrl+E',
  });
  expect(tip.getState().materialised).toBe(false);
  expect(described(trigger)).toContain('Export');
  expect(described(trigger)).toContain('Read the report');
  expect(panelOf(tip).getAttribute('role')).toBe('tooltip');
});

// ---- F06 -----------------------------------------------------------------

function extremesLoader() {
  const loader = vi.fn(() =>
    Promise.resolve({
      extremes: (
        list: readonly { x: number; y: number; label: string }[],
        max: number,
      ) => list.slice(0, max),
    }),
  );
  setTooltipFeature('extremes', loader);
  return loader;
}

test('TOOL-A11-F06: rare features load only on first need and only once', async () => {
  const loader = extremesLoader();
  await add({ chartPoints: points(10), maxPoints: 100, sampling: 'extremes' });
  const first = await chart({
    chartPoints: points(500),
    maxPoints: 10,
    sampling: 'extremes',
  });
  const second = await chart({
    chartPoints: points(500),
    maxPoints: 10,
    sampling: 'extremes',
  });
  await settle(first.tip);
  await settle(second.tip);
  expect(loader).toHaveBeenCalledTimes(1);
  expect(first.tip.getState().summary?.method).toBe('extremes');
  expect(second.tip.getState().summary?.method).toBe('extremes');
});

test('TOOL-A11-F06: a placeholder is announced politely while loading', async () => {
  let release!: () => void;
  setTooltipFeature(
    'extremes',
    () =>
      new Promise((resolve) => {
        release = () =>
          resolve({ extremes: (list, max) => list.slice(0, max) });
      }),
  );
  const { tip } = await chart({
    chartPoints: points(500),
    maxPoints: 10,
    sampling: 'extremes',
  });
  await settle(tip);
  const region = tip.shadowRoot!.querySelector('[data-state]')!;
  expect(region.getAttribute('role')).toBe('status');
  expect(region.getAttribute('aria-live')).toBe('polite');
  expect(status(tip)).toContain('Loading extra detail');
  expect(tip.getState().summary?.method).toBe('stride');
  release();
  await settle(tip);
  await settle(tip);
  expect(status(tip)).not.toContain('Loading extra detail');
});

test('TOOL-A11-F06: a failed load falls back to the simple view and can be retried', async () => {
  let fail = true;
  const loader = vi.fn(() =>
    fail
      ? Promise.reject(new Error('offline'))
      : Promise.resolve({
          extremes: (list: readonly never[], max: number) => list.slice(0, max),
        }),
  );
  setTooltipFeature('extremes', loader);
  const errors: unknown[] = [];
  document.addEventListener('war-error', (event) =>
    errors.push((event as CustomEvent).detail),
  );
  const { tip } = await chart({
    chartPoints: points(500),
    maxPoints: 10,
    sampling: 'extremes',
  });
  await settle(tip);
  await settle(tip);
  expect(status(tip)).toContain('simple view');
  expect(tip.getState().summary?.method).toBe('stride');
  expect(errors).toEqual([{ source: 'feature', message: 'offline' }]);
  fail = false;
  expect(await tip.retry()).toBe(true);
  await settle(tip);
  expect(loader).toHaveBeenCalledTimes(2);
  expect(tip.getState().summary?.method).toBe('extremes');
});

test('TOOL-A11-F06: eager mode preloads when attached', async () => {
  const loader = extremesLoader();
  await add({ lazy: false });
  expect(loader).toHaveBeenCalledTimes(1);
});

// ---- F07 -----------------------------------------------------------------

test('TOOL-A11-F07: a throwing renderer keeps the last good view and the component working', async () => {
  let broken = false;
  const { tip } = await add({
    content: '',
    renderer: () => {
      if (broken) throw new Error('bad renderer');
      return 'Good view';
    },
  });
  expect(tip.getState().content).toBe('Good view');
  broken = true;
  tip.requestUpdate();
  await settle(tip);
  expect(tip.getState().content).toBe('Good view');
  expect(tip.error).toMatchObject({
    source: 'renderer',
    message: 'bad renderer',
  });
  expect(tip.show()).toBe(true);
});

test('TOOL-A11-F07: one error event per distinct failure and the alert text is shown', async () => {
  const events: { source: string; message: string; tripped: boolean }[] = [];
  document.addEventListener('war-error', (e) =>
    events.push((e as CustomEvent<(typeof events)[number]>).detail),
  );
  const { tip } = await add({
    content: '',
    renderer: () => {
      throw new Error('same');
    },
  });
  for (let i = 0; i < 6; i++) {
    tip.requestUpdate();
    await settle(tip);
  }
  expect(events.map((e) => [e.source, e.message, e.tripped])).toEqual([
    ['renderer', 'same', false],
    ['renderer', 'same', true],
  ]);
  expect(alert(tip).hidden).toBe(false);
  expect(alert(tip).textContent).toContain('use retry');
});

test('TOOL-A11-F07: retry recovers and clears the error', async () => {
  let broken = true;
  const { tip } = await add({
    content: '',
    renderer: () => {
      if (broken) throw new Error('down');
      return 'Recovered';
    },
  });
  expect(tip.error?.source).toBe('renderer');
  broken = false;
  expect(await tip.retry()).toBe(true);
  expect(tip.error).toBeNull();
  expect(tip.getState().content).toBe('Recovered');
  expect(alert(tip).hidden).toBe(true);
});

test('TOOL-A11-F07: repeated failures stop calling the renderer until retry', async () => {
  const calls = vi.fn(() => {
    throw new Error('loop');
  });
  const { tip } = await add({ content: '', renderer: calls });
  for (let i = 0; i < 10; i++) {
    tip.requestUpdate();
    await settle(tip);
  }
  expect(calls.mock.calls.length).toBe(3);
  expect(tip.error).toMatchObject({ tripped: true, count: 3 });
  await tip.retry();
  expect(calls.mock.calls.length).toBeGreaterThan(3);
});

test('TOOL-A11-F07: failing templates, formatters and event handlers are contained', async () => {
  const { tip, hover } = await chart({
    chartPoints: [{ x: 0.5, y: 0.5, label: 'Point label' }],
    chartTemplate: () => {
      throw new Error('template failed');
    },
  });
  expect(await hover(500)).toBe('Point label');
  expect(tip.error?.source).toBe('template');
  const formatted = await add({
    value: 12.5,
    currency: 'not-a-currency',
    format: 'currency',
    content: '',
  });
  expect(formatted.tip.getState().content).toBe('12.5');
  const handler = await add();
  const silence = vi
    .spyOn(console, 'error')
    .mockImplementation(() => undefined);
  handler.tip.addEventListener('war-show', () => {
    throw new Error('listener failed');
  });
  handler.tip.show();
  await settle(handler.tip);
  silence.mockRestore();
  expect(handler.tip.getState().open).toBe(true);
});

test('TOOL-A11-F07: a silent error state keeps the event and hides the message', async () => {
  const { tip } = await add({
    content: '',
    errorState: 'silent',
    renderer: () => {
      throw new Error('quiet');
    },
  });
  expect(alert(tip).hidden).toBe(true);
  expect(tip.error?.message).toBe('quiet');
});

// ---- F08 -----------------------------------------------------------------

test('TOOL-A11-F08: loading, empty, invalid and partial states exist', async () => {
  const loading = await add({ loading: true });
  expect(loading.tip.dataState).toBe('loading');
  expect(status(loading.tip)).toContain('Loading');
  const empty = await add({
    content: '',
    emptyMessage: 'No data. Pick another bar.',
  });
  expect(empty.tip.dataState).toBe('empty');
  expect(empty.tip.show()).toBe(true);
  expect(status(empty.tip)).toBe('No data. Pick another bar.');
  const invalid = await add({ content: '', value: Number.POSITIVE_INFINITY });
  expect(invalid.tip.dataState).toBe('invalid');
  expect(invalid.tip.show()).toBe(true);
  expect(status(invalid.tip)).toContain('cannot be shown');
  const partial = await chart({
    chartPoints: [...points(3), { x: Number.NaN, y: 0, label: 'bad' }],
  });
  expect(partial.tip.dataState).toBe('partial');
  expect(status(partial.tip)).toContain('skipped');
});

test('TOOL-A11-F08: null, NaN, text, infinite and out-of-range values never throw', async () => {
  const { tip } = await add({ content: '', valueMin: 0, valueMax: 100 });
  const cases: [unknown, string][] = [
    [null, 'empty'],
    [Number.NaN, 'empty'],
    ['abc', 'invalid'],
    [{}, 'invalid'],
    [Number.POSITIVE_INFINITY, 'invalid'],
    [-5, 'invalid'],
    [1e308, 'invalid'],
    [50, 'ready'],
  ];
  for (const [value, expected] of cases) {
    tip.value = value as number;
    await settle(tip);
    expect(tip.dataState, String(value)).toBe(expected);
  }
});

test('TOOL-A11-F08: state content is customisable', async () => {
  const { tip } = await add({
    content: '',
    value: -1,
    valueMin: 0,
    invalid: 'Negative totals are not allowed. Edit the report.',
  });
  tip.show();
  await settle(tip);
  expect(status(tip)).toBe('Negative totals are not allowed. Edit the report.');
  tip.invalid = '';
  await settle(tip);
  expect(status(tip)).toContain('try again');
});

test('TOOL-A11-F08: states are announced politely', async () => {
  const { tip } = await add({
    content: '',
    emptyMessage: 'Nothing here. Add data.',
  });
  const region = tip.shadowRoot!.querySelector('[data-state]')!;
  expect(region.getAttribute('role')).toBe('status');
  expect(region.getAttribute('aria-live')).toBe('polite');
  expect(region.hasAttribute('hidden')).toBe(false);
});

// ---- F09 -----------------------------------------------------------------

async function resizable(options: Partial<WarTooltip> = {}) {
  window.ResizeObserver = FakeObserver as never;
  const clock = fakeClock();
  const stage = document.createElement('div');
  document.body.append(stage);
  const { tip } = await add(
    { clock, resizeMode: 'container', minSize: 200, ...options },
    stage,
  );
  const observer = FakeObserver.created.find((o) => o.observed.has(stage))!;
  const resize = (width: number, height = 100) =>
    observer.callback([{ target: stage, contentRect: { width, height } }]);
  return { tip, clock, resize, stage };
}

test('TOOL-A11-F09: identical sizes are ignored and bursts collapse into one pass', async () => {
  const { tip, clock, resize } = await resizable();
  const refresh = vi.spyOn(tip, 'refreshPosition');
  tip.show();
  await settle(tip);
  refresh.mockClear();
  resize(300);
  resize(300);
  resize(300);
  for (let width = 301; width < 400; width++) resize(width);
  expect(clock.frames).toBe(1);
  await flush(tip, clock);
  expect(tip.diagnostics().resize).toMatchObject({ skipped: 2 });
  expect(refresh).toHaveBeenCalledTimes(1);
});

test('TOOL-A11-F09: detail adapts to the space and attribute writes happen only on change', async () => {
  const { tip, clock, resize } = await resizable();
  const panel = panelOf(tip);
  const writes = vi.spyOn(panel, 'setAttribute');
  resize(150);
  await flush(tip, clock);
  expect(panel.hasAttribute('data-compact')).toBe(true);
  expect(tip.getState().compact).toBe(true);
  resize(160);
  await flush(tip, clock);
  expect(
    writes.mock.calls.filter(([name]) => name === 'data-compact'),
  ).toHaveLength(1);
  resize(500);
  await flush(tip, clock);
  expect(panel.hasAttribute('data-compact')).toBe(false);
});

test('TOOL-A11-F09: hidden or zero-size containers do no work', async () => {
  const { tip, clock, resize } = await resizable();
  resize(0, 0);
  expect(clock.frames).toBe(0);
  expect(tip.diagnostics().resize.hiddenSkips).toBe(1);
  expect(tip.getState().compact).toBe(false);
});

test('TOOL-A11-F09: reflow keeps the reading order of the parts', async () => {
  const { tip, clock, resize } = await resizable({
    title: 'Export',
    shortcut: 'Ctrl+E',
  });
  const order = () =>
    [...tip.shadowRoot!.querySelectorAll('[part]')].map((e) =>
      e.getAttribute('part'),
    );
  const wide = order();
  resize(100);
  await flush(tip, clock);
  expect(order()).toEqual(wide);
});

test('TOOL-A11-F09: resize observation is off by default', async () => {
  window.ResizeObserver = FakeObserver as never;
  await add();
  expect(getTooltipMetrics().observersCreated).toBe(0);
});

// ---- F10 -----------------------------------------------------------------

test('TOOL-A11-F10: parts get stable identifiers and the author data-testid is kept', async () => {
  const { tip, trigger } = await add();
  trigger.dataset.testid = 'author-trigger';
  tip.setAttribute('data-testid', 'my-tip');
  tip.requestUpdate();
  await settle(tip);
  expect(panelOf(tip).dataset.testid).toBe('my-tip-bubble');
  expect(part(tip, 'trigger')!.dataset.testid).toBe('my-tip-trigger');
  expect(tip.getAttribute('data-testid')).toBe('my-tip');
  expect(trigger.dataset.testid).toBe('author-trigger');
  const plain = await add();
  expect(plain.panel.dataset.testid).toBe('war-tooltip-bubble');
  expect(plain.tip.hasAttribute('data-testid')).toBe(false);
});

test('TOOL-A11-F10: the snapshot is complete and the event log is bounded per instance', async () => {
  const { tip } = await add();
  const other = await add();
  tip.show();
  await settle(tip);
  expect(Object.keys(tip.getState()).sort()).toEqual(
    [
      'compact',
      'content',
      'dataState',
      'error',
      'materialised',
      'open',
      'paused',
      'position',
      'requestedOpen',
      'summary',
      'target',
    ].sort(),
  );
  expect(tip.eventLog.map((e) => e.type)).toContain('war-show');
  expect(other.tip.eventLog.map((e) => e.type)).not.toContain('war-show');
  for (let i = 0; i < 80; i++) {
    tip.hide();
    tip.show();
  }
  expect(tip.eventLog.length).toBeLessThanOrEqual(50);
  const sequences = tip.eventLog.map((e) => e.sequence);
  expect(sequences).toEqual([...sequences].sort((a, b) => a - b));
});

test('TOOL-A11-F10: hooks can be removed per element and for production builds', async () => {
  const off = await add({ testHooks: false });
  off.tip.show();
  await settle(off.tip);
  expect(panelOf(off.tip).hasAttribute('data-testid')).toBe(false);
  expect(off.tip.eventLog).toEqual([]);
  const on = await add();
  expect(panelOf(on.tip).hasAttribute('data-testid')).toBe(true);
  setTooltipReliability({ production: true });
  on.tip.requestUpdate();
  await settle(on.tip);
  expect(panelOf(on.tip).hasAttribute('data-testid')).toBe(false);
  expect(on.tip.eventLog).toEqual([]);
});

test('TOOL-A11-F10: identifiers do not change accessible names and are written once', async () => {
  const { tip, trigger } = await add({ testHooks: false });
  const name = [trigger.getAttribute('aria-label'), described(trigger)];
  tip.testHooks = true;
  await settle(tip);
  expect([trigger.getAttribute('aria-label'), described(trigger)]).toEqual(
    name,
  );
  const writes = vi.spyOn(panelOf(tip), 'setAttribute');
  for (let i = 0; i < 5; i++) {
    tip.requestUpdate();
    await settle(tip);
  }
  expect(writes.mock.calls.filter(([n]) => n === 'data-testid')).toHaveLength(
    0,
  );
});

// ---- F11 -----------------------------------------------------------------

test('TOOL-A11-F11: a fixed locale gives the same output on every page', async () => {
  const german = await add({
    content: '',
    value: 1234.5,
    fixedLocale: 'de-DE',
    locale: 'en',
  });
  const other = await add({
    content: '',
    value: 1234.5,
    fixedLocale: 'de-DE',
    locale: 'ja',
  });
  expect(german.tip.getState().content).toBe('1.234,5');
  expect(other.tip.getState().content).toBe('1.234,5');
});

test('TOOL-A11-F11: a fake clock drives delays without real timers', async () => {
  const clock = fakeClock();
  const real = vi.spyOn(globalThis, 'setTimeout');
  const { tip, trigger } = await add({ clock, openDelay: 300 });
  trigger.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse', composed: true }),
  );
  expect(tip.getState().open).toBe(false);
  expect(clock.timers).toBe(1);
  clock.advance(299);
  expect(tip.getState().open).toBe(false);
  clock.advance(1);
  await settle(tip);
  expect(tip.getState().open).toBe(true);
  expect(real.mock.calls.filter(([, ms]) => ms === 300)).toHaveLength(0);
});

test('TOOL-A11-F11: dates ignore the time zone when the locale is fixed', async () => {
  const env = (
    globalThis as unknown as {
      process: { env: Record<string, string | undefined> };
    }
  ).process.env;
  const original = env.TZ;
  const texts: string[] = [];
  try {
    for (const zone of ['Pacific/Auckland', 'America/Los_Angeles']) {
      env.TZ = zone;
      const { tip } = await add({
        content: '',
        format: 'date',
        value: Date.UTC(2020, 11, 31, 23, 0),
        fixedLocale: 'en-GB',
      });
      texts.push(tip.getState().content);
    }
  } finally {
    if (original === undefined) delete env.TZ;
    else env.TZ = original;
  }
  expect(texts).toEqual(['31 Dec 2020', '31 Dec 2020']);
});

test('TOOL-A11-F11: reduced motion changes nothing but the animation', async () => {
  const normal = await add({
    content: '',
    value: 42,
    fixedLocale: 'en-US',
    emptyMessage: 'x',
  });
  window.matchMedia = () => ({ matches: true }) as MediaQueryList;
  const reduced = await add({
    content: '',
    value: 42,
    fixedLocale: 'en-US',
    emptyMessage: 'x',
  });
  expect(reduced.tip.getState().content).toBe(normal.tip.getState().content);
  expect(reduced.tip.dataState).toBe(normal.tip.dataState);
});

test('TOOL-A11-F11: messages follow the fixed locale', async () => {
  const { tip } = await add({
    content: '',
    value: Number.POSITIVE_INFINITY,
    fixedLocale: 'es',
  });
  tip.show();
  await vi.waitFor(() => expect(status(tip)).toContain('No se puede mostrar'));
});

// ---- F12 -----------------------------------------------------------------

test('TOOL-A11-F12: reference states are listed and each one mounts', async () => {
  const ids = tooltipReferenceStates.map((state) => state.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBeGreaterThanOrEqual(10);
  for (const state of tooltipReferenceStates) {
    const { tip } = await add({ content: '', ...state.props });
    expect(panelOf(tip), state.id).not.toBeNull();
  }
});

test('TOOL-A11-F12: diagnostics stay local', async () => {
  const fetchSpy = vi.fn();
  const beacon = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  vi.stubGlobal('navigator', { ...navigator, sendBeacon: beacon });
  const { tip } = await add({ perf: true, diagnosticsPanel: true });
  await settle(tip);
  await settle(tip);
  const report = tip.diagnostics();
  expect(JSON.parse(JSON.stringify(report))).toEqual(report);
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(beacon).not.toHaveBeenCalled();
});

test('TOOL-A11-F12: the panel is off by default and in production', async () => {
  const off = await add({ perf: true });
  await settle(off.tip);
  expect(part(off.tip, 'diagnostics')).toBeNull();
  setTooltipReliability({ production: true });
  const prod = await add({ perf: true, diagnosticsPanel: true });
  await settle(prod.tip);
  expect(part(prod.tip, 'diagnostics')).toBeNull();
  expect(prod.tip.diagnostics()).toMatchObject({
    enabled: false,
    timings: [],
    warnings: [],
  });
});

test('TOOL-A11-F12: the panel is a labelled region that works from the keyboard', async () => {
  const { tip } = await add({ perf: true, diagnosticsPanel: true });
  await vi.waitFor(() => expect(part(tip, 'diagnostics')).not.toBeNull());
  const region = part(tip, 'diagnostics')!;
  expect(region.getAttribute('role')).toBe('region');
  expect(region.getAttribute('aria-label')).toBe('Tooltip diagnostics');
  expect(region.querySelectorAll('li').length).toBeGreaterThan(0);
  const clear = region.querySelector('button')!;
  expect(clear.tabIndex).toBe(0);
  clear.focus();
  clear.click();
  expect(tip.diagnostics().timings).toEqual([]);
});

test('TOOL-A11-F12: failing seeds replay the same order and logs stay bounded', async () => {
  expect(getTooltipReplay(42).map((s) => s.id)).toEqual(
    getTooltipReplay(42).map((s) => s.id),
  );
  expect(getTooltipReplay(1).map((s) => s.id)).not.toEqual(
    getTooltipReplay(2).map((s) => s.id),
  );
  expect(getTooltipReplay(7)).toHaveLength(tooltipReferenceStates.length);
  const clock = fakeClock();
  const { tip } = await add({ clock, perf: true });
  for (let i = 0; i < 120; i++) {
    tip.updateData({ content: `Row ${i}` });
    await flush(tip, clock);
  }
  expect(tip.diagnostics().timings.length).toBe(50);
  expect(clock.timers).toBe(0);
});
