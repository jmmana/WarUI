import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getAll,
  getBar,
  getEvents,
  createChart,
  getOne,
  syncChart,
  TASKS,
} from './war-gantt-chart-accept-helpers.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('GANT-A01-F01 split panes', () => {
  it('has one table pane, one splitter and one timeline, row for row', async () => {
    const element = await createChart({ splitterPosition: 40 });
    for (const part of ['grid-pane', 'splitter', 'timeline-pane'])
      expect(getAll(element, `[part=${part}]`)).toHaveLength(1);
    expect(getOne(element, '.grid-pane').getAttribute('aria-label')).toBe(
      'Task grid',
    );
    expect(getOne(element, '.timeline-pane').getAttribute('aria-label')).toBe(
      'Timeline',
    );
    const tops = (pane: string) =>
      getAll(element, `${pane} .body .row`).map((row) => row.style.cssText);
    expect(tops('.grid-pane')).toEqual(tops('.timeline-pane'));
    expect(tops('.grid-pane')).toHaveLength(3);
    expect(getOne(element, '.splitter').getAttribute('aria-valuenow')).toBe(
      '384',
    );
  });

  it('calls onReady once, after everything is drawn', async () => {
    const onReady = vi.fn(() => {});
    const element = await createChart({ onReady, dependencies: [] });
    await vi.waitFor(() => expect(onReady).toHaveBeenCalledTimes(1));
    element.tasks = [...TASKS];
    await syncChart(element);
    element.remove();
    document.body.append(element);
    await syncChart(element);
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('keeps headers and says there are no tasks in both panes', async () => {
    const element = await createChart({ tasks: [] });
    expect(getAll(element, '.empty')).toHaveLength(2);
    expect(getAll(element, '.head')).toHaveLength(2);
  });

  it('shows the days of timelineRange, and tasks without an end', async () => {
    const element = await createChart({
      tasks: [{ id: 'x', name: 'X', start: '2027-03-01' }],
      timelineRange: { start: '2027-03-01', end: '2027-03-02' },
    });
    expect(getOne(element, '.scale').style.width).toBe('64px');
    expect(getBar(element, 'x')).toBeTruthy();
  });
});

describe('GANT-A02-F06 zoom', () => {
  it('steps along the ladder and stops at the limits', async () => {
    const element = await createChart({ maxZoomLevel: 'day/6h' });
    const events = getEvents<{ from: string; to: string; centerDate: Date }>(
      element,
      'war-zoom-change',
    );
    const onZoomChange = vi.fn();
    element.onZoomChange = onZoomChange;
    expect(element.zoomLevel).toBe('week/day');
    expect(element.zoomIn()).toBe(true);
    await syncChart(element);
    expect(element.zoomLevel).toBe('day/6h');
    expect(element.canZoomIn()).toBe(false);
    expect(element.zoomIn()).toBe(false);
    await syncChart(element);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ from: 'week/day', to: 'day/6h' });
    expect(events[0]!.centerDate).toBeInstanceOf(Date);
    expect(onZoomChange).toHaveBeenCalledTimes(1);
    const button = getOne(
      element,
      '[aria-label="Zoom in"], [part=button][title="Zoom in"]',
    );
    expect(button?.getAttribute('aria-disabled') ?? 'true').toBe('true');
  });

  it('takes rapid steps one after another and ignores crossed limits', async () => {
    const element = await createChart({
      minZoomLevel: 'day/hour',
      maxZoomLevel: 'year/month',
    });
    expect(element.zoomOut()).toBe(true);
    expect(element.zoomOut()).toBe(true);
    await syncChart(element);
    expect(element.zoomLevel).toBe('year/month');
    expect(element.canZoomOut()).toBe(true);
  });

  it('draws hours at the closest level', async () => {
    const element = await createChart({ zoomLevel: 'day/hour' });
    expect(getAll(element, '.lower .tick')[1]!.textContent.trim()).toMatch(
      /^\d\d/,
    );
  });
});

describe('GANT-A03-F11 baseline', () => {
  const tasks = [
    {
      id: 'x',
      name: 'X',
      start: '2027-03-04',
      end: '2027-03-08',
      planned: '2027-03-01',
      plannedEnd: '2027-03-05',
    },
    {
      id: 'm',
      name: 'M',
      type: 'milestone' as const,
      start: '2027-03-09',
      planned: '2027-03-09',
    },
    { id: 'n', name: 'N', start: '2027-03-01' },
  ];
  const fields = {
    tasks,
    showBaseline: true,
    baselineStartField: 'planned',
    baselineEndField: 'plannedEnd',
  };

  it('uses the given fields, the time scale and a hollow milestone', async () => {
    const element = await createChart(fields);
    await vi.waitFor(() =>
      expect(getAll(element, '.baseline')).toHaveLength(2),
    );
    const [x, m] = getAll(element, '.baseline');
    expect(parseFloat(x!.style.insetInlineStart)).toBe(
      parseFloat(getBar(element, 'x').style.insetInlineStart) - 3 * 32,
    );
    expect(x!.style.width).toBe(`${5 * 32}px`);
    expect(m!.classList.contains('point')).toBe(true);
    expect(x!.dataset['drag']).toBeUndefined();
  });

  it('makes the bar thinner only below, and says the variance', async () => {
    const element = await createChart(fields);
    await vi.waitFor(() =>
      expect(getBar(element, 'x').classList.contains('under-baseline')).toBe(
        true,
      ),
    );
    const lane = getOne(element, '.timeline-pane .row[data-id="x"] .lane');
    expect(lane.getAttribute('aria-description')).toContain(
      '3 days later than baseline',
    );
    element.baselinePosition = 'behind';
    element.baselineStyle = 'outline';
    await syncChart(element);
    expect(getBar(element, 'x').classList.contains('under-baseline')).toBe(
      false,
    );
    expect(getOne(element, '.baseline').className).toContain('outline behind');
  });
});

describe('GANT-A23-F15 right to left', () => {
  it('follows the page or the property, and reports changes', async () => {
    const element = await createChart();
    const events = getEvents<{ direction: string }>(
      element,
      'war-direction-change',
    );
    const root = () => getOne(element, '.root').getAttribute('dir');
    expect(root()).toBe('ltr');
    element.direction = 'rtl';
    await syncChart(element);
    expect(root()).toBe('rtl');
    element.direction = 'auto';
    await syncChart(element);
    element.style.direction = 'rtl';
    element.requestUpdate();
    await syncChart(element);
    expect(root()).toBe('rtl');
    expect(events.map((item) => item.direction)).toEqual(['rtl', 'ltr', 'rtl']);
  });
});
