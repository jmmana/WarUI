import { afterEach, expect, test, vi } from 'vitest';
import { WarBadge } from './war-badge.js';
import { createFakeClock } from './reliability.js';

async function add(
  attributes: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarBadge> {
  const badge = new WarBadge();
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  Object.assign(badge, props);
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function shown(badge: WarBadge): string {
  return (
    badge.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim() ?? ''
  );
}

async function settle(badge: WarBadge): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await Promise.resolve();
    await badge.updateComplete;
  }
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('BADG-A09-F01: render timing is counted against the budget', async () => {
  const clock = createFakeClock(0);
  const badge = new WarBadge();
  let step = 0;
  clock.now = () => {
    step += 20;
    return step;
  };
  badge.clock = clock;
  badge.renderBudget = 16;
  document.body.append(badge);
  await badge.updateComplete;
  const { perf } = badge;
  expect(perf.renders).toBeGreaterThan(0);
  expect(perf.budgetMs).toBe(16);
  expect(perf.overBudget).toBe(perf.renders);
  expect(perf.layoutReads).toBe(0);
  badge.renderBudget = -1;
  expect(badge.perf.budgetMs).toBe(16);
});

test('BADG-A09-F02: counts above maxPoints are summarised, the exact value stays spoken', async () => {
  const badge = await add(
    { value: '2500000', max: '1000000000', 'max-points': '999' },
    { sampling: 'compact' },
  );
  expect(shown(badge)).toBe('≈2.5M');
  expect(badge.shadowRoot?.textContent).toContain('2500000');
  expect(badge.getState().summarised).toBe(true);
  badge.sampling = 'cap';
  await badge.updateComplete;
  expect(shown(badge)).toBe('999+');
  badge.maxPoints = 0;
  await badge.updateComplete;
  expect(shown(badge)).toBe('2500000');
});

test('BADG-A09-F03: pause holds renders and resume applies them together', async () => {
  const badge = await add({ value: '1' });
  badge.pause();
  badge.value = 5;
  badge.value = 6;
  await settle(badge);
  expect(shown(badge)).toBe('1');
  expect(badge.paused).toBe(true);
  const renders = badge.perf.renders;
  badge.resume();
  await settle(badge);
  expect(shown(badge)).toBe('6');
  expect(badge.perf.renders).toBe(renders + 1);
  await badge.updateData({ value: 8, bogus: 1 });
  expect(shown(badge)).toBe('8');
});

test('BADG-A09-F04: destroy removes the badge, its listeners and returns focus', async () => {
  const target = document.createElement('button');
  document.body.append(target);
  const badge = await add({ value: '1', lazy: '' });
  badge.focusReturn = target;
  badge.addEventListener('war-change', () => undefined);
  const before = WarBadge.observerStats();
  badge.destroy();
  expect(badge.isConnected).toBe(false);
  expect(badge.eventLog).toHaveLength(0);
  expect(WarBadge.observerStats().visibilityTargets).toBe(
    before.visibilityTargets,
  );
  badge.destroy();
});

test('BADG-A09-F05: lazy parts wait for visibility and observers are shared', async () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private readonly callback: (entries: unknown[]) => void) {}
      observe(target: Element): void {
        queueMicrotask(() => this.callback([{ target, isIntersecting: true }]));
      }
      unobserve(): void {}
      disconnect(): void {}
    },
  );
  const badges = await Promise.all(
    Array.from({ length: 5 }, () =>
      add({ value: '3', delta: '2', 'lazy-parts': '' }),
    ),
  );
  expect(WarBadge.observerStats().visibilityObservers).toBeLessThanOrEqual(1);
  await settle(badges[0]!);
  expect(badges[0]?.getState().partsReady).toBe(true);
  expect(badges[0]?.shadowRoot?.querySelector('[part="delta"]')).not.toBeNull();
  badges.forEach((badge) => badge.remove());
  expect(WarBadge.observerStats().visibilityTargets).toBe(0);
  vi.unstubAllGlobals();
});

test('BADG-A09-F06: features load once on first use and failures are contained', async () => {
  const badge = await add();
  const loader = vi.fn(() => Promise.resolve('ok'));
  badge.registerFeature('chart', loader);
  expect(badge.featureList[0]?.state).toBe('idle');
  expect(loader).not.toHaveBeenCalled();
  const [a, b] = await Promise.all([
    badge.loadFeature('chart'),
    badge.loadFeature('chart'),
  ]);
  expect([a, b]).toEqual([true, true]);
  expect(loader).toHaveBeenCalledTimes(1);
  badge.registerFeature('bad', () => Promise.reject(new Error('nope')));
  expect(await badge.loadFeature('bad')).toBe(false);
  await settle(badge);
  expect(badge.featureList.find((f) => f.name === 'bad')?.state).toBe('failed');
  expect(badge.errorState?.source).toBe('feature:bad');
  expect(await badge.loadFeature('missing')).toBe(false);
});

