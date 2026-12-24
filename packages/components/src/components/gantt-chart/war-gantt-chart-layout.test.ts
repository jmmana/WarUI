import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChart,
  getAll,
  getEvents,
  getOne,
  syncChart,
} from './war-gantt-chart-accept-helpers.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const settle = async (element: WarGanttChart) => {
  await new Promise((resolve) => setTimeout(resolve, 20));
  await syncChart(element);
};

const has = (element: WarGanttChart, name: string) =>
  getOne(element, '.frame').classList.contains(name);

/** A narrow chart: the test page is 960 px wide. */
const NARROW = { responsiveBreakpoint: 2000 };

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

describe('narrow layouts (A22-F25)', () => {
  it('changes nothing without `layout`', async () => {
    const element = await createChart();
    await settle(element);
    expect(has(element, 'split')).toBe(true);
    expect(element.hasAttribute('data-layout')).toBe(false);
  });

  it('stacks the task list above the timeline and says so', async () => {
    const onChange = vi.fn();
    const element = document.createElement('war-gantt-chart');
    const events = getEvents(element, 'war-layout-mode-change');
    element.onLayoutModeChange = onChange;
    element.layout = NARROW;
    element.tasks = [{ id: 'a', name: 'Design', start: '2027-03-01' }];
    document.body.append(element);
    await settle(element);
    expect(has(element, 'stacked')).toBe(true);
    expect(getOne(element, '.splitter')).toBeNull();
    expect(getAll(element, '[role="treegrid"] [role="columnheader"]')).toEqual([
      expect.anything(),
    ]);
    expect(getOne(element, '[role="treegrid"]')).toBeTruthy();
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ mode: 'stacked' });
    expect(events).toEqual([{ mode: 'stacked' }]);
  });

  it('keeps the focused task when the layout changes', async () => {
    const modes: string[] = [];
    const element = await createChart({
      layout: { responsiveBreakpoint: 100 },
      onLayoutModeChange: ({ mode }) => modes.push(mode),
    });
    await settle(element);
    const cell = getOne(element, '.row[data-id="b"] [data-col="2"]');
    cell.click();
    cell.focus();
    element.layout = NARROW;
    await settle(element);
    const focused = () => element.shadowRoot!.activeElement as HTMLElement;
    expect(focused().closest<HTMLElement>('.row')!.dataset['id']).toBe('b');
    element.layout = { ...NARROW, narrowMode: 'timeline-only' };
    await settle(element);
    expect(focused().closest<HTMLElement>('.row')!.dataset['id']).toBe('b');
    expect(focused().classList.contains('lane')).toBe(true);
    expect(getOne(element, '.grid-pane')).toBeNull();
    expect(modes).toEqual(['stacked', 'timeline-only']);
  });

  it('shows the hidden values of a task on focus until Escape', async () => {
    const element = await createChart({ layout: NARROW });
    await settle(element);
    getOne(element, '.row[data-id="a"] .name').focus();
    const tip = getOne(element, '[role="tooltip"]');
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toContain('Task: Design');
    expect(tip.textContent).toContain('Start:');
    press(getOne(element, '.row[data-id="a"] .name'), 'Escape');
    expect(tip.hidden).toBe(true);
  });

  it('shows a cut value only when it is cut', async () => {
    const element = await createChart({
      a11y: { textSpacingSafe: true },
    });
    await settle(element);
    const cell = getOne(element, '.row[data-id="a"] .name');
    const tip = getOne(element, '[role="tooltip"]');
    cell.focus();
    expect(tip.hidden).toBe(true);
    cell.blur();
    const text = cell.querySelector<HTMLElement>('.text')!;
    vi.spyOn(text, 'scrollWidth', 'get').mockReturnValue(300);
    cell.focus();
    expect(tip.textContent).toBe('Design');
    expect(tip.hidden).toBe(false);
  });

  it('grows rows with the text', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(39);
    const element = await createChart({ a11y: { textSpacingSafe: true } });
    await settle(element);
    expect(element.rowHeight).toBe(49);
    expect(getOne(element, '.frame').style.getPropertyValue('--row')).toBe(
      '49px',
    );
    element.rowHeight = 60;
    await settle(element);
    expect(element.rowHeight).toBe(60);
  });

  it('lets the keyboard reach a timeline without tasks', async () => {
    const element = await createChart({ tasks: [] });
    const pane = getOne(element, '.timeline-pane');
    expect(pane.getAttribute('tabindex')).toBe('0');
    expect(pane.getAttribute('aria-label')).toBe('Timeline');
  });
});
