import { afterEach, expect, test, vi } from 'vitest';
import { WarChip } from './war-chip.js';
import {
  CHIP_ENGINE_NOTES,
  DEFAULT_CHIP_RENDER_BUDGET_MS,
  WAR_CHIP_TEST_IDS,
  createChipFakeClock,
  seededChipReferenceStates,
  warChipTestHooks,
  windowChipItems,
} from './chip-reliability.js';

async function add(
  attributes: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value);
  Object.assign(chip, props);
  document.body.append(chip);
  await chip.updateComplete;
  return chip;
}

function part(chip: WarChip, name: string): HTMLElement | null {
  return chip.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;
}

async function settle(chip: WarChip): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await Promise.resolve();
    await chip.updateComplete;
  }
}

afterEach(() => {
  document.body.replaceChildren();
  WarChip.testHooks = true;
  WarChip.diagnosticsEnabled = false;
  WarChip.development = false;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('CHIP-A09-F01: batches updates, avoids layout reads and counts over-budget renders', async () => {
  const clock = createChipFakeClock(0);
  let step = 0;
  clock.now = () => {
    step += 20;
    return step;
  };
  const chip = new WarChip();
  chip.clock = clock;
  chip.renderBudget = 16;
  chip.label = 'Alpha';
  document.body.append(chip);
  await chip.updateComplete;

  const afterMount = chip.perf;
  expect(afterMount.renders).toBeGreaterThan(0);
  expect(afterMount.budgetMs).toBe(DEFAULT_CHIP_RENDER_BUDGET_MS);
  expect(afterMount.overBudget).toBe(afterMount.renders);
  expect(afterMount.layoutReads).toBe(0);

  // Synchronous mutations coalesce into a single render.
  const beforeBatch = chip.perf.renders;
  chip.label = 'Beta';
  chip.count = 42;
  chip.selected = true;
  await chip.updateComplete;
  expect(chip.perf.renders).toBe(beforeBatch + 1);

  // Invalid budgets fall back to the documented 16 ms ceiling.
  chip.renderBudget = -5;
  expect(chip.perf.budgetMs).toBe(DEFAULT_CHIP_RENDER_BUDGET_MS);
});

test('CHIP-A09-F02: large counts and datasets are summarised while keeping exact text accessible', async () => {
  const chip = await add(
    {
      label: 'Events',
      count: '2500000',
      'count-max': '1000000000',
      'max-points': '999',
      'fixed-locale': 'en-US',
    },
    { sampling: 'compact' },
  );
  expect(part(chip, 'count')?.textContent?.trim()).toBe('≈2.5M');
  expect(part(chip, 'count')?.hasAttribute('data-summarised')).toBe(true);
  expect(chip.shadowRoot?.textContent).toContain('2500000');
  expect(chip.getState().summarised).toBe(true);

  chip.sampling = 'cap';
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent?.trim()).toBe('999+');

  chip.sampling = 'round';
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent?.trim()).toBe('≈2,500,000');

  chip.windowing = true;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent?.trim()).toBe('1–999 / 2,500,000');

  chip.maxPoints = 0;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent?.trim()).toBe('2,500,000');
  expect(chip.getState().summarised).toBe(false);

  // Large dataset windowing and uniform sampling report exact hidden counts.
  const items = Array.from({ length: 100_000 }, (_, i) => `item-${i}`);
  const windowed = windowChipItems(items, {
    maxPoints: 25,
    offset: 50,
    method: 'window',
  });
  expect(windowed.visible).toHaveLength(25);
  expect(windowed.visible[0]).toBe('item-50');
  expect(windowed.hidden).toBe(99_975);
  expect(windowed.summarised).toBe(true);
  expect(windowed.summaryText).toContain('99975 hidden');

  const sampled = windowChipItems(items, { maxPoints: 10, method: 'sample' });
  expect(sampled.visible).toHaveLength(10);
  expect(sampled.visible[0]).toBe('item-0');
  expect(sampled.visible.at(-1)).toBe('item-99999');
  expect(sampled.hidden).toBe(99_990);

  expect(windowChipItems([], { maxPoints: 10 }).summaryText).toBe('No items');
});