test('BADG-A09-F07: a throwing formatter is contained, reported and recoverable', async () => {
  const errors: unknown[] = [];
  const badge = new WarBadge();
  badge.setAttribute('value', '5');
  badge.formatter = () => {
    throw new Error('boom');
  };
  badge.addEventListener('war-error', (event) =>
    errors.push((event as CustomEvent).detail),
  );
  document.body.append(badge);
  await settle(badge);
  expect(badge.isConnected).toBe(true);
  expect(badge.errorState).toMatchObject({
    source: 'formatter',
    message: 'boom',
  });
  expect(badge.health).toBe('error');
  expect(errors[0]).toMatchObject({ source: 'formatter', recoverable: true });
  badge.formatter = undefined;
  expect(badge.retry()).toBe(true);
  await settle(badge);
  expect(badge.errorState).toBeUndefined();
  expect(badge.health).toBe('ready');
  expect(badge.retry()).toBe(false);
});

test('BADG-A09-F08: empty, loading and invalid states show their content', async () => {
  const empty = await add({ 'empty-text': 'No data' });
  expect(shown(empty)).toBe('No data');
  expect(empty.health).toBe('empty');
  const invalid = await add({ 'invalid-content': 'n/a' }, { count: 'abc' });
  expect(shown(invalid)).toBe('n/a');
  expect(invalid.health).toBe('invalid');
  const loading = await add({ loading: '', value: '3' });
  expect(loading.health).toBe('loading');
  expect(loading.shadowRoot?.textContent).toContain('Loading');
  const negative = await add({}, { count: -4 });
  expect(negative.health).toBe('invalid');
  const ready = await add({ value: '2' });
  expect(ready.health).toBe('ready');
  expect(ready.getAttribute('data-health')).toBe('ready');
});

test('BADG-A09-F09: adapt mode drops detail below minSize', async () => {
  let report: ((entries: unknown[]) => void) | undefined;
  class FakeObserver {
    constructor(callback: (entries: unknown[]) => void) {
      report = callback;
    }
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  vi.stubGlobal('ResizeObserver', FakeObserver);
  try {
    const badge = await add({
      value: '5',
      suffix: '%',
      'resize-mode': 'adapt',
      'min-size': '100',
    });
    report?.([{ target: badge, contentRect: { width: 60, height: 20 } }]);
    await settle(badge);
    expect(badge.getState().compact).toBe(true);
    expect(badge.shadowRoot?.querySelector('[part="suffix"]')).toBeNull();
    report?.([{ target: badge, contentRect: { width: 160, height: 20 } }]);
    await settle(badge);
    expect(badge.getState().compact).toBe(false);
    expect(badge.shadowRoot?.querySelector('[part="suffix"]')).not.toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

test('BADG-A09-F10: stable test ids, state snapshot and event log', async () => {
  const badge = await add({ value: '1' });
  expect(
    badge.shadowRoot?.querySelector('[data-testid="war-badge"]'),
  ).not.toBeNull();
  badge.increment();
  expect(badge.eventLog.map((e) => e.type)).toContain('war-change');
  const state = badge.getState();
  expect(state).toMatchObject({ value: 2, health: 'ready', connected: true });
  WarBadge.testHooks = false;
  try {
    const plain = await add({ value: '1' });
    expect(plain.shadowRoot?.querySelector('[data-testid]')).toBeNull();
    plain.increment();
    expect(plain.eventLog).toHaveLength(0);
  } finally {
    WarBadge.testHooks = true;
  }
});

test('BADG-A09-F11: a fixed locale and a fake clock give the same output everywhere', async () => {
  const a = await add({
    value: '1234567',
    max: '10000000',
    format: 'locale',
    'fixed-locale': 'de-DE',
  });
  const b = await add({
    value: '1234567',
    max: '10000000',
    format: 'locale',
    locale: 'en-US',
    'fixed-locale': 'de-DE',
  });
  expect(shown(a)).toBe('1.234.567');
  expect(shown(b)).toBe('1.234.567');
  const clock = createFakeClock(100);
  const timed = await add({ value: '1' }, { clock });
  timed.increment();
  expect(timed.eventLog.at(-1)?.at).toBe(100);
  clock.tick(50);
  timed.increment();
  expect(timed.eventLog.at(-1)?.at).toBe(150);
});

test('BADG-A09-F12: reference states and diagnostics are available', async () => {
  expect(WarBadge.referenceStates.length).toBeGreaterThan(5);
  for (const state of WarBadge.referenceStates) {
    const badge = await add({}, { ...state.props });
    expect(badge.getState().health).toBeDefined();
    badge.remove();
  }
  const quiet = await add({ value: '1' });
  expect(quiet.diagnostics().warnings).toEqual([]);
  WarBadge.diagnosticsEnabled = true;
  try {
    const loud = await add({ value: '1', status: 'bogus' });
    expect(loud.diagnostics().warnings.length).toBeGreaterThan(0);
    expect(loud.diagnostics().perf.renders).toBeGreaterThan(0);
  } finally {
    WarBadge.diagnosticsEnabled = false;
  }
});
