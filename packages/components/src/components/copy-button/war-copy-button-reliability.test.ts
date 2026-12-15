import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi,
  type Mock,
} from 'vitest';
import { WarCopyButton } from './war-copy-button.js';
import {
  COPY_BUTTON_REFERENCE_STATES,
  DEFAULT_RENDER_BUDGET_MS,
  createCopyFakeClock,
  createCopySeededRng,
  formatDeterministicCount,
  formatDeterministicTimestamp,
  getSharedCopyObserverStats,
  summarizeLargeData,
  summarizeLargeText,
  validateCopyInput,
} from './copy-reliability.js';

let clipboard: {
  writeText: Mock<(text: string) => Promise<void>>;
  write: Mock<(items: ClipboardItem[]) => Promise<void>>;
};

beforeEach(() => {
  clipboard = {
    writeText: vi.fn(() => Promise.resolve()),
    write: vi.fn(() => Promise.resolve()),
  };
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function mountButton(setup: (el: WarCopyButton) => void = () => {}) {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('COPY-A09-F01 — Rendering cost and frame budget', () => {
  test('tracks render metrics and stays within the documented frame budget', async () => {
    const clock = createCopyFakeClock(1000);
    const el = await mountButton((b) => {
      b.clock = clock;
      b.value = 'hello';
    });

    expect(el.renderBudget).toBe(DEFAULT_RENDER_BUDGET_MS);
    const perf = el.perf;
    expect(perf.renderCount).toBeGreaterThanOrEqual(1);
    expect(perf.budgetMs).toBe(DEFAULT_RENDER_BUDGET_MS);
    expect(perf.withinBudget).toBe(true);
    expect(perf.layoutReads).toBe(0);
  });

  test('batches rapid property updates into a single Lit render cycle', async () => {
    const el = await mountButton((b) => {
      b.value = 'initial';
    });
    const before = el.perf.renderCount;
    el.value = 'one';
    el.value = 'two';
    el.value = 'three';
    el.label = 'Copy batched';
    await el.updateComplete;

    expect(el.perf.renderCount).toBe(before + 1);
  });
});

describe('COPY-A09-F02 — Large data sets', () => {
  test('summarises large arrays with uniform, head-tail and window methods', () => {
    const data = Array.from({ length: 1000 }, (_, i) => `row-${i}`);

    const uniform = summarizeLargeData(data, {
      maxPoints: 10,
      sampling: 'uniform',
    });
    expect(uniform.items).toHaveLength(10);
    expect(uniform.items[0]).toBe('row-0');
    expect(uniform.items[9]).toBe('row-999');
    expect(uniform.summary.summarized).toBe(true);
    expect(uniform.summary.hiddenPoints).toBe(990);
    expect(uniform.summary.summaryText).toContain('990 hidden');

    const headTail = summarizeLargeData(data, {
      maxPoints: 6,
      sampling: 'head-tail',
    });
    expect(headTail.items).toEqual([
      'row-0',
      'row-1',
      'row-2',
      'row-997',
      'row-998',
      'row-999',
    ]);

    const windowed = summarizeLargeData(data, {
      maxPoints: 5,
      sampling: 'none',
      windowing: true,
      windowStart: 100,
    });
    expect(windowed.items).toEqual([
      'row-100',
      'row-101',
      'row-102',
      'row-103',
      'row-104',
    ]);
    expect(windowed.summary.windowStart).toBe(100);
  });

  test('handles empty data and exposes accessible summary notice on copy', async () => {
    const empty = summarizeLargeText('', {
      maxPoints: 10,
      sampling: 'uniform',
    });
    expect(empty.summary.summarized).toBe(false);
    expect(empty.summary.totalPoints).toBe(0);

    const el = await mountButton((b) => {
      b.values = Array.from({ length: 500 }, (_, i) => `item-${i}`);
      b.maxPoints = 20;
      b.sampling = 'head-tail';
    });

    const result = await el.copy();
    expect(result.ok).toBe(true);
    await el.updateComplete;
    expect(el.dataSummary?.summarized).toBe(true);
    expect(el.dataSummary?.keptPoints).toBe(20);
    expect(el.dataSummary?.hiddenPoints).toBe(480);
    const summaryEl = el.shadowRoot?.querySelector('[part=summary]');
    expect(summaryEl?.textContent).toContain('480 hidden');
  });
});

describe('COPY-A09-F03 — Incremental updates and animation', () => {
  test('reuses existing DOM button node on incremental updates and supports pause/resume', async () => {
    const el = await mountButton((b) => {
      b.value = 'v1';
      b.label = 'Copy v1';
    });
    const baseBefore = el.shadowRoot?.querySelector('[part=base]');

    el.applyUpdate({ value: 'v2', label: 'Copy v2' });
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part=base]')).toBe(baseBefore);
    expect(el.value).toBe('v2');

    el.pause();
    expect(el.paused).toBe(true);
    el.applyUpdate({ value: 'v3' });
    el.applyUpdate({ value: 'v4', hint: 'Cmd+C' });
    expect(el.value).toBe('v2'); // buffered while paused

    el.resume();
    await el.updateComplete;
    expect(el.paused).toBe(false);
    expect(el.value).toBe('v4');
    expect(el.hint).toBe('Cmd+C');
  });

  test('disables animation via animateUpdates=false', async () => {
    const el = await mountButton((b) => {
      b.animateUpdates = false;
      b.animation = 'pulse';
    });
    expect(el.getAttribute('data-animate')).toBe('off');
  });
});

describe('COPY-A09-F04 — Memory and cleanup', () => {
  test('cleans up all resources on disconnect/destroy and survives 100 mount cycles', async () => {
    const el = new WarCopyButton();
    el.clipboard = clipboard;
    el.value = 'leak-check';

    for (let i = 0; i < 100; i += 1) {
      document.body.append(el);
      await el.updateComplete;
      el.remove();
    }

    expect(el.activeResources).toBe(0);
    expect(getSharedCopyObserverStats().resizeSubscribers).toBe(0);
    expect(getSharedCopyObserverStats().intersectionSubscribers).toBe(0);

    // Re-attaching still works cleanly
    document.body.append(el);
    await el.updateComplete;
    const res = await el.copy();
    expect(res.ok).toBe(true);

    el.destroy();
    expect(el.activeResources).toBe(0);
  });

  test('restores focus to previous element when removed while focused', async () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Previous';
    document.body.append(trigger);
    trigger.focus();

    const el = await mountButton((b) => {
      b.value = 'focus-restore';
    });
    const base = el.shadowRoot?.querySelector<HTMLButtonElement>('[part=base]');
    base?.dispatchEvent(new FocusEvent('focus', { relatedTarget: trigger }));
    base?.focus();

    el.remove();
    expect(document.activeElement).toBe(trigger);
  });
});

describe('COPY-A09-F05 — Many instances on one page', () => {
  test('shares a single ResizeObserver and IntersectionObserver across many instances', async () => {
    const resizeInstances: unknown[] = [];
    const intersectionInstances: unknown[] = [];

    class FakeResizeObserver {
      constructor() {
        resizeInstances.push(this);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    class FakeIntersectionObserver {
      constructor() {
        intersectionInstances.push(this);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);

    const buttons: WarCopyButton[] = [];
    for (let i = 0; i < 60; i += 1) {
      const b = new WarCopyButton();
      b.value = `cell-${i}`;
      b.lazyParts = true;
      b.sharedObservers = true;
      document.body.append(b);
      buttons.push(b);
    }
    await Promise.all(buttons.map((b) => b.updateComplete));

    const stats = getSharedCopyObserverStats();
    expect(stats.resizeSubscribers).toBe(60);
    expect(stats.intersectionSubscribers).toBe(60);
    expect(stats.resizeObserverCount).toBe(1);
    expect(stats.intersectionObserverCount).toBe(1);
    expect(resizeInstances).toHaveLength(1);
    expect(intersectionInstances).toHaveLength(1);

    // Accessibility remains intact even when lazyParts defers popovers
    expect(buttons[0]?.shadowRoot?.querySelector('[part=base]')?.tagName).toBe(
      'BUTTON',
    );

    for (const b of buttons) b.remove();
    expect(getSharedCopyObserverStats().resizeSubscribers).toBe(0);
    expect(getSharedCopyObserverStats().intersectionSubscribers).toBe(0);
    vi.unstubAllGlobals();
  });
});

describe('COPY-A09-F06 — Lazy loading of features', () => {
  test('loads rare features on demand, announces placeholder and falls back on failure', async () => {
    const events: string[] = [];
    const el = await mountButton((b) => {
      b.lazy = true;
      b.value = 'lazy-demo';
    });
    el.addEventListener('war-copy-button-lazy-load', (e) => {
      const detail = (e as CustomEvent<{ state: string }>).detail;
      events.push(detail.state);
    });

    const ok = await el.loadFeature('export');
    expect(ok.loaded).toBe(true);
    expect(ok.fallback).toBe(false);
    expect(el.getFeatureState('export')).toBe('loaded');
    expect(events).toEqual(['loading', 'loaded']);

    // Offline / failing loader falls back cleanly without breaking copy
    el.lazyFeatureLoader = () => Promise.reject(new Error('offline'));
    const fail = await el.loadFeature('formatter');
    expect(fail.loaded).toBe(false);
    expect(fail.fallback).toBe(true);
    expect(el.getFeatureState('formatter')).toBe('fallback');
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[part=placeholder]')?.textContent,
    ).toContain('unavailable');
    expect((await el.copy()).ok).toBe(true);
  });
});

describe('COPY-A09-F07 — Error boundaries and recovery', () => {
  test('contains formatter/handler errors, preserves lastGoodValue and recovers via retry()', async () => {
    let shouldFail = false;
    const boundaryEvents: unknown[] = [];

    const el = await mountButton((b) => {
      b.value = 'good-payload';
      b.transform = (text) => {
        if (shouldFail) throw new Error('formatter exploded');
        return text.toUpperCase();
      };
    });
    el.addEventListener('war-copy-button-error', (e) => {
      boundaryEvents.push((e as CustomEvent).detail);
    });

    // First copy succeeds and records lastGoodValue
    const first = await el.copy();
    expect(first.ok).toBe(true);
    expect(el.errorState.lastGoodValue).toBe('GOOD-PAYLOAD');

    // Inject fault
    shouldFail = true;
    const second = await el.copy();
    expect(second.ok).toBe(false);
    expect(el.errorState.hasError).toBe(true);
    expect(el.errorState.lastGoodValue).toBe('GOOD-PAYLOAD');
    expect(boundaryEvents).toHaveLength(1);

    // Fix fault and retry
    shouldFail = false;
    const third = await el.retry();
    expect(third.ok).toBe(true);
    expect(el.errorState.hasError).toBe(false);
    expect(el.errorState.retryCount).toBe(1);
  });

  test('captureError contains external renderer exceptions cleanly', async () => {
    const el = await mountButton((b) => {
      b.value = 'stable';
    });
    el.captureError('custom-tooltip', new Error('tooltip crash'));
    await el.updateComplete;
    expect(el.state).toBe('error');
    expect(el.errorState.hasError).toBe(true);
    expect(el.errorState.source).toBe('custom-tooltip');
  });
});

describe('COPY-A09-F08 — Empty, loading and invalid data states', () => {
  test('handles empty, loading, partial and invalid states without throwing', async () => {
    expect(validateCopyInput(null)).toEqual({
      valid: true,
      empty: true,
      text: '',
    });
    expect(validateCopyInput(Number.NaN).valid).toBe(false);
    expect(validateCopyInput(Number.POSITIVE_INFINITY).valid).toBe(false);

    const el = await mountButton((b) => {
      b.value = '';
      b.emptyContent = 'Enter text to copy';
    });
    expect(el.dataState).toBe('empty');
    expect(
      el.shadowRoot?.querySelector('[part=state-message]')?.textContent,
    ).toBe('Enter text to copy');

    el.loading = true;
    await el.updateComplete;
    expect(el.dataState).toBe('loading');

    el.loading = false;
    el.invalid = true;
    el.invalidContent = 'Invalid JSON payload';
    await el.updateComplete;
    expect(el.dataState).toBe('invalid');
    expect(
      el.shadowRoot?.querySelector('[part=base]')?.getAttribute('aria-invalid'),
    ).toBe('true');
    expect(
      el.shadowRoot?.querySelector('[part=state-message]')?.textContent,
    ).toBe('Invalid JSON payload');

    el.invalid = false;
    el.value = 'chunk-1';
    el.partial = true;
    await el.updateComplete;
    expect(el.dataState).toBe('partial');
  });
});

describe('COPY-A09-F09 — Resize and container responsiveness', () => {
  test('adapts to container size via shared ResizeObserver and ignores zero-size hidden containers', async () => {
    let resizeCb: ResizeObserverCallback | undefined;
    class FakeResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        resizeCb = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);

    const resized: Array<{ width: number; height: number; compact: boolean }> =
      [];
    const el = await mountButton((b) => {
      b.value = 'responsive';
      b.hint = 'Cmd+C';
      b.minSize = 140;
      b.resizeMode = 'auto';
    });
    el.addEventListener('war-copy-button-resize', (e) => {
      resized.push(
        (e as CustomEvent<{ width: number; height: number; compact: boolean }>)
          .detail,
      );
    });

    // Hidden container (0x0) does no work
    resizeCb?.(
      [
        {
          target: el,
          contentRect: { width: 0, height: 0 } as DOMRectReadOnly,
        } as unknown as ResizeObserverEntry,
      ],
      {} as ResizeObserver,
    );
    expect(resized).toHaveLength(0);

    // Narrow container switches to compact
    resizeCb?.(
      [
        {
          target: el,
          contentRect: { width: 90, height: 36 } as DOMRectReadOnly,
        } as unknown as ResizeObserverEntry,
      ],
      {} as ResizeObserver,
    );
    await el.updateComplete;
    expect(resized).toHaveLength(1);
    expect(resized[0]?.compact).toBe(true);
    expect(el.hasAttribute('data-compact')).toBe(true);

    // Same size does not re-emit
    resizeCb?.(
      [
        {
          target: el,
          contentRect: { width: 90, height: 36 } as DOMRectReadOnly,
        } as unknown as ResizeObserverEntry,
      ],
      {} as ResizeObserver,
    );
    expect(resized).toHaveLength(1);

    vi.unstubAllGlobals();
  });
});

describe('COPY-A09-F10 — Test hooks and stable selectors', () => {
  test('exposes stable data-testid selectors, complete state snapshot and removable event log', async () => {
    const el = await mountButton((b) => {
      b.value = 'snapshot-me';
      b.testHooks = true;
    });

    expect(
      el.shadowRoot?.querySelector('[data-testid="copy-button-base"]'),
    ).toBeTruthy();
    expect(
      el.shadowRoot?.querySelector('[data-testid="copy-button-label"]'),
    ).toBeTruthy();

    await el.copy();
    const snap = el.getState();
    expect(snap.state).toBe('success');
    expect(snap.count).toBe(1);
    expect(snap.valueLength).toBe(11);
    expect(el.eventLog.length).toBeGreaterThanOrEqual(2);

    // Production builds can disable test hooks
    el.testHooks = false;
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[data-testid="copy-button-base"]'),
    ).toBeNull();
    expect(el.eventLog).toEqual([]);
  });
});

describe('COPY-A09-F11 — Deterministic output and fake time', () => {
  test('produces identical output with fake clock and fixed locale', async () => {
    const clock = createCopyFakeClock(1_700_000_000_000);
    const el = await mountButton((b) => {
      b.clock = clock;
      b.fixedLocale = 'en-US';
      b.value = 'deterministic';
      b.successDuration = 1500;
      b.showCount = true;
    });

    await el.copy();
    expect(el.state).toBe('success');
    expect(el.eventLog.at(-1)?.timestamp).toBe(1_700_000_000_000);

    // Advance fake clock just before expiry
    clock.advance(1499);
    expect(el.state).toBe('success');

    // Advance 1ms more: resets deterministically
    clock.advance(1);
    expect(el.state).toBe('idle');

    expect(formatDeterministicCount(42, 'en-US')).toBe('42');
    expect(formatDeterministicTimestamp(1_700_000_000_000, 'en-US')).toBe(
      '11/14/2023, 22:13:20',
    );
  });
});

describe('COPY-A09-F12 — Visual regression and diagnostics', () => {
  test('ships reference states, keeps diagnostics local and off by default, and replays failing seeds', async () => {
    expect(COPY_BUTTON_REFERENCE_STATES.length).toBeGreaterThanOrEqual(10);
    expect(WarCopyButton.referenceStates).toBe(COPY_BUTTON_REFERENCE_STATES);

    const el = await mountButton((b) => {
      b.value = 'diag-test';
    });
    // Off by default in production
    expect(el.diagnosticsEnabled).toBe(false);
    expect(el.shadowRoot?.querySelector('[part=diagnostics]')).toBeNull();

    const diagEvents: unknown[] = [];
    el.addEventListener('war-copy-button-diagnostics', (e) => {
      diagEvents.push((e as CustomEvent).detail);
    });

    // Calling diagnostics() stays local and emits only when enabled
    const quietReport = el.diagnostics({ seed: 107 });
    expect(quietReport.localOnly).toBe(true);
    expect(diagEvents).toHaveLength(0);

    el.diagnosticsEnabled = true;
    await el.updateComplete;
    const panel = el.shadowRoot?.querySelector('[part=diagnostics]');
    expect(panel).toBeTruthy();

    // Replay failing seed (107 = invalid reference state)
    const replayed = el.replaySeed(107);
    expect(replayed.seed).toBe(107);
    expect(replayed.localOnly).toBe(true);
    expect(el.invalid).toBe(true);
    expect(replayed.warnings.length).toBeGreaterThanOrEqual(1);
    expect(diagEvents).toHaveLength(1);

    // Deterministic seeded RNG produces identical sequence
    const rngA = createCopySeededRng(42);
    const rngB = createCopySeededRng(42);
    expect([rngA(), rngA(), rngA()]).toEqual([rngB(), rngB(), rngB()]);
  });
});