test('CHIP-A09-F03: incremental updates reuse DOM nodes, animate toggles off and pause coalesces work', async () => {
  const chip = await add({ label: 'Feed', count: '1', clickable: '' });
  const baseEl = part(chip, 'base');
  const controlEl = part(chip, 'control');

  chip.pause();
  chip.label = 'Feed A';
  chip.count = 5;
  chip.count = 6;
  await settle(chip);
  expect(chip.paused).toBe(true);
  expect(part(chip, 'count')?.textContent?.trim()).toBe('1');

  const rendersWhilePaused = chip.perf.renders;
  chip.resume();
  await settle(chip);
  expect(chip.paused).toBe(false);
  expect(part(chip, 'label')?.textContent?.trim()).toBe('Feed A');
  expect(part(chip, 'count')?.textContent?.trim()).toBe('6');
  expect(chip.perf.renders).toBe(rendersWhilePaused + 1);

  // DOM nodes are reused across incremental updates.
  await chip.updateData({ label: 'Feed B', count: 9, unknownKey: 123 });
  expect(part(chip, 'base')).toBe(baseEl);
  expect(part(chip, 'control')).toBe(controlEl);
  expect(part(chip, 'label')?.textContent?.trim()).toBe('Feed B');
  expect(part(chip, 'count')?.textContent?.trim()).toBe('9');

  // Animation switch disables motion and sets data-no-animate.
  chip.animated = false;
  await chip.updateComplete;
  expect(chip.hasAttribute('data-no-animate')).toBe(true);
  expect(chip.isMotionReduced).toBe(true);
});

test('CHIP-A09-F04: cleanup releases observers/timers, survives re-attach cycles and restores focus on destroy', async () => {
  const returnTarget = document.createElement('button');
  returnTarget.textContent = 'Host button';
  document.body.append(returnTarget);

  const chip = await add({
    label: 'Transient',
    clickable: '',
    'resize-mode': 'observe',
    'undo-window': '500',
  });
  chip.focusReturn = returnTarget;
  chip.focus();
  expect(document.activeElement).toBe(chip);

  const before = WarChip.observerStats();
  chip.destroy();
  expect(chip.isConnected).toBe(false);
  expect(chip.eventLog).toHaveLength(0);
  expect(document.activeElement).toBe(returnTarget);
  expect(WarChip.observerStats().resizeTargets).toBeLessThanOrEqual(
    before.resizeTargets,
  );
  // Idempotent destroy.
  expect(() => chip.destroy()).not.toThrow();

  // Rapid mount/unmount/re-attach cycles leave zero leaked targets.
  const reusable = new WarChip();
  reusable.label = 'Cycle';
  reusable.clickable = true;
  for (let i = 0; i < 60; i += 1) {
    document.body.append(reusable);
    reusable.remove();
  }
  document.body.append(reusable);
  await reusable.updateComplete;
  expect(reusable.isConnected).toBe(true);
  expect(part(reusable, 'label')?.textContent?.trim()).toBe('Cycle');
  reusable.remove();
  expect(WarChip.observerStats().resizeTargets).toBe(0);
  expect(WarChip.observerStats().visibilityTargets).toBe(0);
});

test('CHIP-A09-F05: many instances share observers and defer heavy parts until visible', async () => {
  let fireVisible: ((entries: unknown[]) => void) | undefined;
  let createdObservers = 0;
  const observedTargets: Element[] = [];

  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: unknown[]) => void) {
        createdObservers += 1;
        fireVisible = callback;
      }
      observe(target: Element): void {
        observedTargets.push(target);
      }
      unobserve(): void {}
      disconnect(): void {}
    },
  );

  const chips = await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      add({
        label: `Metric ${i}`,
        tooltip: `Detail ${i}`,
        'lazy-parts': '',
        clickable: '',
      }),
    ),
  );

  expect(createdObservers).toBe(1);
  expect(WarChip.observerStats().visibilityTargets).toBe(20);
  // Accessible control and label are immediately present; heavy tooltip popup waits for visibility.
  expect(chips[0]?.accessibleName).toBe('Metric 0');
  expect(chips[0]?.getState().partsReady).toBe(false);
  expect(part(chips[0]!, 'tooltip')).toBeNull();

  // Mark the first chip visible.
  fireVisible?.([{ target: chips[0]!, isIntersecting: true }]);
  await settle(chips[0]!);
  expect(chips[0]?.getState().partsReady).toBe(true);
  expect(part(chips[0]!, 'tooltip')).not.toBeNull();

  chips.forEach((el) => el.remove());
  expect(WarChip.observerStats().visibilityTargets).toBe(0);
});

