import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from '../button/war-button.js';
import { WarButtonGroup } from './war-button-group.js';
import {
  BUTTON_GROUP_ENGINE_NOTES,
  DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS,
  WAR_BUTTON_GROUP_TEST_IDS,
  createButtonGroupFakeClock,
  isInvalidButtonGroupNumber,
  seededButtonGroupReferenceStates,
  summariseButtonGroupCount,
  warButtonGroupTestHooks,
  windowButtonGroupItems,
} from './button-group-reliability.js';

function makeButton(
  label: string,
  attributes: Record<string, string> = {},
): WarButton {
  const button = new WarButton();
  button.textContent = label;
  for (const [name, value] of Object.entries(attributes)) {
    button.setAttribute(name, value);
  }
  return button;
}

async function add(
  labels: readonly string[] = ['Cut', 'Copy', 'Paste'],
  attributes: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  if (!('label' in attributes) && !('label' in props)) {
    group.setAttribute('label', 'Actions');
  }
  for (const [name, value] of Object.entries(attributes)) {
    group.setAttribute(name, value);
  }
  Object.assign(group, props);
  for (const text of labels) {
    group.append(makeButton(text));
  }
  document.body.append(group);
  await group.updateComplete;
  return group;
}

function part(group: WarButtonGroup, name: string): HTMLElement | null {
  return (
    group.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null
  );
}

async function settle(group: WarButtonGroup): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await Promise.resolve();
    await group.updateComplete;
  }
}

