import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  BACK_TO_TOP_ENGINE_NOTES,
  DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS,
  WAR_BACK_TO_TOP_REFERENCE_STATES,
  WAR_BACK_TO_TOP_TEST_IDS,
  WarBackToTop,
  createBackToTopFakeClock,
  isInvalidBackToTopValue,
  seededBackToTopReferenceStates,
  sharedBackToTopNumberFormat,
  summariseBackToTopCount,
  warBackToTopTestHooks,
  windowBackToTopSections,
} from './exports.js';

const mounted: HTMLElement[] = [];

async function mount(
  attrs: Record<string, string> = {},
): Promise<WarBackToTop> {
  const el = document.createElement('war-back-to-top') as WarBackToTop;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.append(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  while (mounted.length > 0) mounted.pop()?.remove();
  WarBackToTop.testHooks = true;
  WarBackToTop.diagnosticsEnabled = false;
  vi.restoreAllMocks();
});

describe('BACK-A09-F01 Rendering cost and frame budget', () => {
  test('batches synchronous updates into a single render within budget', async () => {
    const el = await mount({ mode: 'inline', visible: 'true' });
    const before = el.perf.renders;
    expect(el.perf.budgetMs).toBe(DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS);

    el.label = 'Top';
    el.badge = 5;
    el.showLabel = true;
    await el.updateComplete;

    expect(el.perf.renders).toBe(before + 1);
    expect(el.perf.layoutReads).toBe(0);
    expect(el.perf.averageMs).toBeGreaterThanOrEqual(0);
    expect(el.perf.maxMs).toBeGreaterThanOrEqual(el.perf.lastMs);
  });

  test('tracks overBudget renders when clock exceeds render-budget', async () => {
    let now = 0;
    const el = document.createElement('war-back-to-top') as WarBackToTop;
    el.clock = {
      now: () => {
        now += 25;
        return now;
      },
      setTimeout: (cb, d) => setTimeout(cb, d),
      clearTimeout: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
    };
    el.renderBudget = 10;
    document.body.append(el);
    mounted.push(el);
    await el.updateComplete;

    expect(el.perf.budgetMs).toBe(10);
    expect(el.perf.overBudget).toBeGreaterThanOrEqual(1);
    expect(el.perf.lastMs).toBe(25);
  });
});

describe('BACK-A09-F02 Large data sets', () => {
  test('summarises large badge counts using cap, compact, round and window methods', () => {
    expect(
      summariseBackToTopCount(1_500_000, {
        maxPoints: 999,
        sampling: 'cap',
        locale: 'en-US',
      }),
    ).toMatchObject({
      summarised: true,
      text: '999+',
      hidden: 1_499_001,
      method: 'cap',
    });

    expect(
      summariseBackToTopCount(1_500_000, {
        maxPoints: 999,
        sampling: 'compact',
        locale: 'en-US',
      }),
    ).toMatchObject({
      summarised: true,
      text: '≈1.5M',
      method: 'compact',
    });

    expect(
      summariseBackToTopCount(1_234_567, {
        maxPoints: 999,
        sampling: 'round',
        locale: 'en-US',
      }),
    ).toMatchObject({
      summarised: true,
      text: '≈1,200,000',
      method: 'round',
    });

    expect(
      summariseBackToTopCount(10_000, {
        maxPoints: 50,
        sampling: 'window',
        locale: 'en-US',
      }),
    ).toMatchObject({
      summarised: true,
      text: '1–50 / 10,000',
      hidden: 9950,
      method: 'window',
    });

    expect(
      summariseBackToTopCount(42, { maxPoints: 100, sampling: 'cap' }),
    ).toMatchObject({ summarised: false, text: '42', hidden: 0 });
  });

  test('renders summarised badge and exposes accessible summary text', async () => {
    const el = await mount({
      mode: 'inline',
      visible: 'true',
      'max-points': '999',
      sampling: 'compact',
      badge: '1500000',
      'fixed-locale': 'en-US',
    });

    const badge = el.shadowRoot?.querySelector('[part="badge"]');
    const button = el.shadowRoot?.querySelector('[part="base"]');
    expect(badge?.textContent?.trim()).toBe('≈1.5M');
    expect(button?.getAttribute('aria-label')).toContain('summarised');
    expect((await el.getBadgeSummary()).summarised).toBe(true);
  });

  test('windows and samples large section datasets accurately', () => {
    const items = Array.from({ length: 10_000 }, (_, i) => `section-${i + 1}`);
    const windowed = windowBackToTopSections(items, {
      maxPoints: 20,
      offset: 100,
      method: 'window',
    });
    expect(windowed.visible).toHaveLength(20);
    expect(windowed.visible[0]).toBe('section-101');
    expect(windowed.hidden).toBe(9980);
    expect(windowed.summaryText).toContain('101–120 of 10000');

    const sampled = windowBackToTopSections(items, {
      maxPoints: 10,
      method: 'sample',
    });
    expect(sampled.visible).toHaveLength(10);
    expect(sampled.visible[0]).toBe('section-1');
    expect(sampled.visible[9]).toBe('section-10000');
    expect(sampled.hidden).toBe(9990);
    expect(sampled.summaryText).toContain('Sampled 10 of 10000');

    const empty = windowBackToTopSections([], { maxPoints: 10 });
    expect(empty.summarised).toBe(false);
    expect(empty.summaryText).toBe('No sections');
  });
});