test('CHIP-A09-F06: lazy features load once on demand, show polite placeholder and contain failures', async () => {
  const chip = await add({ label: 'Exportable' });
  let resolveExport!: (value: unknown) => void;
  const loader = vi.fn(
    () =>
      new Promise((resolve) => {
        resolveExport = resolve;
      }),
  );

  chip.registerFeature('export', loader);
  expect(chip.featureList).toEqual([{ name: 'export', state: 'idle', loads: 0 }]);
  expect(loader).not.toHaveBeenCalled();

  const p1 = chip.loadFeature('export');
  const p2 = chip.loadFeature('export');
  await chip.updateComplete;
  expect(part(chip, 'feature-placeholder')).not.toBeNull();
  expect(part(chip, 'feature-placeholder')?.getAttribute('aria-live')).toBe(
    'polite',
  );

  resolveExport({ format: 'csv' });
  expect(await Promise.all([p1, p2])).toEqual([true, true]);
  await settle(chip);
  expect(loader).toHaveBeenCalledTimes(1);
  expect(chip.getFeatureResult('export')).toEqual({ format: 'csv' });
  expect(part(chip, 'feature-placeholder')).toBeNull();

  // Failure falls back cleanly without breaking the chip.
  chip.registerFeature('broken', () => Promise.reject(new Error('offline')));
  expect(await chip.loadFeature('broken')).toBe(false);
  await settle(chip);
  expect(chip.featureList.find((f) => f.name === 'broken')?.state).toBe(
    'failed',
  );
  expect(chip.errorState?.source).toBe('feature:broken');
  expect(await chip.loadFeature('missing')).toBe(false);
});

test('CHIP-A09-F07: error boundary contains throwing formatters, emits war-chip-error and recovers via retry', async () => {
  const errors: unknown[] = [];
  const chip = await add({ label: 'Orders', count: '12' });
  chip.addEventListener('war-chip-error', (event) =>
    errors.push((event as CustomEvent).detail),
  );

  chip.formatter = () => {
    throw new Error('formatter failed');
  };
  await settle(chip);

  expect(chip.isConnected).toBe(true);
  expect(chip.health).toBe('error');
  expect(chip.errorState).toMatchObject({
    source: 'formatter',
    message: 'formatter failed',
  });
  expect(errors[0]).toMatchObject({
    source: 'formatter',
    message: 'formatter failed',
    recoverable: true,
  });
  // Last good label remains visible and retry button is rendered.
  expect(part(chip, 'label')?.textContent?.trim()).toBe('Orders');
  expect(part(chip, 'retry')).not.toBeNull();

  // Fixing the formatter and retrying clears the fault.
  chip.formatter = undefined;
  part(chip, 'retry')?.click();
  await settle(chip);
  expect(chip.errorState).toBeUndefined();
  expect(chip.health).toBe('ready');
  expect(part(chip, 'retry')).toBeNull();
  expect(chip.retry()).toBe(false);
});