afterEach(() => {
  document.body.replaceChildren();
  WarButtonGroup.testHooks = true;
  WarButtonGroup.diagnosticsEnabled = false;
  WarButtonGroup.development = false;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('BUTTO-A09-F01: batches updates, avoids layout reads and tracks frame budget', async () => {
  const clock = createButtonGroupFakeClock(0);
  let step = 0;
  clock.now = () => {
    step += 20;
    return step;
  };
  const group = new WarButtonGroup();
  group.clock = clock;
  group.renderBudget = 16;
  group.label = 'Toolbar';
  group.append(makeButton('Alpha'), makeButton('Beta'));
  document.body.append(group);
  await group.updateComplete;

  const afterMount = group.perf;
  expect(afterMount.renders).toBeGreaterThan(0);
  expect(afterMount.budgetMs).toBe(DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS);
  expect(afterMount.overBudget).toBe(afterMount.renders);
  expect(afterMount.layoutReads).toBe(0);

  // Synchronous mutations coalesce into a single render.
  const beforeBatch = group.perf.renders;
  group.label = 'Updated toolbar';
  group.mode = 'single';
  group.value = 'Alpha';
  await group.updateComplete;
  expect(group.perf.renders).toBe(beforeBatch + 1);

  // Invalid budgets fall back to the documented 16 ms ceiling.
  group.renderBudget = -5;
  expect(group.perf.budgetMs).toBe(DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS);
});

test('BUTTO-A09-F02: large button sets are windowed/sampled while keeping accessible summary', async () => {
  const labels = Array.from({ length: 10 }, (_, i) => `Item ${i + 1}`);
  const group = await add(labels, {
    'max-points': '4',
    sampling: 'window',
    'fixed-locale': 'en-US',
    mode: 'single',
    value: 'Item 2',
  });
  expect(group.summarised).toBe(true);
  expect(group.getState().summarised).toBe(true);
  expect(group.getState().visibleCount).toBe(4);
  expect(group.selectedValues).toEqual(['Item 2']);
  const summary = part(group, 'summary');
  expect(summary).not.toBeNull();
  expect(summary?.hasAttribute('data-summarised')).toBe(true);
  expect(summary?.textContent).toContain('6 hidden');

  group.sampling = 'sample';
  await settle(group);
  expect(part(group, 'summary')?.textContent).toContain('Sampled 4 of 10');

  group.windowing = true;
  group.windowOffset = 3;
  await settle(group);
  expect(part(group, 'summary')?.textContent).toContain('4–7 of 10');

  group.maxPoints = 0;
  await settle(group);
  expect(group.summarised).toBe(false);
  expect(part(group, 'summary')).toBeNull();

  // Pure helpers scale to 1,000,000 points cleanly.
  const large = Array.from({ length: 100_000 }, (_, i) => `pt-${i}`);
  const windowed = windowButtonGroupItems(large, {
    maxPoints: 25,
    offset: 50,
    method: 'window',
    locale: 'en-US',
  });
  expect(windowed.visible).toHaveLength(25);
  expect(windowed.visible[0]).toBe('pt-50');
  expect(windowed.hidden).toBe(99_975);
  expect(windowed.summarised).toBe(true);

  const sampled = windowButtonGroupItems(large, {
    maxPoints: 10,
    method: 'sample',
    locale: 'en-US',
  });
  expect(sampled.visible).toHaveLength(10);
  expect(sampled.visible[0]).toBe('pt-0');
  expect(sampled.visible.at(-1)).toBe('pt-99999');

  expect(
    summariseButtonGroupCount(2_500_000, {
      maxPoints: 999,
      sampling: 'compact',
      locale: 'en-US',
    }).text,
  ).toBe('≈2.5M');
  expect(
    summariseButtonGroupCount(2_500_000, {
      maxPoints: 999,
      sampling: 'cap',
      locale: 'en-US',
    }).text,
  ).toBe('999+');
  expect(windowButtonGroupItems([], { maxPoints: 10 }).summaryText).toBe(
    'No items',
  );
});

test('BUTTO-A09-F03: incremental updates reuse DOM nodes, animated toggles off and pause coalesces work', async () => {
  const group = await add(['A', 'B', 'C'], { mode: 'single', value: 'A' });
  const groupEl = part(group, 'group');

  group.pause();
  group.label = 'Feed A';
  group.value = 'B';
  group.value = 'C';
  await settle(group);
  expect(group.paused).toBe(true);
  expect(part(group, 'label')?.textContent?.trim()).toBe('Actions');

  const rendersWhilePaused = group.perf.renders;
  group.resume();
  await settle(group);
  expect(group.paused).toBe(false);
  expect(part(group, 'label')?.textContent?.trim()).toBe('Feed A');
  expect(group.selectedValues).toEqual(['C']);
  expect(group.perf.renders).toBe(rendersWhilePaused + 1);

  // DOM nodes are reused across incremental updateData() calls.
  await group.updateData({
    label: 'Feed B',
    value: 'B',
    unknownKey: 123,
  });
  expect(part(group, 'group')).toBe(groupEl);
  expect(part(group, 'label')?.textContent?.trim()).toBe('Feed B');
  expect(group.selectedValues).toEqual(['B']);

  // Animation switch disables motion and sets data-no-animate.
  group.animated = false;
  await group.updateComplete;
  expect(group.hasAttribute('data-no-animate')).toBe(true);
  expect(group.isMotionReduced).toBe(true);
});

test('BUTTO-A09-F04: cleanup releases observers/timers, survives re-attach cycles and restores focus on destroy', async () => {
  const returnTarget = document.createElement('button');
  returnTarget.textContent = 'Host button';
  document.body.append(returnTarget);

  const group = await add(['First', 'Second'], { 'resize-mode': 'observe' });
  group.focusReturn = returnTarget;
  const firstBtn = group.querySelector('war-button') as HTMLElement;
  firstBtn.tabIndex = 0;
  firstBtn.focus();
  expect(document.activeElement).toBe(firstBtn);

  const before = WarButtonGroup.observerStats();
  group.destroy();
  expect(group.isConnected).toBe(false);
  expect(group.eventLog).toHaveLength(0);
  expect(document.activeElement).toBe(returnTarget);
  expect(WarButtonGroup.observerStats().resizeTargets).toBeLessThanOrEqual(
    before.resizeTargets,
  );
  // Idempotent destroy.
  expect(() => group.destroy()).not.toThrow();

  // Rapid mount/unmount/re-attach cycles leave zero leaked targets.
  const reusable = new WarButtonGroup();
  reusable.label = 'Cycle';
  reusable.append(makeButton('One'), makeButton('Two'));
  for (let i = 0; i < 60; i += 1) {
    document.body.append(reusable);
    reusable.remove();
  }
  document.body.append(reusable);
  await reusable.updateComplete;
  expect(reusable.isConnected).toBe(true);
  expect(part(reusable, 'label')?.textContent?.trim()).toBe('Cycle');
  reusable.remove();
  expect(WarButtonGroup.observerStats().resizeTargets).toBe(0);
  expect(WarButtonGroup.observerStats().visibilityTargets).toBe(0);
});

test('BUTTO-A09-F05: many instances share observers and defer heavy parts until visible', async () => {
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

  const groups = await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      add(['A', 'B'], {
        label: `Group ${i}`,
        'lazy-parts': '',
      }),
    ),
  );

  expect(createdObservers).toBe(1);
  expect(WarButtonGroup.observerStats().visibilityTargets).toBe(20);
  // Accessible group and label are immediately present; heavy tooltip/panels wait for visibility.
  expect(part(groups[0]!, 'group')?.getAttribute('role')).toBe('group');
  expect(groups[0]?.getState().partsReady).toBe(false);
  expect(part(groups[0]!, 'tooltip')).toBeNull();

  // Mark the first group visible.
  fireVisible?.([{ target: groups[0]!, isIntersecting: true }]);
  await settle(groups[0]!);
  expect(groups[0]?.getState().partsReady).toBe(true);
  expect(part(groups[0]!, 'tooltip')).not.toBeNull();

  groups.forEach((el) => el.remove());
  expect(WarButtonGroup.observerStats().visibilityTargets).toBe(0);
});

