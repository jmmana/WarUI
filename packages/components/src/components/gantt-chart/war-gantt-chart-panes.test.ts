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
  document.body.innerHTML = '';
});

type Chart = Awaited<ReturnType<typeof createChart>>;

const getWidth = (chart: Chart) =>
  Number.parseFloat(getOne(chart, '.frame').style.getPropertyValue('--table'));

const getPanes = (chart: Chart) =>
  [...getOne(chart, '.frame').children]
    .map((child) => child.classList[0])
    .filter((name) => /pane|splitter/.test(name ?? ''));

async function press(chart: Chart, key: string) {
  getOne(chart, '.splitter').dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true }),
  );
  await syncChart(chart);
}

describe('GANT-A01-F02 pane order', () => {
  it('moves the panes in the page, keeps the scroll and says why', async () => {
    const onLayoutChange = vi.fn();
    const chart = await createChart({ onLayoutChange });
    const events = getEvents(chart, 'war-layout-change');
    const lane = getOne(chart, '.timeline-pane');
    expect(getPanes(chart)).toEqual(['grid-pane', 'splitter', 'timeline-pane']);
    chart.timelineScrollLeft = 70;
    chart.bodyScrollTop = 10;
    chart.layout = { gridPosition: 'end' };
    await syncChart(chart);
    expect(getPanes(chart)).toEqual(['timeline-pane', 'splitter', 'grid-pane']);
    expect(getOne(chart, '.timeline-pane')).toBe(lane);
    expect(chart.timelineScrollLeft).toBe(70);
    expect(chart.bodyScrollTop).toBe(10);
    expect(events).toEqual([{ reason: 'gridPosition' }]);
    expect(onLayoutChange).toHaveBeenCalledOnce();
    const before = getWidth(chart);
    await press(chart, 'ArrowRight');
    expect(getWidth(chart)).toBe(before - 10);
  });
});

describe('GANT-A01-F06 collapse', () => {
  it('closes a pane to nothing, inert, and gives the width back', async () => {
    const onPaneCollapse = vi.fn();
    const chart = await createChart({
      splitterPosition: 40,
      layout: { collapsible: true },
      onPaneCollapse,
    });
    const opened = getEvents(chart, 'war-pane-expand');
    const value = () =>
      getOne(chart, '.splitter').getAttribute('aria-valuenow');
    const before = getWidth(chart);
    chart.bodyScrollTop = 10;
    chart.collapsePane('grid');
    await syncChart(chart);
    expect(getWidth(chart)).toBe(0);
    expect(value()).toBe('0');
    expect(getOne(chart, '.grid-pane').hasAttribute('inert')).toBe(true);
    const button = getOne(chart, '.toggle-grid');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('grid');
    expect(onPaneCollapse).toHaveBeenCalledWith({ pane: 'grid' });
    chart.collapsePane('timeline');
    await syncChart(chart);
    expect(getWidth(chart)).toBe(959);
    expect(value()).toBe('100');
    expect(getOne(chart, '.grid-pane').hasAttribute('inert')).toBe(false);
    expect(getOne(chart, '.timeline-pane').hasAttribute('inert')).toBe(true);
    chart.expandPane();
    await syncChart(chart);
    expect(getWidth(chart)).toBe(before);
    expect(chart.bodyScrollTop).toBe(10);
    expect(opened).toEqual([{ pane: 'grid' }, { pane: 'timeline' }]);
  });

  it('toggles by Enter and double click, and can be cancelled', async () => {
    const chart = await createChart({
      layout: { collapsible: true, splitterDoubleClick: 'timeline' },
    });
    await press(chart, 'Enter');
    expect(getWidth(chart)).toBe(0);
    await press(chart, 'Enter');
    getOne(chart, '.splitter').dispatchEvent(new MouseEvent('dblclick'));
    await syncChart(chart);
    expect(getWidth(chart)).toBe(959);
    getOne(chart, '.toggle-timeline').click();
    await syncChart(chart);
    expect(getWidth(chart)).toBeLessThan(959);
    chart.addEventListener('war-pane-collapse', (e) => e.preventDefault());
    chart.collapsePane('grid');
    await syncChart(chart);
    expect(getWidth(chart)).toBeGreaterThan(0);
  });
});