test('CHIP-A09-F08: empty, loading, partial and invalid data states render custom guidance safely', async () => {
  const empty = await add({ 'empty-content': 'No tags yet' });
  expect(empty.health).toBe('empty');
  expect(empty.getAttribute('data-health')).toBe('empty');
  expect(part(empty, 'label')?.textContent?.trim()).toBe('No tags yet');

  const loading = await add({ label: 'Sync', loading: '' });
  expect(loading.health).toBe('loading');
  expect(part(loading, 'loading')).not.toBeNull();
  expect(part(loading, 'control')?.getAttribute('aria-busy')).toBe('true');

  const partial = await add({
    label: 'Metrics',
    partial: '',
    'partial-content': '3 of 5 loaded',
  });
  expect(partial.health).toBe('partial');
  expect(part(partial, 'state-message')?.textContent?.trim()).toBe(
    '3 of 5 loaded',
  );

  const invalidText = await add(
    { 'invalid-content': 'Fix count' },
    { count: 'abc' as unknown as number },
  );
  expect(invalidText.health).toBe('invalid');
  expect(invalidText.count).toBeUndefined();
  expect(part(invalidText, 'label')?.textContent?.trim()).toBe('Fix count');

  const negative = await add(
    { label: 'Items', 'invalid-content': 'Must be 0+' },
    { count: -7 },
  );
  expect(negative.health).toBe('invalid');
  expect(part(negative, 'state-message')?.textContent?.trim()).toBe(
    'Must be 0+',
  );

  const ready = await add({ label: 'Ready', count: '4' });
  expect(ready.health).toBe('ready');
  expect(ready.getAttribute('data-health')).toBe('ready');
});

test('CHIP-A09-F09: shared ResizeObserver adapts detail below minSize and skips hidden 0x0 work', async () => {
  let report: ((entries: unknown[]) => void) | undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: (entries: unknown[]) => void) {
        report = callback;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  );

  const chip = await add({
    label: 'Responsive',
    'resize-mode': 'adapt',
    'min-size': '140',
  });
  const secondary = document.createElement('span');
  secondary.slot = 'secondary';
  secondary.textContent = 'Subtext';
  chip.append(secondary);
  await settle(chip);

  // Hidden container (0x0) does zero work.
  const rendersBeforeHidden = chip.perf.renders;
  report?.([{ target: chip, contentRect: { width: 0, height: 0 } }]);
  await settle(chip);
  expect(chip.perf.renders).toBe(rendersBeforeHidden);
  expect(chip.getState().compact).toBe(false);

  // Narrow container triggers compact mode and drops non-essential detail.
  report?.([{ target: chip, contentRect: { width: 90, height: 32 } }]);
  await settle(chip);
  expect(chip.getState().compact).toBe(true);
  expect(chip.hasAttribute('data-compact')).toBe(true);
  expect(part(chip, 'secondary')).toBeNull();
  expect(chip.accessibleName).toBe('Responsive');

  // Identical size repeats do not trigger extra renders.
  const rendersAt90 = chip.perf.renders;
  report?.([{ target: chip, contentRect: { width: 90, height: 32 } }]);
  await settle(chip);
  expect(chip.perf.renders).toBe(rendersAt90);

  // Growing back restores secondary detail.
  report?.([{ target: chip, contentRect: { width: 200, height: 32 } }]);
  await settle(chip);
  expect(chip.getState().compact).toBe(false);
  expect(part(chip, 'secondary')).not.toBeNull();
});

test('CHIP-A09-F10: stable data-testid hooks, complete getState() snapshot and removable hooks', async () => {
  const chip = await add({
    label: 'Filter',
    variant: 'filter',
    count: '5',
    removable: '',
  });
  expect(
    chip.shadowRoot?.querySelector(`[data-testid="${WAR_CHIP_TEST_IDS.base}"]`),
  ).not.toBeNull();
  expect(
    chip.shadowRoot?.querySelector(
      `[data-testid="${WAR_CHIP_TEST_IDS.control}"]`,
    ),
  ).not.toBeNull();
  expect(
    chip.shadowRoot?.querySelector(
      `[data-testid="${WAR_CHIP_TEST_IDS.remove}"]`,
    ),
  ).not.toBeNull();

  // data-testid never alters the accessible name.
  expect(chip.accessibleName).toBe('Filter');

  chip.click();
  await chip.updateComplete;
  expect(chip.eventLog.map((e) => e.type)).toContain('war-change');
  expect(chip.getState()).toMatchObject({
    health: 'ready',
    label: 'Filter',
    selected: true,
    count: 5,
    connected: true,
  });

  // Turning off warChipTestHooks strips data-testid and stops event buffering.
  warChipTestHooks.enabled = false;
  const prod = await add({ label: 'Production', variant: 'filter' });
  expect(prod.shadowRoot?.querySelector('[data-testid]')).toBeNull();
  prod.click();
  await prod.updateComplete;
  expect(prod.eventLog).toHaveLength(0);
});

