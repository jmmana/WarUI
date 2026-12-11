import { afterEach, describe, expect, it } from 'vitest';
import './war-toaster.js';
import { createToaster, resetWarToast } from './toast-store.js';
import { runInChunks, scheduleToastTask } from './toast-scheduler.js';
import { createToastPool } from './toast-pool.js';
import { mountToasterLazily } from './toast-lazy.js';
import { hydrateServerToasts, renderToastHtml } from './toast-ssr.js';
import { startToastPerfMonitor } from './toast-perf.js';
import { checkToastBenchmark, runToastBenchmark } from './toast-benchmark.js';
import { toastSizeFor } from './toast-budget.js';
import type { WarToaster } from './war-toaster.js';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('performance modules', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetWarToast();
  });

  it('chunks work and yields when over budget', async () => {
    let time = 0;
    const yields = await runInChunks([1, 2, 3, 4, 5, 6], () => (time += 5), {
      budgetMs: 8,
      now: () => time,
    });
    expect(yields).toBe(3);
    await scheduleToastTask(() => undefined, 'background');
  });

  it('reuses pooled elements up to its bound', () => {
    const pool = createToastPool({
      create: () => document.createElement('div'),
      reset: (element) => element.replaceChildren(),
      max: 1,
    });
    const first = pool.acquire();
    const second = pool.acquire();
    expect(pool.release(first)).toBe(true);
    expect(pool.release(second)).toBe(false);
    expect(pool.acquire()).toBe(first);
    expect(pool.stats).toEqual({ created: 2, reused: 1, discarded: 1 });
  });

  it('mounts the region on the first toast and removes it after idle', async () => {
    const lazy = mountToasterLazily({
      toasterId: 'lazy',
      removeAfterIdleMs: 5,
    });
    expect(document.querySelector('war-toaster')).toBeNull();
    const handle = createToaster({ id: 'lazy' }).show('Hello', { duration: 0 });
    await tick();
    await tick();
    expect(document.querySelectorAll('war-toaster')).toHaveLength(1);
    handle.dismiss();
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(document.querySelector('war-toaster')).toBeNull();
    lazy.dispose();
  });

  it('renders accessible server HTML and hydrates without duplicates', () => {
    document.body.innerHTML = renderToastHtml([
      {
        id: 'a',
        message: 'Saved <b>',
        type: 'success',
        dismissAction: '/dismiss',
      },
      { id: 'b', message: 'Failed', type: 'error' },
    ]);
    expect(document.querySelector('form[action="/dismiss"]')).not.toBeNull();
    expect(document.querySelector('[role="alert"]')!.textContent).toBe(
      'Failed',
    );
    expect(document.body.innerHTML).not.toContain('<b>');
    expect(hydrateServerToasts(document.body, 'ssr-h')).toBe(2);
    expect(document.querySelector('[data-war-toast-ssr]')).toBeNull();
    document.body.innerHTML = renderToastHtml([{ id: 'a', message: 'Saved' }]);
    expect(hydrateServerToasts(document.body, 'ssr-h')).toBe(0);
    expect(createToaster({ id: 'ssr-h' }).getAll()).toHaveLength(2);
  });

  it('samples frames, queue depth and announcements locally', () => {
    let time = 0;
    const frames: Array<(time: number) => void> = [];
    const monitor = startToastPerfMonitor({
      toasterId: 'perf',
      now: () => time,
      requestFrame: (callback) => frames.push(callback),
      cancelFrame: () => undefined,
    });
    createToaster({ id: 'perf', maxVisible: 1, bufferBeforeMount: false }).show(
      'A',
      { duration: 0 },
    );
    createToaster({ id: 'perf' }).show('B', { duration: 0 });
    for (let i = 0; i < 10; i += 1) {
      time += 100;
      frames.shift()!(time);
    }
    const sample = monitor.sample();
    expect(sample.frames).toBe(10);
    expect(sample.longFrames).toBe(10);
    expect(sample.queued).toBe(1);
    monitor.stop();
  });

  it('passes the benchmark gates for every scenario', () => {
    for (const scenario of ['steady', 'burst', 'soak', 'cycles'] as const) {
      const result = runToastBenchmark(scenario);
      expect(result.toastsCreated).toBeGreaterThan(0);
      expect(
        checkToastBenchmark(result),
        `${scenario}: ${JSON.stringify(result)}`,
      ).toEqual([]);
    }
  });

  it('adds up the budget of a configuration', () => {
    const base = toastSizeFor([]);
    expect(toastSizeFor(['toast-pool']).total).toBeGreaterThan(base.total);
  });
});

describe('animation unavailable degradation (A11-F07)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetWarToast();
  });
  it('still shows, dismisses and fires lifecycle events without element.animate', async () => {
    const original = (HTMLElement.prototype as unknown as { animate?: unknown })
      .animate;
    // @ts-expect-error simulate a locked-down browser
    delete HTMLElement.prototype.animate;
    try {
      const toaster = document.createElement('war-toaster') as WarToaster;
      toaster.toasterId = 'noanim';
      toaster.transition = 'none';
      document.body.append(toaster);
      const store = createToaster({
        id: 'noanim',
        bufferBeforeMount: false,
        enterDuration: 0,
        exitDuration: 0,
      });
      const events: string[] = [];
      store.on('removed', () => events.push('removed'));
      const handle = store.show('Plain', { duration: 0 });
      await tick();
      await toaster.updateComplete;
      expect(
        toaster.shadowRoot!.querySelector('[part~="toast"]'),
      ).not.toBeNull();
      handle.dismiss();
      await new Promise((resolve) => setTimeout(resolve, 400));
      expect(events).toEqual(['removed']);
    } finally {
      if (original)
        (HTMLElement.prototype as unknown as { animate?: unknown }).animate =
          original;
    }
  });
});