describe('BACK-A09-F03 Incremental updates and animation', () => {
  test('updateData applies multiple changes in one render and reuses the base button', async () => {
    const el = await mount({ mode: 'inline', visible: 'true' });
    const buttonBefore = el.shadowRoot?.querySelector('[part="base"]');
    const rendersBefore = el.perf.renders;

    await el.updateData({
      label: 'Jump up',
      showLabel: true,
      badge: 7,
      unknownKey: 'ignored',
    });

    const buttonAfter = el.shadowRoot?.querySelector('[part="base"]');
    expect(buttonAfter).toBe(buttonBefore);
    expect(el.perf.renders).toBe(rendersBefore + 1);
    expect(el.label).toBe('Jump up');
    expect(el.badge).toBe(7);
  });

  test('pause suspends renders and resume flushes coalesced changes in one render', async () => {
    const el = await mount({ mode: 'inline', visible: 'true' });
    const rendersBefore = el.perf.renders;

    el.pause();
    expect(el.paused).toBe(true);
    expect(el.hasAttribute('paused')).toBe(true);

    el.badge = 1;
    el.badge = 2;
    el.label = 'Paused update';
    await el.updateComplete;
    expect(el.perf.renders).toBe(rendersBefore);

    el.resume();
    expect(el.paused).toBe(false);
    expect(el.hasAttribute('paused')).toBe(false);
    await el.updateComplete;
    expect(el.perf.renders).toBe(rendersBefore + 1);
    expect(el.shadowRoot?.querySelector('[part="badge"]')?.textContent).toBe(
      '2',
    );
  });

  test('animated="false" disables animations and reflects data-animate="off"', async () => {
    const el = await mount({
      mode: 'inline',
      visible: 'true',
      animated: 'false',
    });
    expect(el.animated).toBe(false);
    expect(el.getAttribute('data-animate')).toBe('off');
  });
});

describe('BACK-A09-F04 Memory and cleanup', () => {
  test('survives rapid mount and unmount cycles with no leaked listeners or timers', async () => {
    const clock = createBackToTopFakeClock(0);
    const el = document.createElement('war-back-to-top') as WarBackToTop;
    el.clock = clock;
    el.tooltip = 'Return to top';
    el.tooltipDelayMs = 300;
    el.delayMs = 200;

    for (let i = 0; i < 50; i += 1) {
      document.body.append(el);
      await el.updateComplete;
      el.remove();
    }
    expect(clock.pending).toBe(0);

    document.body.append(el);
    mounted.push(el);
    await el.updateComplete;
    expect(el.isConnected).toBe(true);
    el.show();
    expect(el.shown).toBe(true);
  });

  test('destroy clears timers, removes element and restores focus to focusReturn', async () => {
    const clock = createBackToTopFakeClock(0);
    const opener = document.createElement('button');
    opener.textContent = 'Opener';
    document.body.append(opener);
    mounted.push(opener);

    const el = await mount({
      mode: 'inline',
      visible: 'true',
      tooltip: 'Back',
    });
    el.clock = clock;
    el.focusReturn = opener;
    el.focus();
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));

    el.destroy();
    expect(el.isConnected).toBe(false);
    expect(clock.pending).toBe(0);
    expect(document.activeElement).toBe(opener);
    expect(el.eventLog).toHaveLength(0);
  });
});

