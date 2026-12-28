import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createChart,
  getEvents,
  getOne,
  syncChart,
} from './war-gantt-chart-accept-helpers.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('GANT-A01-F07 pane modes', () => {
  it('has no splitter with one pane, keeps the scroll and says the mode', async () => {
    const onPaneModeChange = vi.fn();
    const chart = await createChart({ onPaneModeChange });
    const events = getEvents<{ mode: string }>(chart, 'war-pane-mode-change');
    const count = (selector: string) =>
      chart.shadowRoot!.querySelectorAll(selector).length;
    chart.selectedId = 'b';
    getOne(chart, '.timeline-pane').scrollTop = 12;
    for (const [paneMode, panes] of [
      ['grid', [1, 0, 0]],
      ['timeline', [0, 0, 1]],
      ['split', [1, 1, 1]],
    ] as const) {
      chart.layout = { paneMode };
      await syncChart(chart);
      expect([
        count('.grid-pane'),
        count('.splitter'),
        count('.timeline-pane'),
      ]).toEqual(panes);
      const scroller = chart.shadowRoot!.querySelector(
        paneMode === 'grid' ? '.grid-scroll' : '.timeline-pane',
      )!;
      expect(scroller.scrollTop).toBe(12);
    }
    expect(chart.selectedId).toBe('b');
    expect(events.map((item) => item.mode)).toEqual([
      'grid',
      'timeline',
      'split',
    ]);
    expect(onPaneModeChange).toHaveBeenCalledTimes(3);
  });
});

describe('GANT-A01-F12, F13, F14 height modes', () => {
  it('takes the height given, the parent height or that of its rows', async () => {
    const chart = await createChart({});
    expect(chart.style.blockSize).toBe('');
    chart.layout = { heightMode: 'fixed', height: 400 };
    await syncChart(chart);
    expect(chart.style.blockSize).toBe('400px');
    chart.layout = { heightMode: 'fixed', height: '50vh' };
    await syncChart(chart);
    expect(chart.style.blockSize).toBe('50vh');
    chart.layout = { heightMode: 'fill' };
    await syncChart(chart);
    expect(chart.style.blockSize).toBe('100%');
    chart.layout = { heightMode: 'auto', maxHeight: 300, minHeight: 200 };
    await syncChart(chart);
    expect(chart.style.blockSize).toBe('auto');
    expect(chart.style.maxBlockSize).toBe('300px');
    expect(chart.style.minBlockSize).toBe('200px');
    // A header of 48 and three rows of 36.
    expect(chart.style.getPropertyValue('--war-gantt-content')).toBe('156px');
    chart.tasks = chart.tasks.slice(0, 1);
    await syncChart(chart);
    expect(chart.style.getPropertyValue('--war-gantt-content')).toBe('84px');
    chart.layout = {};
    await syncChart(chart);
    expect(chart.style.blockSize).toBe('');
  });

  it('warns in development about a parent without height and many rows', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    await createChart({ layout: { heightMode: 'fill' } });
    await createChart({
      layout: { heightMode: 'auto' },
      dependencies: [],
      tasks: Array.from({ length: 1001 }, (_, i) => ({
        id: `t${i}`,
        name: `${i}`,
      })),
    });
    const said = warn.mock.calls.map((call) => String(call[0]));
    expect(said.filter((text) => text.includes('parent'))).toHaveLength(1);
    expect(said.filter((text) => text.includes('maxHeight'))).toHaveLength(1);
  });
});

describe('GANT-A01-F15 resizing', () => {
  it('reports a new size once a frame and disconnects', async () => {
    const observers: { run: () => void; disconnect: () => void }[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        disconnect = vi.fn();
        observe = vi.fn();
        unobserve = vi.fn();
        run: () => void;
        constructor(run: () => void) {
          this.run = run;
          observers.push(this);
        }
      },
    );
    const onContainerResize = vi.fn();
    const chart = await createChart({ onContainerResize });
    Object.defineProperty(chart, 'clientWidth', { value: 500 });
    observers.forEach((observer) => {
      observer.run();
      observer.run();
    });
    await new Promise((done) => requestAnimationFrame(() => done(undefined)));
    expect(onContainerResize.mock.calls).toEqual([[{ width: 500, height: 0 }]]);
    chart.remove();
    expect(
      observers.some((o) => vi.mocked(o.disconnect).mock.calls.length > 0),
    ).toBe(true);
  });

  it('waits for refreshLayout when not observing', async () => {
    const chart = await createChart({ splitterPosition: 40 });
    chart.layout = { observeResize: false };
    await syncChart(chart);
    const frame = getOne(chart, '.frame');
    Object.defineProperty(frame, 'clientWidth', { value: 800 });
    expect(chart.viewport.width).toBe(960);
    void chart.refreshLayout();
    await syncChart(chart);
    expect(chart.viewport.width).toBe(800);
    expect(frame.style.getPropertyValue('--table')).toBe('320px');
  });
});

describe('GANT-A01-F24 right to left', () => {
  it('sets dir on the root and keeps both offsets logical', async () => {
    const chart = await createChart({ direction: 'rtl' });
    expect(getOne(chart, '.root').getAttribute('dir')).toBe('rtl');
    chart.viewport = { ...chart.viewport, isRtl: true };
    chart.timelineScrollLeft = 50;
    expect(getOne(chart, '.timeline-pane').scrollLeft).toBe(-50);
    expect(chart.timelineScrollLeft).toBe(50);
  });
});