test('CHIP-A09-F11: fixedLocale and fake clock make formatting and timers deterministic', async () => {
  const a = await add({
    label: 'Metric',
    count: '1234567',
    'count-max': '10000000',
    'fixed-locale': 'de-DE',
  });
  const b = await add({
    label: 'Metric',
    count: '1234567',
    'count-max': '10000000',
    locale: 'en-US',
    'fixed-locale': 'de-DE',
  });
  expect(part(a, 'count')?.textContent?.trim()).toBe('1.234.567');
  expect(part(b, 'count')?.textContent?.trim()).toBe('1.234.567');
  expect(a.effectiveLocale).toBe('de-DE');
  expect(CHIP_ENGINE_NOTES.length).toBeGreaterThanOrEqual(3);

  const clock = createChipFakeClock(100);
  const timed = await add(
    { label: 'Timed', variant: 'filter', tooltip: 'Info', 'tooltip-delay': '250' },
    { clock },
  );
  timed.click();
  expect(timed.eventLog.at(-1)?.at).toBe(100);
  clock.tick(75);
  timed.click();
  expect(timed.eventLog.at(-1)?.at).toBe(175);

  // Tooltip delay runs purely on the fake clock.
  part(timed, 'base')?.dispatchEvent(new MouseEvent('mouseenter'));
  expect(timed.getState().tooltipOpen).toBe(false);
  clock.tick(249);
  expect(timed.getState().tooltipOpen).toBe(false);
  clock.tick(1);
  expect(timed.getState().tooltipOpen).toBe(true);
});

test('CHIP-A09-F12: referenceStates, seeded replay and off-by-default local diagnostics', async () => {
  expect(WarChip.referenceStates.length).toBeGreaterThanOrEqual(10);
  for (const ref of WarChip.referenceStates) {
    const chip = await add({}, { ...ref.props });
    expect(chip.getState().health).toBeDefined();
    chip.remove();
  }

  // Deterministic replay from the same seed.
  const first = seededChipReferenceStates(42, 6).map((s) => s.id);
  const second = seededChipReferenceStates(42, 6).map((s) => s.id);
  expect(first).toEqual(second);

  // Off by default in production: no warnings collected, no event emitted.
  const quietEvents: unknown[] = [];
  const quiet = await add({ label: 'Quiet', status: 'bogus' });
  quiet.addEventListener('war-chip-diagnostics', (event) =>
    quietEvents.push((event as CustomEvent).detail),
  );
  const quietReport = quiet.diagnostics({ emit: true });
  expect(quietReport.localOnly).toBe(true);
  expect(quietReport.enabled).toBe(false);
  expect(quietReport.warnings).toEqual([]);
  expect(quietEvents).toHaveLength(0);

  // Enabled locally: records warnings and emits war-chip-diagnostics when requested.
  WarChip.diagnosticsEnabled = true;
  const loudEvents: unknown[] = [];
  const loud = await add({ label: 'Loud', status: 'bogus' });
  loud.addEventListener('war-chip-diagnostics', (event) =>
    loudEvents.push((event as CustomEvent).detail),
  );
  const loudReport = loud.diagnostics({ emit: true });
  expect(loudReport.localOnly).toBe(true);
  expect(loudReport.enabled).toBe(true);
  expect(loudReport.warnings.length).toBeGreaterThan(0);
  expect(loudReport.perf.renders).toBeGreaterThan(0);
  expect(loudEvents).toHaveLength(1);
});
