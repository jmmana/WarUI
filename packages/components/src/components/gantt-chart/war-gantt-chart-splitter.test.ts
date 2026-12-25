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

// Without a browser the chart is 960 wide: 959 for the panes and 1 for the line.
const getWidth = (chart: Chart) =>
  Number.parseFloat(getOne(chart, '.frame').style.getPropertyValue('--table'));

const getSplitter = (chart: Chart) => getOne(chart, '.splitter');

async function press(chart: Chart, key: string, isShift = false) {
  getSplitter(chart).dispatchEvent(
    new KeyboardEvent('keydown', { key, shiftKey: isShift, bubbles: true }),
  );
  await syncChart(chart);
}

function point(chart: Chart, type: string, clientX: number): void {
  const event = new MouseEvent(type, { clientX, button: 0, bubbles: true });
  Object.assign(event, { pointerId: 1, isPrimary: true });
  getSplitter(chart).dispatchEvent(event);
}

describe('GANT-A01-F03 initial splitter position', () => {
  it('takes pixels as they are, and a share of the width without the line', async () => {
    const chart = await createChart({
      splitterPosition: 700,
      splitterUnit: 'px',
    });
    expect(getWidth(chart)).toBe(700);
    chart.splitterUnit = '%';
    chart.splitterPosition = 25;
    await syncChart(chart);
    expect(getWidth(chart)).toBe(240);
    expect(getSplitter(chart).getAttribute('aria-valuenow')).toBe('25');
  });

  it('clamps what is out of range and warns only in development', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const quiet = await createChart({
      splitterPosition: 5000,
      splitterUnit: 'px',
    });
    expect(getWidth(quiet)).toBe(879);
    expect(warn).not.toHaveBeenCalled();
    setDevMode(true);
    for (const [position, unit, width] of [
      [150, '%', 879],
      [-20, '%', 528],
      [Number.NaN, 'px', 528],
      [100, 'px', 200],
    ] as const) {
      const chart = await createChart({
        layout: { gridMinWidth: 200 },
        splitterPosition: position,
        splitterUnit: unit,
      });
      expect(getWidth(chart)).toBe(width);
    }
    const said = warn.mock.calls.filter((call) =>
      String(call[0]).includes('splitterPosition'),
    );
    expect(said).toHaveLength(4);
  });
});

describe('GANT-A01-F04 splitter drag', () => {
  it('follows the pointer inside the limits and reports the three steps', async () => {
    const chart = await createChart({
      splitterPosition: 400,
      splitterUnit: 'px',
      layout: { gridMinWidth: 150, gridMaxWidth: 600, timelineMinWidth: 500 },
    });
    const seen: string[] = [];
    for (const step of ['start', '', 'end']) {
      const name = step ? `-${step}` : '';
      chart.addEventListener(`war-splitter-resize${name}`, () =>
        seen.push(step || 'move'),
      );
    }
    const ends = getEvents<{ width: number; percent: number }>(
      chart,
      'war-splitter-resize-end',
    );
    const onEnd = vi.fn();
    chart.onSplitterResizeEnd = onEnd;
    point(chart, 'pointerdown', 100);
    point(chart, 'pointermove', 140);
    await syncChart(chart);
    expect(getWidth(chart)).toBe(440);
    // The timeline keeps 500 of 959, so the table stops at 459.
    point(chart, 'pointermove', 900);
    await syncChart(chart);
    expect(getWidth(chart)).toBe(459);
    point(chart, 'pointermove', -900);
    point(chart, 'pointerup', -900);
    await syncChart(chart);
    expect(getWidth(chart)).toBe(150);
    expect(seen).toEqual(['start', 'move', 'move', 'move', 'end']);
    expect(ends.at(-1)).toEqual({ width: 150, percent: 16 });
    expect(onEnd).toHaveBeenCalledWith({ width: 150, percent: 16 });
  });

  it('goes back on Escape, and resizes at the end when deferred', async () => {
    const chart = await createChart({
      splitterPosition: 40,
      layout: { splitterPreview: 'deferred' },
    });
    point(chart, 'pointerdown', 100);
    point(chart, 'pointermove', 200);
    await syncChart(chart);
    expect(getOne(chart, '.ghost')).toBeTruthy();
    expect(getWidth(chart)).toBe(384);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await syncChart(chart);
    expect(chart.splitterPosition).toBe(40);
    expect(chart.shadowRoot!.querySelector('.ghost')).toBeNull();
    point(chart, 'pointerdown', 100);
    point(chart, 'pointermove', 196);
    point(chart, 'pointerup', 196);
    await syncChart(chart);
    // A share stays a share after the drag.
    expect(getWidth(chart)).toBe(480);
    expect(chart.tableWidth).toBe(0);
    expect(chart.splitterPosition).toBeCloseTo(50.05, 1);
  });

  it('is a plain line when resizing is off', async () => {
    const chart = await createChart({
      splitterPosition: 40,
      layout: { resizableSplitter: false },
    });
    const line = getSplitter(chart);
    expect(line.getAttribute('aria-hidden')).toBe('true');
    expect(line.hasAttribute('tabindex')).toBe(false);
    expect(line.classList.contains('fixed')).toBe(true);
    point(chart, 'pointerdown', 100);
    point(chart, 'pointermove', 300);
    await press(chart, 'ArrowRight');
    expect(getWidth(chart)).toBe(384);
  });
});

