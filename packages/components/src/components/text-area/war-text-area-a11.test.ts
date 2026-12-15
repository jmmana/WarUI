import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  TEXT_AREA_MAX_EVENT_LOG_ENTRIES,
  TEXT_AREA_RENDER_BUDGET_MS,
  WAR_TEXT_AREA_ENGINE_NOTES,
  WAR_TEXT_AREA_REFERENCE_STATES,
  WarTextArea,
  getTextAreaSharedObserverStats,
  registerWarTextArea,
  summarizeTextAreaLargeData,
  type WarTextAreaContainerResizeDetail,
  type WarTextAreaErrorDetail,
  type WarTextAreaFeatureLoadDetail,
  type WarTextAreaIncrementalUpdateDetail,
  type WarTextAreaPerfDetail,
  type WarTextAreaRetryDetail,
} from './exports.js';

registerWarTextArea();

async function mount(
  htmlStr = '<war-text-area></war-text-area>',
  parent: HTMLElement = document.body,
): Promise<WarTextArea> {
  const container = document.createElement('div');
  container.innerHTML = htmlStr;
  parent.append(container);
  const el = container.querySelector('war-text-area') as WarTextArea;
  await el.updateComplete;
  return el;
}

function getTextarea(el: WarTextArea): HTMLTextAreaElement {
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) throw new Error('Expected inner textarea');
  return ta;
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('WarTextArea (TEXTAREA-A11)', () => {
  describe('TEXTA-A11-F01 — Rendering cost and frame budget', () => {
    it('tracks render budget, batches layout syncs, emits perf event when over budget, and never delays announcements', async () => {
      let tick = 1000;
      const el = await mount('<war-text-area label="Budget field" auto-grow></war-text-area>');
      el.clock = () => tick;
      el.renderBudget = TEXT_AREA_RENDER_BUDGET_MS;

      const perfEvents: WarTextAreaPerfDetail[] = [];
      el.addEventListener('war-text-area-perf', (e) => {
        perfEvents.push((e as CustomEvent<WarTextAreaPerfDetail>).detail);
      });

      // Normal fast update stays within 16ms budget
      el.value = 'Fast update';
      await el.updateComplete;
      expect(el.perf.renderBudgetMs).toBe(16);
      expect(el.perf.withinBudget).toBe(true);
      expect(el.perf.renderCount).toBeGreaterThanOrEqual(2);
      expect(perfEvents.length).toBe(0);

      // Coalesced rapid layout syncs count as a single batch
      const internal = el as unknown as {
        scheduleBatchedLayoutSync: (
          reasons: readonly ('autogrow' | 'scroll' | 'gutter')[],
        ) => void;
      };
      const beforeBatches = el.perf.batchedUpdates;
      internal.scheduleBatchedLayoutSync(['autogrow']);
      internal.scheduleBatchedLayoutSync(['scroll']);
      internal.scheduleBatchedLayoutSync(['gutter']);
      expect(el.perf.batchedUpdates).toBe(beforeBatches + 1);

      // Simulate a throttled frame exceeding renderBudget
      el.renderBudget = 10;
      el.clock = () => {
        tick += 25;
        return tick;
      };
      el.value = 'Slow frame update';
      await el.updateComplete;
      expect(el.perf.overBudgetCount).toBeGreaterThanOrEqual(1);
      expect(el.perf.yieldedFrames).toBeGreaterThanOrEqual(1);
      expect(perfEvents.length).toBeGreaterThanOrEqual(1);
      expect(perfEvents.at(-1)?.overBudget).toBe(true);

      // Announcements still flush on schedule regardless of frame budget pressure
      vi.useFakeTimers();
      const announces: string[] = [];
      el.addEventListener('war-text-area-announce', (e) => {
        announces.push((e as CustomEvent<{ message: string }>).detail.message);
      });
      el.announce('Budget alert');
      vi.advanceTimersByTime(200);
      expect(announces).toContain('Budget alert');
    });
  });

  describe('TEXTA-A11-F02 — Large data sets', () => {
    it('supports windowing, head-tail, stride, and summary modes and exposes accessible summaries', async () => {
      const large = Array.from({ length: 1200 }, (_, i) => `line-${i + 1}`).join(
        '\n',
      );
      const headTail = summarizeTextAreaLargeData(large, {
        maxPoints: 200,
        sampling: 'head-tail',
      });
      expect(headTail.summarized).toBe(true);
      expect(headTail.method).toBe('head-tail');
      expect(headTail.hiddenChars).toBe(large.length - 200);

      const stride = summarizeTextAreaLargeData(large, {
        maxPoints: 100,
        sampling: 'stride',
      });
      expect(stride.summarized).toBe(true);
      expect(stride.shownChars).toBe(100);

      const el = await mount(
        '<war-text-area label="Large log" max-points="120" windowing line-numbers></war-text-area>',
      );
      el.value = large;
      await el.updateComplete;

      const summary = el.getLargeDataSummary();
      expect(summary.summarized).toBe(true);
      expect(summary.method).toBe('windowing');
      expect(summary.totalChars).toBe(large.length);
      expect(summary.shownChars).toBe(120);

      // Gutter is windowed instead of creating 1200 DOM nodes
      const gutterRows = el.shadowRoot?.querySelectorAll('[part="gutter-line"]');
      expect(gutterRows?.length).toBeLessThanOrEqual(120);

      // Accessible summary banner is rendered
      const banner = el.shadowRoot?.querySelector('[part="data-summary"]');
      expect(banner).not.toBeNull();
      expect(banner?.getAttribute('role')).toBe('status');
      expect(banner?.textContent).toContain('120');

      // Empty data edge case does not summarize
      el.value = '';
      await el.updateComplete;
      expect(el.getLargeDataSummary().summarized).toBe(false);
    });
  });

  describe('TEXTA-A11-F03 — Incremental updates and animation', () => {
    it('reuses textarea DOM element, animates unless reduced motion, and buffers work when paused', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area label="Live feed"></war-text-area>');
      const initialTextarea = getTextarea(el);
      const events: WarTextAreaIncrementalUpdateDetail[] = [];
      el.addEventListener('war-text-area-incremental-update', (e) => {
        events.push(
          (e as CustomEvent<WarTextAreaIncrementalUpdateDetail>).detail,
        );
      });

      const applied = el.applyIncrementalUpdate({ value: 'Tick 1' });
      await el.updateComplete;
      expect(applied).toBe(true);
      expect(getTextarea(el)).toBe(initialTextarea);
      expect(events.at(-1)).toMatchObject({
        value: 'Tick 1',
        reusedElements: true,
        animated: true,
        paused: false,
      });
      expect(
        el.shadowRoot?.querySelector('.container')?.classList.contains('is-updating'),
      ).toBe(true);
      vi.advanceTimersByTime(220);
      await el.updateComplete;

      // Reduced motion disables animation
      el.motion = 'reduce';
      el.applyIncrementalUpdate({ append: ' -> Tick 2' });
      await el.updateComplete;
      expect(events.at(-1)?.animated).toBe(false);
      expect(el.value).toBe('Tick 1 -> Tick 2');

      // Pausing stops updates and flushes coalesced state on resume()
      el.pause();
      expect(el.paused).toBe(true);
      expect(el.applyIncrementalUpdate({ append: ' -> A' })).toBe(false);
      expect(el.applyIncrementalUpdate({ append: ' -> B' })).toBe(false);
      expect(el.value).toBe('Tick 1 -> Tick 2');

      el.resume();
      await el.updateComplete;
      expect(el.paused).toBe(false);
      expect(el.value).toBe('Tick 1 -> Tick 2 -> A -> B');
    });
  });

  describe('TEXTA-A11-F04 — Memory and cleanup', () => {
    it('cleans up all resources across 1000 mount/unmount cycles, supports re-attaching, and restores focus', async () => {
      const hostBtn = document.createElement('button');
      hostBtn.textContent = 'Host trigger';
      document.body.append(hostBtn);
      hostBtn.focus();

      const el = await mount('<war-text-area label="Lifecycle"></war-text-area>');
      el.focus();
      await el.updateComplete;

      // Moving preserves state
      const wrapper = document.createElement('section');
      document.body.append(wrapper);
      el.value = 'Moved value';
      wrapper.append(el);
      await el.updateComplete;
      expect(el.value).toBe('Moved value');

      // Destroy restores focus to previous element and releases resources
      el.destroy();
      expect(document.activeElement).toBe(hostBtn);
      const statsAfterDestroy = el.getResourceStats();
      expect(statsAfterDestroy.timers).toBe(0);
      expect(statsAfterDestroy.observers).toBe(0);
      el.remove();

      // 1000 mount/unmount leak check
      for (let i = 0; i < 1000; i += 1) {
        const node = document.createElement('war-text-area');
        node.label = `Cycle ${i}`;
        document.body.append(node);
        node.remove();
      }
      const shared = getTextAreaSharedObserverStats(document);
      expect(shared.observedResizeTargets).toBe(0);
      expect(shared.observedIntersectionTargets).toBe(0);
      expect(shared.resizeObserverCount).toBe(0);
    });
  });

  describe('TEXTA-A11-F05 — Many instances on one page', () => {
    it('shares observers across 200 instances and defers lazy heavy parts while keeping accessibility intact', async () => {
      const resizeCtorSpy = vi.spyOn(globalThis, 'ResizeObserver');
      const container = document.createElement('div');
      document.body.append(container);

      const created: WarTextArea[] = [];
      for (let i = 0; i < 200; i += 1) {
        const node = document.createElement('war-text-area');
        node.label = `Card ${i}`;
        node.lazyParts = true;
        node.lineNumbers = true;
        node.value = 'Line 1\nLine 2';
        container.append(node);
        created.push(node);
      }
      await created[0]!.updateComplete;
      await created[199]!.updateComplete;

      const shared = getTextAreaSharedObserverStats(document);
      expect(shared.observedResizeTargets).toBe(200);
      expect(shared.resizeObserverCount).toBe(1);
      expect(resizeCtorSpy.mock.calls.length).toBeLessThanOrEqual(2);

      // Accessible textarea & label exist immediately even before heavy parts activate
      const firstTa = getTextarea(created[0]!);
      expect(firstTa.getAttribute('aria-multiline')).toBe('true');
      expect(created[0]!.shadowRoot?.querySelector('label')?.textContent).toContain('Card 0');

      container.innerHTML = '';
    });
  });

  describe('TEXTA-A11-F06 — Lazy loading of features', () => {
    it('loads features on demand, shows polite placeholder, and falls back cleanly on failure', async () => {
      const el = await mount(
        '<war-text-area label="Lazy editor" lazy emoji-picker></war-text-area>',
      );
      const events: WarTextAreaFeatureLoadDetail[] = [];
      el.addEventListener('war-text-area-feature-load', (e) => {
        events.push((e as CustomEvent<WarTextAreaFeatureLoadDetail>).detail);
      });

      let resolveLoad!: (val: unknown) => void;
      el.featureLoader = () =>
        new Promise((resolve) => {
          resolveLoad = resolve;
        });

      const pending = el.loadFeature('editing');
      await el.updateComplete;
      const placeholder = el.shadowRoot?.querySelector('[part="lazy-placeholder"]');
      expect(placeholder).not.toBeNull();
      expect(placeholder?.getAttribute('aria-live')).toBe('polite');

      resolveLoad({});
      expect(await pending).toBe(true);
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="lazy-placeholder"]')).toBeNull();
      expect(events.map((e) => e.status)).toEqual(['loading', 'loaded']);

      // Failure falls back without breaking base editor
      el.featureLoader = () => Promise.reject(new Error('Offline'));
      expect(await el.loadFeature('collaboration')).toBe(false);
      await el.updateComplete;
      const fallback = el.shadowRoot?.querySelector('[part="lazy-fallback"]');
      expect(fallback).not.toBeNull();
      expect(getTextarea(el).disabled).toBe(false);
    });
  });

  describe('TEXTA-A11-F07 — Error boundaries and recovery', () => {
    it('contains throwing host callbacks, emits error event, preserves last good value, and recovers on retry()', async () => {
      const el = await mount(
        '<war-text-area label="Resilient" pattern="comment"></war-text-area>',
      );
      el.value = 'Last known good text';
      await el.updateComplete;

      const errors: WarTextAreaErrorDetail[] = [];
      const retries: WarTextAreaRetryDetail[] = [];
      el.addEventListener('war-text-area-error', (e) => {
        errors.push((e as CustomEvent<WarTextAreaErrorDetail>).detail);
      });
      el.addEventListener('war-text-area-retry', (e) => {
        retries.push((e as CustomEvent<WarTextAreaRetryDetail>).detail);
      });

      let shouldThrow = true;
      el.validators = [
        () => {
          if (shouldThrow) throw new Error('Validator crashed');
          return true;
        },
      ];
      el.value = 'Trigger check';
      await el.updateComplete;

      expect(el.errorState.hasError).toBe(true);
      expect(el.errorState.source).toBe('validators');
      expect(el.errorState.lastGoodValue).toBe('Last known good text');
      expect(errors.length).toBeGreaterThanOrEqual(1);
      expect(el.shadowRoot?.querySelector('[part="error-boundary"]')).not.toBeNull();

      // Retry fails while fault persists, then succeeds once fault clears
      expect(await el.retry()).toBe(false);
      shouldThrow = false;
      expect(await el.retry()).toBe(true);
      await el.updateComplete;
      expect(el.errorState.hasError).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error-boundary"]')).toBeNull();
      expect(retries.at(-1)?.recovered).toBe(true);
    });
  });

  describe('TEXTA-A11-F08 — Empty, loading, partial and invalid data states', () => {
    it('renders empty, loading, partial, and invalid states safely even on NaN/null inputs', async () => {
      const el = await mount(
        '<war-text-area label="Data states" empty-message="Nothing yet. Type to begin."></war-text-area>',
      );
      // Empty state uses emptyMessage and @private emptyContent getter/setter
      expect(el.emptyContent).toBe('Nothing yet. Type to begin.');
      const emptyEl = el.shadowRoot?.querySelector('[part="empty-state"]');
      expect(emptyEl?.hasAttribute('hidden')).toBe(false);
      expect(emptyEl?.textContent).toContain('Nothing yet');

      // Loading state
      el.loading = true;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="loading-state"]')).not.toBeNull();
      expect(getTextarea(el).getAttribute('aria-busy')).toBe('true');

      // Partial state
      el.loading = false;
      el.partial = true;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="partial-state"]')).not.toBeNull();

      // Invalid / NaN / null input never throws
      el.partial = false;
      (el as unknown as { value: unknown }).value = Number.NaN;
      (el as unknown as { maxPoints: unknown }).maxPoints = -50;
      await el.updateComplete;
      expect(el.value).toBe('');
      expect(el.shadowRoot?.querySelector('[part="invalid-state"]')).not.toBeNull();
      expect(getTextarea(el).getAttribute('aria-invalid')).toBe('true');

      (el as unknown as { value: unknown }).value = null;
      await el.updateComplete;
      expect(el.value).toBe('');
    });
  });

  describe('TEXTA-A11-F09 — Resize and container responsiveness', () => {
    it('adapts layout tier from minSize, deduplicates identical sizes, and ignores hidden zero-size containers', async () => {
      let resizeCb: ResizeObserverCallback | undefined;
      const OrigRO = globalThis.ResizeObserver;
      globalThis.ResizeObserver = class {
        constructor(cb: ResizeObserverCallback) {
          resizeCb = cb;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      };

      try {
        const el = await mount(
          '<war-text-area label="Responsive" min-size="300px" show-count show-words></war-text-area>',
        );
        const resizeEvents: WarTextAreaContainerResizeDetail[] = [];
        el.addEventListener('war-text-area-container-resize', (e) => {
          resizeEvents.push(
            (e as CustomEvent<WarTextAreaContainerResizeDetail>).detail,
          );
        });

        const makeEntry = (
          width: number,
          height: number,
        ): ResizeObserverEntry => ({
          target: el,
          contentRect: {
            width,
            height,
            top: 0,
            left: 0,
            bottom: height,
            right: width,
            x: 0,
            y: 0,
            toJSON: () => ({}),
          },
          borderBoxSize: [],
          contentBoxSize: [],
          devicePixelContentBoxSize: [],
        });

        // Hidden zero-size container does no work
        resizeCb?.([makeEntry(0, 0)], {} as ResizeObserver);
        expect(resizeEvents.length).toBe(0);
        expect(el.containerSize.hidden).toBe(true);

        // Compact width below min-size=300
        resizeCb?.([makeEntry(220, 120)], {} as ResizeObserver);
        await el.updateComplete;
        expect(el.getAttribute('data-layout-tier')).toBe('compact');
        expect(resizeEvents.length).toBe(1);

        // Duplicate measurement does not re-emit
        resizeCb?.([makeEntry(220, 120)], {} as ResizeObserver);
        expect(resizeEvents.length).toBe(1);

        // Full width
        resizeCb?.([makeEntry(640, 180)], {} as ResizeObserver);
        await el.updateComplete;
        expect(el.getAttribute('data-layout-tier')).toBe('full');
        expect(resizeEvents.length).toBe(2);
      } finally {
        globalThis.ResizeObserver = OrigRO;
      }
    });
  });

  describe('TEXTA-A11-F10 — Test hooks and stable selectors', () => {
    it('propagates stable data-testid selectors, captures eventLog, and can disable hooks in production', async () => {
      const el = await mount(
        '<war-text-area data-testid="bio" label="Bio" clearable></war-text-area>',
      );
      el.setValue('Hello selectors');
      await el.updateComplete;

      expect(
        el.shadowRoot?.querySelector('[data-testid="bio-textarea"]'),
      ).toBe(getTextarea(el));
      expect(
        el.shadowRoot?.querySelector('[data-testid="bio-label"]'),
      ).not.toBeNull();
      expect(
        el.shadowRoot?.querySelector('[data-testid="bio-clear"]'),
      ).not.toBeNull();

      expect(el.eventLog.length).toBeGreaterThan(0);
      expect(el.eventLog.length).toBeLessThanOrEqual(
        TEXT_AREA_MAX_EVENT_LOG_ENTRIES,
      );
      expect(el.getState().eventCount).toBe(el.eventLog.length);

      // Disabling testHooks removes internal selectors and eventLog access
      el.testHooks = false;
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[data-testid="bio-textarea"]'),
      ).toBeNull();
      expect(el.eventLog).toEqual([]);
    });
  });

  describe('TEXTA-A11-F11 — Deterministic output and fake time', () => {
    it('produces identical output under clock() and fixedLocale and documents engine differences', async () => {
      let nowMs = Date.UTC(2026, 0, 15, 12, 0, 0);
      const a = await mount(
        '<war-text-area label="Clock A" fixed-locale="en-US" date="2026-01-15T12:00:00Z" time-zone="UTC"></war-text-area>',
      );
      const b = await mount(
        '<war-text-area label="Clock B" fixed-locale="en-US" date="2026-01-15T12:00:00Z" time-zone="UTC"></war-text-area>',
      );
      a.clock = () => nowMs;
      b.clock = () => nowMs;

      await a.saveVersion('v1');
      await b.saveVersion('v1');
      expect(a.versions[0]?.timestamp).toBe(nowMs);
      expect(b.versions[0]?.timestamp).toBe(nowMs);
      expect(a.formattedDate).toBe(b.formattedDate);
      expect(a.formatNumber(12345.6)).toBe(b.formatNumber(12345.6));

      nowMs += 5000;
      a.setValue('Deterministic');
      expect(a.eventLog.at(-1)?.timestamp).toBe(nowMs);
      expect(WAR_TEXT_AREA_ENGINE_NOTES.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('TEXTA-A11-F12 — Visual regression and diagnostics', () => {
    it('exposes referenceStates, stays off in production by default, provides local diagnostics(), and replays failing seeds', async () => {
      const el = await mount('<war-text-area label="Visual QA"></war-text-area>');
      expect(WAR_TEXT_AREA_REFERENCE_STATES.length).toBeGreaterThanOrEqual(12);
      expect(el.referenceStates.length).toBe(
        WAR_TEXT_AREA_REFERENCE_STATES.length,
      );

      // Diagnostics panel is off by default
      expect(el.diagnosticsPanel).toBe(false);
      expect(
        el.shadowRoot?.querySelector('[part="diagnostics-panel"]'),
      ).toBeNull();

      // Apply reference state and open keyboard-operable local diagnostics panel
      expect(el.applyReferenceState('partial')).toBe(true);
      el.diagnosticsPanel = true;
      await el.updateComplete;
      const panel = el.shadowRoot?.querySelector('[part="diagnostics-panel"]');
      expect(panel).not.toBeNull();

      const tabs = panel?.querySelectorAll<HTMLElement>('[role="tab"]');
      expect(tabs?.length).toBe(3);
      const tablist = panel?.querySelector('[role="tablist"]');
      tablist?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
      await el.updateComplete;
      expect(tabs?.[1]?.getAttribute('aria-selected')).toBe('true');

      const report = el.diagnostics();
      expect(report.referenceStateCount).toBe(
        WAR_TEXT_AREA_REFERENCE_STATES.length,
      );

      // Replay captured seed
      const target = await mount('<war-text-area label="Replay"></war-text-area>');
      expect(target.replaySeed(report.seed)).toBe(true);
      await target.updateComplete;
      expect(target.value).toBe(report.seed.value);
    });
  });
});
