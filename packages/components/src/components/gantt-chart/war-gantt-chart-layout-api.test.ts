/** With normal loading, not `full.js`: the methods come with the pane part. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import { getBreakpoint } from './gantt-breakpoints.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.body.innerHTML = '';
});

const TASKS = Array.from({ length: 40 }, (_, i) => ({
  id: `t${i}`,
  name: `Task ${i}`,
  start: '2027-03-01',
  duration: 5,
}));

async function createPlain(props: Partial<WarGanttChart> = {}) {
  const chart = document.createElement('war-gantt-chart');
  Object.assign(chart, { tasks: TASKS, today: '2027-03-03', ...props });
  const ready = new Promise((done) =>
    chart.addEventListener('war-ready', done),
  );
  document.body.append(chart);
  await ready;
  await chart.updateComplete;
  return chart;
}

/** Gives the panes a size; the test DOM measures nothing. */
function setSizes(width: () => number) {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
    function (this: HTMLElement) {
      return this.matches('.frame') ? width() : 0;
    },
  );
}

describe('GANT-A01-F20 programmatic scroll', () => {
  it('answers before the chart is in the page, and runs after', async () => {
    const chart = document.createElement('war-gantt-chart');
    chart.tasks = TASKS;
    expect(chart.getLayoutState()).toEqual({ version: 1 });
    expect(chart.getScrollState()).toEqual({});
    expect(chart.getLayoutMetrics()).toEqual({});
    const later = chart.scrollToRow(3);
    document.body.append(chart);
    await expect(later).resolves.toMatchObject({ clamped: false });
  });

  it('puts a row at the top and reports what it could not reach', async () => {
    const chart = await createPlain();
    const inside = await chart.scrollToRow(5);
    expect(inside).toMatchObject({ clamped: false, top: 180 });
    const far = await chart.scrollToRow(500, { focus: true });
    expect(far.clamped).toBe(true);
    expect(chart.shadowRoot!.activeElement).not.toBeNull();
  });

  it('keeps focus where it is unless asked, and gives the state back', async () => {
    const chart = await createPlain();
    await chart.scrollToDate('2027-03-10', { align: 'start' });
    expect(chart.shadowRoot!.activeElement).toBeNull();
    await chart.scrollToRow(10);
    const state = chart.getScrollState();
    await chart.scrollToRow(0);
    await chart.setScrollState(state);
    expect(chart.getScrollState()).toEqual(state);
    await expect(chart.scrollToDate('2040-01-01')).resolves.toMatchObject({
      clamped: true,
    });
    await expect(chart.scrollToTask('none')).resolves.toMatchObject({
      clamped: true,
    });
  });
});

describe('GANT-A01-F23 layout state', () => {
  it('gives a versioned state and applies it back', async () => {
    const chart = await createPlain({
      splitterPosition: 300,
      splitterUnit: 'px',
      layout: { collapsible: true },
    });
    const write = vi.spyOn(Storage.prototype, 'setItem');
    await chart.scrollToRow(4);
    const state = chart.getLayoutState();
    expect(state).toMatchObject({
      version: 1,
      splitterPosition: 300,
      collapsedPane: '',
      paneMode: 'split',
      top: 144,
    });
    chart.splitterPosition = 500;
    chart.collapsePane('grid');
    await chart.scrollToRow(0);
    await expect(chart.setLayoutState(state)).resolves.toBe(true);
    expect(chart.getLayoutState()).toEqual(state);
    expect(write).not.toHaveBeenCalled();
  });

  it('ignores what is not a layout', async () => {
    const chart = await createPlain();
    for (const bad of [null, {}, { version: 2 }, { version: 1, top: -1 }])
      await expect(chart.setLayoutState(bad as never)).resolves.toBe(false);
  });

  it('keeps and restores only when asked, and survives a broken store', async () => {
    const onLayoutStateChange = vi.fn();
    const layout = { persistLayout: true, persistKey: 'plan' };
    const chart = await createPlain({ layout, onLayoutStateChange });
    chart.splitterUnit = 'px';
    chart.splitterPosition = 320;
    await vi.waitFor(() => expect(onLayoutStateChange).toHaveBeenCalled());
    expect(JSON.parse(localStorage.getItem('plan')!)).toMatchObject({
      version: 1,
      splitterPosition: 320,
    });
    const again = await createPlain({ layout });
    await vi.waitFor(() => expect(again.splitterPosition).toBe(320));
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await expect(createPlain({ layout })).resolves.toBeTruthy();
  });
});