test('BUTTO-A09-F06: lazy features load once on demand, show polite placeholder and contain failures', async () => {
  const group = await add(['Export', 'Share']);
  let resolveExport!: (value: unknown) => void;
  const loader = vi.fn(
    () =>
      new Promise((resolve) => {
        resolveExport = resolve;
      }),
  );

  group.registerFeature('export', loader);
  expect(group.featureList).toEqual([
    { name: 'export', state: 'idle', loads: 0 },
  ]);
  expect(loader).not.toHaveBeenCalled();

  const p1 = group.loadFeature('export');
  const p2 = group.loadFeature('export');
  await group.updateComplete;
  expect(part(group, 'feature-placeholder')).not.toBeNull();
  expect(
    part(group, 'feature-placeholder')?.getAttribute('aria-live'),
  ).toBe('polite');

  resolveExport({ format: 'csv' });
  expect(await Promise.all([p1, p2])).toEqual([true, true]);
  await settle(group);
  expect(loader).toHaveBeenCalledTimes(1);
  expect(group.getFeatureResult('export')).toEqual({ format: 'csv' });
  expect(part(group, 'feature-placeholder')).toBeNull();

  // Failure falls back cleanly without breaking the group.
  group.registerFeature('broken', () => Promise.reject(new Error('offline')));
  expect(await group.loadFeature('broken')).toBe(false);
  await settle(group);
  expect(group.featureList.find((f) => f.name === 'broken')?.state).toBe(
    'failed',
  );
  expect(group.errorState?.source).toBe('feature:broken');
  expect(await group.loadFeature('missing')).toBe(false);
});

test('BUTTO-A09-F07: error boundary contains throwing formatter, emits war-button-group-error and recovers via retry', async () => {
  const errors: unknown[] = [];
  const group = await add(['Orders', 'Invoices']);
  group.addEventListener('war-button-group-error', (event) =>
    errors.push((event as CustomEvent).detail),
  );

  group.buttonFormatter = () => {
    throw new Error('formatter failed');
  };
  await settle(group);

  expect(group.isConnected).toBe(true);
  expect(group.health).toBe('error');
  expect(group.errorState).toMatchObject({
    source: 'formatter',
    message: 'formatter failed',
  });
  expect(errors[0]).toMatchObject({
    source: 'formatter',
    message: 'formatter failed',
    recoverable: true,
  });
  // Error banner with retry button is rendered and accessible.
  expect(part(group, 'error')?.getAttribute('role')).toBe('alert');
  expect(part(group, 'retry')).not.toBeNull();

  // Fixing the formatter and retrying clears the fault.
  group.buttonFormatter = undefined;
  part(group, 'retry')?.click();
  await settle(group);
  expect(group.errorState).toBeUndefined();
  expect(group.health).toBe('ready');
  expect(part(group, 'retry')).toBeNull();
  expect(group.retry()).toBe(false);
});

