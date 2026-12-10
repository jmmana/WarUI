import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { all, mount, texts, two } from './bar-chart-test-kit.js';
import { ingest, liveMax } from './bar-chart-stream-rules.js';
import type { WarBarChart } from './war-bar-chart.js';

beforeEach(() =>
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
    ],
  }),
);
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});
const events = (target: Element, name: string) => {
  const seen = vi.fn<(detail: unknown) => void>();
  target.addEventListener(name, (e) =>
    seen((e as CustomEvent<unknown>).detail),
  );
  return seen;
};
const names = (c: WarBarChart) =>
  (c.data as { month: string }[]).map((d) => d.month);
const apr = { month: 'Apr', sales: 90, costs: 10 };
const bars = async (c: WarBarChart) => {
  await c.updateComplete;
  return all(c, '.bar').length;
};

describe('live data', () => {
  it('F01/F02 appends and shifts at the maximum', async () => {
    const chart = await mount({ streaming: { maxPoints: 3 } });
    const added = events(chart, 'war-data-appended');
    const shifted = events(chart, 'war-data-shifted');
    chart.appendData(apr);
    expect(names(chart)).toEqual(['Feb', 'Mar', 'Apr']);
    expect(added).toHaveBeenCalledOnce();
    expect(shifted).toHaveBeenCalledOnce();
    expect(chart.shiftData()).toHaveLength(1);
    expect(await bars(chart)).toBe(2);
  });
  it('F03 keeps a trailing time window', async () => {
    const chart = await mount({
      data: [{ month: 'a', sales: 1, at: 0 }],
      streaming: { window: { duration: 10, timeField: 'at' } },
    });
    const changed = events(chart, 'war-window-changed');
    chart.appendData({ month: 'b', sales: 2, at: 50 });
    expect(names(chart)).toEqual(['b']);
    expect(changed).toHaveBeenCalledWith({ start: 50, end: 50 });
  });
  it('F04 commits a batch with one event pair', async () => {
    const chart = await mount({ streaming: { maxPoints: 3 } });
    const added = events(chart, 'war-data-appended');
    const committed = events(chart, 'war-render-committed');
    chart.appendData([apr, { month: 'May', sales: 2 }]);
    await chart.updateComplete;
    expect(added).toHaveBeenCalledOnce();
    expect(committed).toHaveBeenCalledOnce();
  });
  it('F05 sets or increments values by key', async () => {
    const chart = await mount();
    expect(chart.updateValues([{ month: 'Jan', sales: 5 }], 'increment')).toBe(
      1,
    );
    expect(chart.data).toMatchObject([{ sales: 45 }, {}, {}]);
    chart.updateValues([{ month: 'Jan', sales: 5 }]);
    expect(chart.data).toMatchObject([{ sales: 5 }, {}, {}]);
  });
  it('F06/F07 throttles, debounces and flushes', async () => {
    const chart = await mount({ liveRender: { throttleMs: 100 } });
    chart.appendData(apr);
    chart.appendData({ month: 'May', sales: 1 });
    expect(names(chart)).toHaveLength(4);
    vi.advanceTimersByTime(100);
    expect(names(chart)).toHaveLength(5);
    chart.liveRender = { mode: 'debounce', debounceMs: 50 };
    chart.appendData({ month: 'Jun', sales: 1 });
    vi.advanceTimersByTime(49);
    expect(names(chart)).toHaveLength(5);
    chart.flush();
    expect(names(chart)).toHaveLength(6);
    chart.liveRender = { mode: 'frame' };
    chart.appendData({ month: 'Jul', sales: 1 });
    vi.advanceTimersByTime(16);
    expect(names(chart)).toHaveLength(7);
  });
  it('F08 freezes while paused and catches up', async () => {
    const chart = await mount({ streaming: { pauseButton: true } });
    const resumed = events(chart, 'war-resumed');
    (all(chart, '.pause-toggle')[0] as unknown as HTMLElement).click();
    chart.appendData(apr);
    expect(chart.isPaused()).toBe(true);
    expect(names(chart)).toHaveLength(3);
    chart.resume();
    expect(names(chart)).toHaveLength(4);
    expect(resumed).toHaveBeenCalled();
  });
  it('F09 applies the pause buffer policy', async () => {
    const chart = await mount({
      streaming: { pauseBuffer: { maxSize: 1 } },
    });
    const overflow = events(chart, 'war-buffer-overflow');
    chart.pause();
    chart.appendData(apr);
    chart.appendData(apr);
    expect(chart.getBufferInfo()).toMatchObject({ size: 1, dropped: 1 });
    expect(overflow).toHaveBeenCalled();
    chart.streaming = { pauseBuffer: { policy: 'drop' } };
    chart.appendData(apr);
    expect(chart.getBufferInfo().dropped).toBe(2);
  });
  it('F10 holds on hover and resumes after a delay', async () => {
    const chart = await mount({
      streaming: { pauseOnHover: true, autoResumeDelayMs: 20 },
    });
    const paused = events(chart, 'war-paused');
    const svg = chart.shadowRoot!.querySelector('svg')!;
    svg.dispatchEvent(new MouseEvent('pointerenter'));
    expect(paused).toHaveBeenCalledWith({ reason: 'hover' });
    svg.dispatchEvent(new MouseEvent('pointerleave'));
    vi.advanceTimersByTime(20);
    expect(chart.isPaused()).toBe(false);
  });
  it('F11/F13 re-sorts and keeps a top N with others', async () => {
    const chart = await mount({ race: { topN: 2, showOthersBar: true } });
    chart.flush();
    expect(names(chart)).toEqual(['Feb', 'Mar', 'Others']);
    const ranked = events(chart, 'war-rank-changed');
    const entered = events(chart, 'war-entered');
    chart.updateValues([{ month: 'Jan', sales: 100 }]);
    expect(names(chart)).toEqual(['Jan', 'Feb', 'Others']);
    expect(ranked).toHaveBeenCalled();
    expect(entered).toHaveBeenCalledWith({ keys: ['Jan'] });
  });
  it('F12 animates bars that change place', async () => {
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
      cancel() {},
      finish() {},
    }));
    Element.prototype.animate = animate as unknown as Element['animate'];
    const chart = await mount({ race: { transitionMs: 123 } });
    chart.flush();
    await chart.updateComplete;
    animate.mockClear();
    const started = events(chart, 'war-transition-start');
    chart.updateValues([{ month: 'Jan', sales: 100 }]);
    await chart.updateComplete;
    expect(animate).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ duration: 123 }),
    );
    expect(started).toHaveBeenCalled();
    delete (Element.prototype as { animate?: unknown }).animate;
  });
  it('F14 tweens values between snapshots', async () => {
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) =>
      frames.push(f),
    );
    const chart = await mount({
      race: { interpolate: true, frameDurationMs: 100, sortOrder: 'asc' },
    });
    chart.updateValues([{ month: 'Jan', sales: 50 }]);
    now = 50;
    frames.pop()!(0);
    const jan = () =>
      (chart.data as { month: string; sales: number }[]).find(
        (d) => d.month === 'Jan',
      )!.sales;
    expect(jan()).toBe(45);
    now = 100;
    frames.pop()!(0);
    expect(jan()).toBe(50);
    clock.mockRestore();
    vi.unstubAllGlobals();
  });
  it('F15/F16 plays frames with a period caption', async () => {
    const chart = await mount({
      race: {
        periodField: 'year',
        periodLabel: { formatter: (y: unknown) => `Y${String(y)}` },
        frameDurationMs: 100,
      },
      playback: { scrubber: true, speed: 2 },
    });
    const changed = events(chart, 'war-frame-changed');
    chart.setFrames(
      [2000, 2001, 2002].map((year) => [{ month: 'A', sales: 1, year }]),
    );
    chart.play();
    vi.advanceTimersByTime(100);
    await chart.updateComplete;
    expect(texts(chart, '.period')).toEqual(['Y2002']);
    expect(changed).toHaveBeenLastCalledWith({ frame: 2, total: 3 });
    chart.seekToFrame(0);
    chart.stopPlayback();
    await chart.updateComplete;
    expect(texts(chart, '.period')).toEqual(['Y2000']);
    expect(all(chart, 'input[type=range]')).toHaveLength(1);
  });
  it('F17 grows, holds or smooths the axis', async () => {
    expect(liveMax('grow', 100, 10, 0)).toBe(100);
    expect(liveMax('smoothed', 100, 20, 0)).toBe(80);
    const chart = await mount({
      liveOptions: { domain: { mode: 'grow', headroom: 0 } },
    });
    chart.data = [{ month: 'a', sales: 5 }];
    await chart.updateComplete;
    expect(texts(chart, '.value-tick').at(-1)).toBe('80');
  });
  it('F18 streams several series and ranks by one of them', async () => {
    const chart = await mount({
      series: two,
      stacked: true,
      streaming: { maxPoints: 3 },
      race: { sortBy: 'costs' },
    });
    chart.appendData(apr);
    expect(names(chart)).toEqual(['Mar', 'Feb', 'Apr']);
    expect(await bars(chart)).toBe(6);
  });
  it('F19 consumes sources and reports their end', async () => {
    const stop = vi.fn();
    let push!: (value: unknown) => void;
    const chart = await mount({
      streaming: {
        source: (p: (value: unknown) => void) => {
          push = p;
          return stop;
        },
        sourceMapper: (v: unknown) => ({ month: String(v), sales: 1 }),
      },
    });
    push('x');
    expect(names(chart)).toContain('x');
    chart.disconnectSource();
    expect(stop).toHaveBeenCalled();
    const ended = events(chart, 'war-source-ended');
    chart.streaming = {
      source: (async function* () {
        yield await Promise.resolve({ month: 'y', sales: 2 });
      })(),
    };
    await chart.updateComplete;
    await vi.advanceTimersByTimeAsync(1);
    expect(names(chart)).toContain('y');
    expect(ended).toHaveBeenCalled();
  });
  it('F20 flags stale data', async () => {
    const chart = await mount({ streaming: { staleAfterMs: 50 } });
    const state = events(chart, 'war-stale-state-changed');
    chart.appendData(apr);
    vi.advanceTimersByTime(50);
    expect(chart.hasAttribute('data-stale')).toBe(true);
    expect(chart.getLastUpdateTime()).toBeGreaterThan(0);
    chart.appendData(apr);
    expect(state).toHaveBeenLastCalledWith({ stale: false });
  });
  it('F21 holds renders while the page is hidden', async () => {
    const chart = await mount({ liveRender: { pauseWhenHidden: true } });
    const state = vi.spyOn(document, 'visibilityState', 'get');
    state.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    chart.appendData(apr);
    expect(names(chart)).toHaveLength(3);
    state.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(names(chart)).toHaveLength(4);
    state.mockRestore();
  });
  it('F22 skips motion when reduced', async () => {
    const animate = vi.fn();
    Element.prototype.animate = animate;
    const chart = await mount({
      race: {},
      liveOptions: { motion: { forceReduced: true } },
    });
    chart.flush();
    await chart.updateComplete;
    chart.updateValues([{ month: 'Jan', sales: 100 }]);
    await chart.updateComplete;
    expect(animate).not.toHaveBeenCalled();
    delete (Element.prototype as { animate?: unknown }).animate;
  });
  it('F23 announces a new leader at a bounded rate', async () => {
    vi.setSystemTime(10_000);
    const chart = await mount({
      race: {},
      liveOptions: { announce: { enabled: true, minIntervalMs: 1000 } },
    });
    chart.flush();
    chart.updateValues([{ month: 'Jan', sales: 100 }]);
    chart.updateValues([{ month: 'Mar', sales: 200 }]);
    await chart.updateComplete;
    expect(texts(chart, '[role=status]')).toEqual(['Jan now leads']);
  });
  it('F24 orders, merges and drops late records', () => {
    const options = {
      ordering: 'timestamp' as const,
      duplicatePolicy: 'sum' as const,
      maxLatenessMs: 5,
      window: { duration: 99, timeField: 't' },
    };
    const result = ingest(
      [{ k: 'a', t: 10, v: 1 }],
      [
        { k: 'a', t: 10, v: 2 },
        { k: 'b', t: 7, v: 1 },
        { k: 'c', t: 1, v: 1 },
      ],
      options,
      'k',
      ['v'],
    );
    expect(result.rows.map((r) => [r.k, r.v])).toEqual([
      ['b', 1],
      ['a', 3],
    ]);
    expect(result.late).toHaveLength(1);
  });
  it('F25 snapshots rendered or latest data', async () => {
    const chart = await mount({ liveRender: { mode: 'debounce' } });
    chart.appendData(apr);
    expect(chart.getSnapshot().data).toHaveLength(3);
    expect(chart.getSnapshot('latest').order).toContain('Apr');
    expect(Object.isFrozen(chart.getSnapshot().data)).toBe(true);
  });
  it('F26 reports stats and backs off', async () => {
    const chart = await mount({
      liveRender: {
        stats: true,
        throttleMs: 10,
        adaptive: { enabled: true, targetFrameMs: -1 },
      },
    });
    const stats = events(chart, 'war-render-stats');
    chart.appendData(apr);
    await chart.updateComplete;
    await Promise.resolve();
    expect(stats.mock.calls[0]![0]).toMatchObject({ throttleMs: 20 });
  });
});

describe('maxItems sliding window', () => {
  it('keeps the newest records and reports data-change', async () => {
    const chart = await mount({ maxItems: 3 });
    const seen = events(chart, 'war-data-change');
    chart.appendData(apr);
    chart.flush();
    await chart.updateComplete;
    expect(names(chart)).toEqual(['Feb', 'Mar', 'Apr']);
    expect(seen).toHaveBeenCalledWith({ reason: 'append', count: 3 });
  });
});