describe('BACK-A09-F05 Many instances on one page', () => {
  test('shares a single IntersectionObserver across many lazy-parts instances', async () => {
    let created = 0;
    let observed = 0;
    let unobserved = 0;
    let lastCb: IntersectionObserverCallback | undefined;
    class FakeIO {
      constructor(cb: IntersectionObserverCallback) {
        created += 1;
        lastCb = cb;
      }
      observe(): void {
        observed += 1;
      }
      unobserve(): void {
        unobserved += 1;
      }
      disconnect(): void {
        // noop
      }
    }
    vi.stubGlobal('IntersectionObserver', FakeIO);

    const instances: WarBackToTop[] = [];
    for (let i = 0; i < 20; i += 1) {
      instances.push(
        await mount({
          mode: 'inline',
          visible: 'true',
          progress: '',
          'lazy-parts': '',
        }),
      );
    }

    expect(created).toBe(1);
    expect(observed).toBe(20);
    // Heavy progress ring is deferred until visible, while base button stays accessible
    expect(instances[0]!.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
    expect(instances[0]!.shadowRoot?.querySelector('[part="ring"]')).toBeNull();

    // Mark first instance visible
    lastCb?.(
      [{ target: instances[0]!, isIntersecting: true } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    await instances[0]!.updateComplete;
    expect(instances[0]!.shadowRoot?.querySelector('[part="ring"]')).not.toBeNull();

    for (const inst of instances) inst.remove();
    expect(unobserved).toBe(20);
    expect((await WarBackToTop.observerStats()).visibilityTargets).toBe(0);
  });

  test('shares Intl.NumberFormat instances per locale', () => {
    const a = sharedBackToTopNumberFormat('en-US');
    const b = sharedBackToTopNumberFormat('en-US');
    expect(a).toBe(b);
  });
});

describe('BACK-A09-F06 Lazy loading of features', () => {
  test('loads features on demand, shows polite placeholder, and falls back on failure', async () => {
    const el = await mount({ mode: 'inline', visible: 'true' });

    let resolveLoader!: (value: unknown) => void;
    let calls = 0;
    el.registerFeature('analytics', () => {
      calls += 1;
      return new Promise((resolve) => {
        resolveLoader = resolve;
      });
    });

    expect(calls).toBe(0);
    expect(el.featureList).toEqual([
      { name: 'analytics', state: 'idle', loads: 0 },
    ]);

    const p1 = el.loadFeature('analytics');
    const p2 = el.loadFeature('analytics');
    await el.updateComplete;

    expect(calls).toBe(1);
    const placeholder = el.shadowRoot?.querySelector(
      '[part="feature-placeholder"]',
    );
    expect(placeholder?.getAttribute('aria-live')).toBe('polite');

    resolveLoader({ version: 1 });
    expect(await Promise.all([p1, p2])).toEqual([true, true]);
    expect(el.getFeatureResult('analytics')).toEqual({ version: 1 });

    // Failing loader falls back safely without throwing
    el.registerFeature('broken', () => Promise.reject(new Error('offline')));
    const ok = await el.loadFeature('broken');
    expect(ok).toBe(false);
    await Promise.resolve();
    await el.updateComplete;
    expect(el.errorState?.source).toBe('feature:broken');
  });
});

describe('BACK-A09-F07 Error boundaries and recovery', () => {
  test('contains faults, emits war-back-to-top-error, announces and recovers via retry()', async () => {
    const el = await mount({ mode: 'inline', visible: 'true' });
    const errors: unknown[] = [];
    el.addEventListener('war-back-to-top-error', (e) => {
      errors.push((e as CustomEvent).detail);
    });

    el.reportError('tooltip', new Error('formatter crashed'));
    await Promise.resolve();
    await el.updateComplete;

    expect(el.health).toBe('error');
    expect(el.errorState).toMatchObject({
      source: 'tooltip',
      message: 'formatter crashed',
      count: 1,
    });
    expect(errors).toHaveLength(1);
    const retryBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
      '[part="retry"]',
    );
    expect(retryBtn).not.toBeNull();
    expect(
      el.shadowRoot?.querySelector('[part="state-message"]')?.getAttribute('role'),
    ).toBe('alert');

    retryBtn?.click();
    await el.updateComplete;
    expect(el.health).toBe('ready');
    expect(el.errorState).toBeUndefined();
    expect(el.retry()).toBe(false);
  });
});

describe('BACK-A09-F08 Empty, loading and invalid data states', () => {
  test('exposes designed states for empty, loading, partial and invalid values without throwing', async () => {
    expect(isInvalidBackToTopValue(Number.NaN)).toBe(true);
    expect(isInvalidBackToTopValue(-5)).toBe(true);
    expect(isInvalidBackToTopValue('abc')).toBe(true);
    expect(isInvalidBackToTopValue(null)).toBe(false);
    expect(isInvalidBackToTopValue(10)).toBe(false);

    const el = await mount({
      mode: 'inline',
      visible: 'true',
      'empty-message': 'No scroll target yet',
    });
    expect(el.health).toBe('empty');
    expect(
      el.shadowRoot?.querySelector('[part="state-message"]')?.textContent,
    ).toContain('No scroll target yet');

    el.emptyMessage = '';
    el.partial = true;
    await el.updateComplete;
    expect(el.health).toBe('partial');

    el.partial = false;
    el.loading = true;
    await el.updateComplete;
    expect(el.health).toBe('loading');
    expect(
      el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('aria-busy'),
    ).toBe('true');

    el.loading = false;
    el.invalid = true;
    el.invalidMessage = 'Invalid scroll offset';
    await el.updateComplete;
    expect(el.health).toBe('invalid');
    expect(
      el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('aria-invalid'),
    ).toBe('true');
    expect(
      el.shadowRoot?.querySelector('[part="state-message"]')?.textContent,
    ).toContain('Invalid scroll offset');

    // NaN / negative badge never throws and marks invalid
    el.invalid = false;
    el.badge = -3;
    await el.updateComplete;
    expect(el.badge).toBe(0);
    expect(el.health).toBe('invalid');
  });
});

describe('BACK-A09-F09 Resize and container responsiveness', () => {
  test('uses shared ResizeObserver, ignores 0x0 hidden containers and adapts below minSize', async () => {
    const resizeCbs: ResizeObserverCallback[] = [];
    let created = 0;
    class FakeRO {
      constructor(cb: ResizeObserverCallback) {
        created += 1;
        resizeCbs.push(cb);
      }
      observe(): void {
        // noop
      }
      unobserve(): void {
        // noop
      }
      disconnect(): void {
        // noop
      }
    }
    const notifyResize = (target: Element, width: number, height: number) => {
      for (const cb of resizeCbs) {
        cb(
          [{ target, contentRect: { width, height } } as unknown as ResizeObserverEntry],
          {} as ResizeObserver,
        );
      }
    };
    vi.stubGlobal('ResizeObserver', FakeRO);

    const el = await mount({
      mode: 'inline',
      visible: 'true',
      'show-label': '',
      'resize-mode': 'adapt',
      'min-size': '160',
    });
    expect(created).toBeGreaterThanOrEqual(1);
    const rendersBefore = el.perf.renders;

    // Hidden container (0x0) does no work
    notifyResize(el, 0, 0);
    await el.updateComplete;
    expect(el.perf.renders).toBe(rendersBefore);

    // Narrow container adapts to compact
    notifyResize(el, 120, 48);
    await el.updateComplete;
    expect(el.hasAttribute('data-compact')).toBe(true);
    expect(el.shadowRoot?.querySelector('[part="label"]')).toBeNull();

    // Same size does no extra work
    const afterCompact = el.perf.renders;
    notifyResize(el, 120, 48);
    await el.updateComplete;
    expect(el.perf.renders).toBe(afterCompact);

    // Wider container restores label
    notifyResize(el, 240, 48);
    await el.updateComplete;
    expect(el.hasAttribute('data-compact')).toBe(false);
    expect(el.shadowRoot?.querySelector('[part="label"]')).not.toBeNull();
  });
});

describe('BACK-A09-F10 Test hooks and stable selectors', () => {
  test('exposes stable data-testid, complete getState() snapshot, eventLog, and strips hooks when disabled', async () => {
    const el = await mount({ mode: 'inline', visible: 'true', label: 'Top' });
    expect(
      el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('data-testid'),
    ).toBe(WAR_BACK_TO_TOP_TEST_IDS.base);

    el.announce('Back at top');
    expect(el.eventLog.some((e) => e.type === 'war-announce')).toBe(true);

    const snapshot = el.getState();
    expect(snapshot).toMatchObject({
      health: 'ready',
      shown: true,
      label: 'Top',
      mode: 'inline',
      connected: true,
    });

    WarBackToTop.testHooks = false;
    expect(warBackToTopTestHooks.enabled).toBe(false);
    el.label = 'Updated';
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('data-testid'),
    ).toBeNull();
  });
});

describe('BACK-A09-F11 Deterministic output and fake time', () => {
  test('produces identical timestamps and formatting with fake clock and fixedLocale', async () => {
    const clock = createBackToTopFakeClock(1000);
    const el = document.createElement('war-back-to-top') as WarBackToTop;
    el.clock = clock;
    el.fixedLocale = 'de-DE';
    el.mode = 'inline';
    el.visible = true;
    el.tooltip = 'Nach oben';
    el.tooltipDelayMs = 250;
    document.body.append(el);
    mounted.push(el);
    await el.updateComplete;

    expect(el.effectiveLocale).toBe('de-DE');
    expect(el.formatNumber(1234.5)).toBe('1.234,5');

    el.shadowRoot
      ?.querySelector('[part="base"]')
      ?.dispatchEvent(new Event('pointerenter'));
    clock.tick(200);
    await el.updateComplete;
    expect(el.getState().tooltipOpen).toBe(false);

    clock.tick(50);
    await el.updateComplete;
    expect(el.getState().tooltipOpen).toBe(true);
    expect(BACK_TO_TOP_ENGINE_NOTES.length).toBeGreaterThanOrEqual(3);
  });
});

describe('BACK-A09-F12 Visual regression and diagnostics', () => {
  test('provides reference states, deterministic seeded replay, and local-only diagnostics', async () => {
    expect((await WarBackToTop.getReferenceStates()).length).toBe(
      WAR_BACK_TO_TOP_REFERENCE_STATES.length,
    );
    expect((await WarBackToTop.getReferenceStates()).length).toBeGreaterThanOrEqual(10);

    const run1 = seededBackToTopReferenceStates(42, 6).map((s) => s.id);
    const run2 = seededBackToTopReferenceStates(42, 6).map((s) => s.id);
    expect(run1).toEqual(run2);

    const el = await mount({ mode: 'inline', visible: 'true' });
    // Off by default in production
    const offReport = el.diagnostics({ emit: true });
    expect(offReport.localOnly).toBe(true);
    expect(offReport.enabled).toBe(false);
    expect(offReport.warnings).toEqual([]);

    // Enabled locally
    el.diagnosticsEnabled = true;
    const emitted: unknown[] = [];
    el.addEventListener('war-back-to-top-diagnostics', (e) => {
      emitted.push((e as CustomEvent).detail);
    });
    await el.updateData({ nonexistent: 123 });
    const onReport = el.diagnostics({ emit: true });
    expect(onReport.enabled).toBe(true);
    expect(onReport.localOnly).toBe(true);
    expect(onReport.warnings.length).toBeGreaterThanOrEqual(1);
    expect(emitted).toHaveLength(1);
  });
});