test('BUTTO-A09-F08: empty, loading, partial and invalid data states render custom guidance safely', async () => {
  const empty = await add([], { 'empty-content': 'No actions available' });
  expect(empty.health).toBe('empty');
  expect(empty.getAttribute('data-health')).toBe('empty');
  expect(part(empty, 'state-message')?.textContent?.trim()).toBe(
    'No actions available',
  );

  const loading = await add(['Sync'], { loading: '' });
  expect(loading.health).toBe('loading');
  expect(part(loading, 'group')?.getAttribute('aria-busy')).toBe('true');

  const partial = await add(['US', 'EU'], {
    partial: '',
    'partial-content': '2 of 5 regions loaded',
  });
  expect(partial.health).toBe('partial');
  expect(part(partial, 'state-message')?.textContent?.trim()).toBe(
    '2 of 5 regions loaded',
  );

  const invalid = await add(['A', 'B'], {
    invalid: '',
    'invalid-content': 'Check selection bounds',
  });
  expect(invalid.health).toBe('invalid');
  expect(part(invalid, 'state-message')?.textContent?.trim()).toBe(
    'Check selection bounds',
  );

  expect(isInvalidButtonGroupNumber(-3)).toBe(true);
  expect(isInvalidButtonGroupNumber(Number.NaN)).toBe(true);
  expect(isInvalidButtonGroupNumber('abc')).toBe(true);
  expect(isInvalidButtonGroupNumber(5)).toBe(false);
  expect(isInvalidButtonGroupNumber(null)).toBe(false);

  const ready = await add(['One', 'Two']);
  expect(ready.health).toBe('ready');
  expect(ready.getAttribute('data-health')).toBe('ready');
});

test('BUTTO-A09-F09: shared ResizeObserver adapts detail below minSize and skips hidden 0x0 work', async () => {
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

  const group = await add(['Left', 'Center', 'Right'], {
    'resize-mode': 'adapt',
    'min-size': '240',
  });
  const caption = document.createElement('span');
  caption.slot = 'caption';
  caption.textContent = 'Text alignment';
  group.append(caption);
  await settle(group);

  // Hidden container (0x0) does zero work.
  const rendersBeforeHidden = group.perf.renders;
  report?.([{ target: group, contentRect: { width: 0, height: 0 } }]);
  await settle(group);
  expect(group.perf.renders).toBe(rendersBeforeHidden);
  expect(group.getState().compact).toBe(false);

  // Narrow container triggers compact mode.
  report?.([{ target: group, contentRect: { width: 160, height: 40 } }]);
  await settle(group);
  expect(group.getState().compact).toBe(true);
  expect(group.hasAttribute('data-compact')).toBe(true);

  // Identical size repeats do not trigger extra renders.
  const rendersAt160 = group.perf.renders;
  report?.([{ target: group, contentRect: { width: 160, height: 40 } }]);
  await settle(group);
  expect(group.perf.renders).toBe(rendersAt160);

  // Growing back restores full detail.
  report?.([{ target: group, contentRect: { width: 320, height: 40 } }]);
  await settle(group);
  expect(group.getState().compact).toBe(false);
  expect(group.hasAttribute('data-compact')).toBe(false);
});

test('BUTTO-A09-F10: stable data-testid hooks, complete getState() snapshot and removable hooks', async () => {
  const group = await add(['Bold', 'Italic'], {
    label: 'Format',
    mode: 'single',
    clearable: '',
  });
  expect(
    group.shadowRoot?.querySelector(
      `[data-testid="${WAR_BUTTON_GROUP_TEST_IDS.base}"]`,
    ),
  ).not.toBeNull();
  expect(
    group.shadowRoot?.querySelector(
      `[data-testid="${WAR_BUTTON_GROUP_TEST_IDS.group}"]`,
    ),
  ).not.toBeNull();
  expect(
    group.shadowRoot?.querySelector(
      `[data-testid="${WAR_BUTTON_GROUP_TEST_IDS.label}"]`,
    ),
  ).not.toBeNull();

  // Clicking a button records events and updates getState().
  const first = group.querySelector('war-button') as HTMLElement;
  first.click();
  await group.updateComplete;
  expect(group.eventLog.map((e) => e.type)).toContain('war-change');
  expect(group.getState()).toMatchObject({
    health: 'ready',
    label: 'Format',
    mode: 'single',
    buttonCount: 2,
    selectedValues: ['Bold'],
    connected: true,
  });

  // Turning off warButtonGroupTestHooks strips data-testid and stops event buffering.
  warButtonGroupTestHooks.enabled = false;
  const prod = await add(['A', 'B'], { label: 'Production', mode: 'single' });
  expect(prod.shadowRoot?.querySelector('[data-testid]')).toBeNull();
  (prod.querySelector('war-button') as HTMLElement).click();
  await prod.updateComplete;
  expect(prod.eventLog).toHaveLength(0);
});