describe('GANT-A01-F05 keyboard splitter', () => {
  it('moves by the steps and jumps to the limits', async () => {
    const chart = await createChart({
      splitterPosition: 400,
      splitterUnit: 'px',
      layout: { gridMinWidth: 100, gridMaxWidth: 700 },
    });
    const line = getSplitter(chart);
    expect(line.tabIndex).toBe(0);
    expect(line.getAttribute('aria-label')).toBe('Resize task grid');
    expect(chart.shadowRoot!.querySelector('#grid')).toBeTruthy();
    expect(line.getAttribute('aria-controls')).toBe('grid');
    for (const [key, isShift, width] of [
      ['ArrowRight', false, 410],
      ['ArrowRight', true, 460],
      ['ArrowLeft', false, 450],
      ['PageDown', false, 500],
      ['PageUp', false, 450],
      ['Home', false, 100],
      ['ArrowLeft', false, 100],
      ['End', false, 700],
    ] as const) {
      await press(chart, key, isShift);
      expect(getWidth(chart)).toBe(width);
    }
    expect(line.getAttribute('aria-valuemax')).toBe('73');
    expect(line.getAttribute('aria-valuenow')).toBe('73');
    chart.layout = {
      splitterKeyboardStep: 25,
      splitterAriaLabel: 'Columns',
    };
    await syncChart(chart);
    await press(chart, 'ArrowLeft');
    expect(getWidth(chart)).toBe(675);
    expect(line.getAttribute('aria-label')).toBe('Columns');
  });

  it('mirrors the arrows from right to left', async () => {
    const chart = await createChart({
      splitterPosition: 400,
      splitterUnit: 'px',
    });
    chart.viewport = { ...chart.viewport, isRtl: true };
    await press(chart, 'ArrowRight');
    expect(getWidth(chart)).toBe(390);
  });
});

describe('GANT-A01-F10, F11 scroll', () => {
  it('has its own offsets and tells each once a frame', async () => {
    const chart = await createChart({});
    const onVerticalScroll = vi.fn();
    const onGridHorizontalScroll = vi.fn();
    const onTimelineHorizontalScroll = vi.fn();
    Object.assign(chart, {
      onVerticalScroll,
      onGridHorizontalScroll,
      onTimelineHorizontalScroll,
    });
    chart.timelineScrollLeft = 120;
    expect(chart.gridScrollLeft).toBe(0);
    chart.gridScrollLeft = 30;
    expect(chart.timelineScrollLeft).toBe(120);
    chart.bodyScrollTop = 8;
    expect(chart.bodyScrollTop).toBe(8);
    expect(getOne(chart, '.grid-scroll').scrollTop).toBe(8);
    const lane = getOne(chart, '.timeline-pane');
    lane.dispatchEvent(new Event('scroll'));
    lane.dispatchEvent(new Event('scroll'));
    await new Promise((done) => requestAnimationFrame(() => done(undefined)));
    expect(onVerticalScroll.mock.calls).toEqual([[{ scrollTop: 8 }]]);
    expect(onGridHorizontalScroll.mock.calls).toEqual([[{ scrollLeft: 30 }]]);
    expect(onTimelineHorizontalScroll.mock.calls).toEqual([
      [{ scrollLeft: 120 }],
    ]);
  });

  it('marks which pane has the vertical scrollbar, and focuses an empty table', async () => {
    const chart = await createChart({
      tasks: [],
      layout: { verticalScrollbarPosition: 'grid' },
    });
    expect(chart.hasAttribute('data-vbar')).toBe(true);
    expect(getOne(chart, '.grid-pane').getAttribute('tabindex')).toBe('0');
  });
});

describe('GANT-A01-F21 row virtualization', () => {
  const many = Array.from({ length: 500 }, (_, i) => ({
    id: `t${i}`,
    name: `Task ${i}`,
    start: '2027-03-01',
    duration: 1,
  }));

  it('keeps the same bounded rows in both panes, with its buffer', async () => {
    const onRange = vi.fn();
    const chart = await createChart({
      tasks: many,
      dependencies: [],
      layout: { rowBuffer: 3 },
      onVirtualRangeChange: onRange,
    });
    const ids = (pane: string) =>
      [...chart.shadowRoot!.querySelectorAll(`${pane} .body .row`)].map(
        (row) => (row as HTMLElement).dataset['id'],
      );
    expect(ids('.grid-pane')).toEqual(ids('.timeline-pane'));
    const inView = Math.ceil((chart.viewport.height - 48) / chart.rowHeight);
    expect(ids('.grid-pane').length).toBeLessThanOrEqual(inView + 6);
    expect(onRange).toHaveBeenLastCalledWith({
      startIndex: 0,
      endIndex: ids('.grid-pane').length - 1,
    });
    chart.activeId = 't0';
    chart.bodyScrollTop = 9000;
    getOne(chart, '.timeline-pane').dispatchEvent(new Event('scroll'));
    await vi.waitFor(() => expect(ids('.grid-pane')).toContain('t260'));
    // The row with the focus stays, out of view as it is.
    expect(ids('.grid-pane')).toContain('t0');
    expect(ids('.timeline-pane')).toEqual(ids('.grid-pane'));
    chart.layout = { virtualizeRows: false };
    await syncChart(chart);
    expect(ids('.grid-pane')).toHaveLength(500);
  });
});