describe('GANT-A01-F25 layout events', () => {
  it('says why, holds while suspended and tells it once', async () => {
    const onLayoutChange = vi.fn();
    const chart = await createPlain({ onLayoutChange });
    chart.layout = { paneMode: 'grid' };
    await chart.updateComplete;
    expect(onLayoutChange).toHaveBeenLastCalledWith({ reason: 'paneMode' });
    onLayoutChange.mockClear();
    chart.suspendLayout();
    chart.suspendLayout();
    chart.layout = {};
    chart.tasks = TASKS.slice(1);
    chart.resumeLayout();
    await new Promise((done) => setTimeout(done, 20));
    expect(onLayoutChange).not.toHaveBeenCalled();
    chart.resumeLayout();
    await chart.updateComplete;
    expect(onLayoutChange.mock.calls[0]).toEqual([{ reason: 'resume' }]);
    chart.resumeLayout();
    onLayoutChange.mockClear();
    await chart.refreshLayout();
    expect(onLayoutChange).toHaveBeenCalledWith({ reason: 'refresh' });
    expect(chart.getLayoutMetrics()).toMatchObject({ rowCount: 39 });
  });
});

describe('GANT-A01-F16 breakpoints', () => {
  it('takes the narrowest one and leaves it later than it entered', () => {
    const list = [
      { width: 900, action: 'none', name: 'mid' },
      { width: 700, action: 'grid', name: 'small' },
    ] as const;
    expect(getBreakpoint(list, 650, '')?.name).toBe('small');
    expect(getBreakpoint(list, 705, 'small')?.name).toBe('small');
    expect(getBreakpoint(list, 708, 'small')?.name).toBe('mid');
    expect(getBreakpoint(list, 1000, 'mid')).toBeUndefined();
  });

  it('acts once per crossing and puts the layout back', async () => {
    let width = 1000;
    setSizes(() => width);
    const onBreakpointChange = vi.fn();
    const chart = await createPlain({
      layout: {
        collapsible: true,
        responsiveBreakpoints: [
          { width: 800, action: 'collapseGrid', name: 'narrow' },
        ],
      },
      onBreakpointChange,
    });
    const resize = async (next: number) => {
      width = next;
      await chart.refreshLayout();
      await chart.updateComplete;
    };
    await resize(750);
    await resize(740);
    expect(onBreakpointChange.mock.calls).toEqual([
      [{ previous: '', current: 'narrow' }],
    ]);
    const grid = () => chart.shadowRoot!.querySelector('.grid-pane')!;
    expect(grid().hasAttribute('inert')).toBe(true);
    // The state to keep is the person's, not the breakpoint's.
    expect(chart.getLayoutState().collapsedPane).toBe('');
    await resize(1000);
    expect(grid().hasAttribute('inert')).toBe(false);
    expect(onBreakpointChange).toHaveBeenLastCalledWith({
      previous: 'narrow',
      current: '',
    });
  });

  it('leaves `layout` alone and keeps the mode when it is set again', async () => {
    let width = 1000;
    setSizes(() => width);
    const list = [{ width: 700, action: 'grid' as const }];
    const layout = { responsiveBreakpoints: list };
    const chart = await createPlain({ layout });
    width = 650;
    await chart.refreshLayout();
    await chart.updateComplete;
    expect(chart.layout).toBe(layout);
    chart.layout = { responsiveBreakpoints: list };
    await chart.updateComplete;
    expect(chart.shownView).toBe('table');
    // A mode the app changes to wins until the next crossing.
    chart.layout = { responsiveBreakpoints: list, paneMode: 'timeline' };
    await chart.updateComplete;
    expect(chart.shownView).toBe('timeline');
  });
});

describe('GANT-A01 layout arguments that make no sense', () => {
  it('takes unknown values and null as not given', async () => {
    const chart = await createPlain();
    await expect(
      chart.scrollToRow(4, { align: 'weird' as never }),
    ).resolves.toMatchObject({ clamped: false, top: 144 });
    await expect(chart.scrollToRow(3, null as never)).resolves.toMatchObject({
      top: 108,
    });
    await chart.setScrollState(null as never);
    await expect(
      chart.setScrollState({ top: 'a' as never }),
    ).resolves.toMatchObject({ clamped: true, top: 108 });
    for (const bad of [
      { paneMode: 'nope' },
      { collapsedPane: 'nope' },
      { splitterUnit: 'em' },
    ])
      await expect(
        chart.setLayoutState({ version: 1, ...bad } as never),
      ).resolves.toBe(false);
  });

  it('says clamped when the place asked for is out of reach', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
    const chart = await createPlain();
    // The first row cannot be at the bottom, by either method.
    await expect(
      chart.scrollToRow(0, { align: 'end' }),
    ).resolves.toMatchObject({ clamped: true });
    await expect(
      chart.scrollToTask('t0', { align: 'end' }),
    ).resolves.toMatchObject({ clamped: true });
    await expect(
      chart.scrollToDate('2040-01-01', { align: 'start' }),
    ).resolves.toMatchObject({ clamped: true });
    await expect(chart.scrollToRow(20)).resolves.toMatchObject({
      clamped: false,
    });
  });
});