test('BUTTO-A09-F11: fixedLocale and fake clock make formatting and timers deterministic', async () => {
  const a = await add(
    ['A', 'B', 'C', 'D', 'E'],
    {
      'max-points': '2',
      sampling: 'window',
      'fixed-locale': 'de-DE',
    },
  );
  const b = await add(
    ['A', 'B', 'C', 'D', 'E'],
    {
      'max-points': '2',
      sampling: 'window',
      'fixed-locale': 'de-DE',
    },
  );
  expect(part(a, 'summary')?.textContent).toBe(
    part(b, 'summary')?.textContent,
  );
  expect(a.effectiveLocale).toBe('de-DE');
  expect(BUTTON_GROUP_ENGINE_NOTES.length).toBeGreaterThanOrEqual(3);

  const clock = createButtonGroupFakeClock(100);
  const timed = await add(
    [],
    { mode: 'single', 'tooltip-delay': '250' },
    { clock },
  );
  const tipBtn = makeButton('Info', { tooltip: 'Helpful tip' });
  timed.append(tipBtn);
  await settle(timed);

  tipBtn.click();
  expect(timed.eventLog.at(-1)?.at).toBe(100);
  clock.tick(75);
  tipBtn.click();
  expect(timed.eventLog.at(-1)?.at).toBe(175);

  // Tooltip delay runs purely on the fake clock.
  tipBtn.dispatchEvent(
    new Event('pointerover', { bubbles: true, composed: true }),
  );
  expect(timed.getState().tooltipOpen).toBe(false);
  clock.tick(249);
  expect(timed.getState().tooltipOpen).toBe(false);
  clock.tick(1);
  expect(timed.getState().tooltipOpen).toBe(true);
});

test('BUTTO-A09-F12: referenceStates, seeded replay and off-by-default local diagnostics', async () => {
  expect(WarButtonGroup.referenceStates.length).toBeGreaterThanOrEqual(10);
  for (const ref of WarButtonGroup.referenceStates) {
    const group = await add(ref.buttons, {}, { ...ref.props });
    expect(group.getState().health).toBeDefined();
    group.remove();
  }

  // Deterministic replay from the same seed.
  const first = seededButtonGroupReferenceStates(42, 6).map((s) => s.id);
  const second = seededButtonGroupReferenceStates(42, 6).map((s) => s.id);
  expect(first).toEqual(second);

  // Off by default in production: no warnings collected, no event emitted.
  const quietEvents: unknown[] = [];
  const quiet = await add(['A'], { orientation: 'bogus' });
  quiet.addEventListener('war-button-group-diagnostics', (event) =>
    quietEvents.push((event as CustomEvent).detail),
  );
  const quietReport = quiet.diagnostics({ emit: true });
  expect(quietReport.localOnly).toBe(true);
  expect(quietReport.enabled).toBe(false);
  expect(quietReport.warnings).toEqual([]);
  expect(quietEvents).toHaveLength(0);

  // Enabled locally: records warnings and emits war-button-group-diagnostics when requested.
  WarButtonGroup.diagnosticsEnabled = true;
  const loudEvents: unknown[] = [];
  const loud = await add(['A'], { orientation: 'bogus' });
  loud.addEventListener('war-button-group-diagnostics', (event) =>
    loudEvents.push((event as CustomEvent).detail),
  );
  const loudReport = loud.diagnostics({ emit: true });
  expect(loudReport.localOnly).toBe(true);
  expect(loudReport.enabled).toBe(true);
  expect(loudReport.warnings.length).toBeGreaterThan(0);
  expect(loudReport.perf.renders).toBeGreaterThan(0);
  expect(loudEvents).toHaveLength(1);
});