describe('GANT-A01-F06 a real double click', () => {
  it.each(['grid', 'timeline'] as const)(
    'closes and opens the %s again, press by press',
    async (pane) => {
      const chart = await createChart({
        layout: { collapsible: true, splitterDoubleClick: pane },
      });
      const before = getWidth(chart);
      const doubleClick = async () => {
        for (const type of [
          'pointerdown',
          'pointerup',
          'pointerdown',
          'pointerup',
          'dblclick',
        ]) {
          const event = new Event(type, { bubbles: true, cancelable: true });
          Object.assign(event, { button: 0, pointerId: 1, clientX: 0 });
          getOne(chart, '.splitter').dispatchEvent(event);
          await syncChart(chart);
        }
      };
      await doubleClick();
      expect(getWidth(chart)).toBe(pane === 'grid' ? 0 : 959);
      await doubleClick();
      expect(getWidth(chart)).toBe(before);
    },
  );
});

describe('GANT-A01-F17 frozen columns', () => {
  it('pins the leading cells and gives up when they fill the table', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const chart = await createChart({
      splitterPosition: 500,
      splitterUnit: 'px',
      layout: { frozenColumnCount: 2 },
    });
    const starts = (selector: string) =>
      [...getOne(chart, selector).children].map(
        (cell) => (cell as HTMLElement).style.insetInlineStart,
      );
    expect(chart.hasAttribute('data-frozen')).toBe(true);
    expect(starts('.grid-pane .head')).toEqual(['0px', '220px', '', '', '']);
    expect(starts('.grid-pane .row')).toEqual(starts('.grid-pane .head'));
    chart.splitterPosition = 200;
    await syncChart(chart);
    expect(chart.hasAttribute('data-frozen')).toBe(false);
    expect(starts('.grid-pane .head')[0]).toBe('');
    const said = warn.mock.calls.filter((call) =>
      String(call[0]).includes('Frozen'),
    );
    expect(said).toHaveLength(1);
    chart.splitterPosition = 500;
    chart.layout = {};
    chart.columns = [{ field: 'name', frozen: true }, { field: 'start' }];
    await syncChart(chart);
    expect(starts('.grid-pane .head')).toEqual(['0px', '']);
  });
});

describe('GANT-A01-F18, F19 scrollbars and wheel', () => {
  it('reserves or chains as asked and stops Shift with the wheel', async () => {
    const chart = await createChart({
      layout: {
        scrollbarGutter: 'stable',
        scrollChaining: 'auto',
        wheelBehavior: { shiftWheelHorizontal: false },
      },
    });
    expect(chart.hasAttribute('data-gutter')).toBe(true);
    expect(chart.hasAttribute('data-chain')).toBe(true);
    const wheel = (shiftKey: boolean) => {
      const event = new WheelEvent('wheel', {
        cancelable: true,
        bubbles: true,
      });
      // The test DOM does not copy the modifier keys of a wheel.
      Object.defineProperty(event, 'shiftKey', { value: shiftKey });
      getOne(chart, '.timeline-pane').dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel(true)).toBe(true);
    expect(wheel(false)).toBe(false);
  });

  it('holds the sideways offset during a swipe that goes down', async () => {
    const chart = await createChart({ layout: { touchPanAxisLock: true } });
    const lane = getOne(chart, '.timeline-pane');
    const touch = (type: string, clientX: number, clientY: number) => {
      const event = new Event(type, { bubbles: true });
      Object.assign(event, { touches: [{ clientX, clientY }] });
      lane.dispatchEvent(event);
    };
    lane.scrollLeft = 30;
    touch('touchstart', 0, 0);
    touch('touchmove', 3, 40);
    lane.scrollLeft = 45;
    lane.dispatchEvent(new Event('scroll'));
    expect(lane.scrollLeft).toBe(30);
    touch('touchstart', 0, 0);
    touch('touchmove', 40, 3);
    lane.scrollLeft = 45;
    lane.dispatchEvent(new Event('scroll'));
    expect(lane.scrollLeft).toBe(45);
  });
});

describe('GANT-A01-F22 timeline virtualization', () => {
  it('draws the days in view and the buffer, or all of them', async () => {
    const onTimelineRangeRender = vi.fn();
    const chart = await createChart({
      timelineRange: { start: '2027-01-01', end: '2031-12-31' },
      tasks: [
        { id: 'long', name: 'Long', start: '2026-06-01', end: '2032-06-01' },
      ],
      dependencies: [],
      onTimelineRangeRender,
    });
    const ticks = () =>
      chart.shadowRoot!.querySelectorAll('.lower .tick').length;
    const few = ticks();
    expect(few).toBeLessThan(80);
    expect(getOne(chart, '.bar[data-id=long]')).toBeTruthy();
    expect(onTimelineRangeRender).toHaveBeenCalled();
    chart.layout = { timelineBuffer: 900 };
    await syncChart(chart);
    expect(ticks()).toBeGreaterThan(few);
    chart.layout = { virtualizeTimeline: false };
    await syncChart(chart);
    expect(ticks()).toBeGreaterThan(1800);
  });
});
