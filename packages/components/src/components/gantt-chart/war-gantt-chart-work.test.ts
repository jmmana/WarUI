import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { LinkType } from '@warlockcode/warui-core/gantt/types';
import type {
  WarGanttCriticalDetail,
  WarGanttScheduleDetail,
} from './gantt-option-types.js';
import type { WarGanttTaskChangeDetail } from './gantt-types.js';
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

const LINKS = [{ from: 'a', to: 'b' }];

describe('GANT-A06-F02 link types', () => {
  it('anchors each type on its edges, from any case or code', async () => {
    const paths: string[] = [];
    for (const type of ['ss', 1, 'FF', 2, 'sf', 3] as const) {
      const element = await createChart({
        dependencies: [{ from: 'a', to: 'b', type }],
      });
      await vi.waitFor(() => expect(getOne(element, 'path.link')).toBeTruthy());
      paths.push(getOne(element, 'path.link').getAttribute('d')!);
      element.remove();
    }
    expect(paths[0]).toBe(paths[1]);
    expect(paths[2]).toBe(paths[3]);
    expect(paths[4]).toBe(paths[5]);
    // Design is 0 to 160 px after the range starts, Build 64 to 224.
    const ends = paths.map((d) => {
      const numbers = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      return [numbers[0]!, numbers.at(-2)!];
    });
    const origin = ends[0]![0]!;
    expect(ends[0]).toEqual([origin, origin + 64]);
    expect(ends[2]).toEqual([origin + 160, origin + 224]);
    expect(ends[4]).toEqual([origin, origin + 224]);
    expect(LinkType.SF).toBe('SF');
  });

  it('draws an unknown type as FS with a warning, and follows data', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const element = await createChart({
      dependencies: [{ from: 'a', to: 'b', type: 'XY' as 'FS' }],
    });
    const label = () =>
      getOne(element, '.timeline-pane .row[data-id="b"] .lane').getAttribute(
        'aria-label',
      );
    await vi.waitFor(() => expect(label()).toContain('finish to start'));
    expect(warn.mock.calls.flat().join(' ')).toContain('XY');
    element.dependencies = [{ from: 'a', to: 'b', type: 'SS' }];
    await syncChart(element);
    expect(label()).toContain('start to start');
    warn.mockRestore();
    setDevMode(false);
  });
});

describe('GANT-A07-F01 scheduling', () => {
  it('leaves the dates alone until it is enabled, then runs once', async () => {
    const onScheduleComplete = vi.fn<(d: WarGanttScheduleDetail) => void>();
    const element = await createChart({
      dependencies: LINKS,
      onScheduleComplete,
    });
    expect(element.tasks).toBe(TASKS);
    element.scheduling = { enabled: true };
    await vi.waitFor(() => expect(onScheduleComplete).toHaveBeenCalled());
    await syncChart(element);
    expect(onScheduleComplete).toHaveBeenCalledTimes(1);
    expect(onScheduleComplete.mock.calls[0]![0].changes).toEqual([
      {
        id: 'b',
        old: { start: '2027-03-03', end: '2027-03-07' },
        new: { start: '2027-03-06', end: '2027-03-10' },
      },
    ]);
    const moved = element.tasks;
    element.scheduling = { enabled: false };
    await syncChart(element);
    expect(element.tasks).toBe(moved);
  });

  it('recalculates on demand, with your own engine too', async () => {
    const element = await createChart({
      scheduling: {
        engine: () => [{ id: 'a', start: '2027-04-01', end: '2027-04-02' }],
      },
    });
    const events = getEvents<WarGanttScheduleDetail>(
      element,
      'war-schedule-complete',
    );
    const result = await element.recalculate();
    expect(result.changes.map((item) => item.id)).toEqual(['a']);
    expect(events).toHaveLength(1);
    expect(element.tasks[0]).toMatchObject({ start: '2027-04-01' });
  });

  it('accepts an empty list and tasks without dates', async () => {
    const element = await createChart({
      tasks: [{ id: 'q', name: 'No dates' }],
    });
    expect((await element.recalculate()).changes).toEqual([]);
    element.tasks = [];
    expect((await element.recalculate()).changes).toEqual([]);
  });
});

describe('GANT-A09-F01 critical path', () => {
  it('marks only tasks without slack and reports them once', async () => {
    const element = await createChart({ dependencies: LINKS });
    const events = getEvents<WarGanttCriticalDetail>(
      element,
      'war-critical-path-change',
    );
    element.criticalPath = { enabled: true, cssClass: 'urgent' };
    await vi.waitFor(() => expect(events).toHaveLength(1));
    await syncChart(element);
    expect(events[0]!.ids).toEqual(['m']);
    expect(element.getTask('m')!.isCritical).toBe(true);
    expect(element.getTask('a')!.isCritical).toBe(false);
    expect(getAll(element, '.bar.critical.urgent')).toHaveLength(1);
    expect(getBar(element, 'm').getAttribute('aria-description')).toBe(
      'Critical task',
    );
    expect(getOne(element, '.bar.critical .mark')).toBeTruthy();
    element.criticalPath = { enabled: true, highlight: 'outline' };
    await syncChart(element);
    expect(getAll(element, '.bar.critical.outline')).toHaveLength(1);
    expect(events).toHaveLength(1);
    element.criticalPath = false;
    await syncChart(element);
    expect(events.map((item) => item.ids)).toEqual([['m'], []]);
    expect(getAll(element, '.bar.critical')).toHaveLength(0);
  });

  it('reports an empty list for no tasks, and one task as critical', async () => {
    const element = await createChart({ tasks: [] });
    const events = getEvents<WarGanttCriticalDetail>(
      element,
      'war-critical-path-change',
    );
    element.criticalPath = true;
    await vi.waitFor(() => expect(events[0]?.ids).toEqual([]));
    element.tasks = [TASKS[0]!];
    await vi.waitFor(() => expect(events[1]?.ids).toEqual(['a']));
  });
});

describe('GANT-A10-F01 drag to move', () => {
  const pointer = (target: EventTarget, type: string, x: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        clientX: x,
        button: 0,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  const names = [
    'war-task-drag-start',
    'war-task-drag',
    'war-task-drag-end',
    'war-task-change',
  ];
  async function setUp(props = {}) {
    const element = await createChart({ tasks: [TASKS[0]!], ...props });
    const log: string[] = [];
    for (const name of names)
      element.addEventListener(name, () => log.push(name.slice(4)));
    pointer(getBar(element, 'a'), 'pointerdown', 100);
    await vi.waitFor(() => expect(element.getEditor()).toBeTruthy());
    pointer(getBar(element, 'a'), 'pointerdown', 100);
    return { element, log };
  }

  it('shows a ghost and shifts both dates by the days dragged', async () => {
    const { element, log } = await setUp();
    const changes = getEvents<WarGanttTaskChangeDetail>(
      element,
      'war-task-change',
    );
    pointer(window, 'pointermove', 100 + 2 * 32);
    await syncChart(element);
    expect(getAll(element, '.bar.ghost')).toHaveLength(1);
    expect(getAll(element, '.bar.origin')).toHaveLength(1);
    pointer(window, 'pointerup', 100 + 2 * 32);
    await vi.waitFor(() => expect(changes).toHaveLength(1));
    expect(log).toEqual([
      'task-drag-start',
      'task-drag',
      'task-drag-end',
      'task-change',
    ]);
    expect(changes[0]).toMatchObject({
      start: '2027-03-03',
      end: '2027-03-07',
      previous: { start: '2027-03-01', end: '2027-03-05' },
    });
  });

  it('changes nothing back at the start, on blur or with move off', async () => {
    const { element, log } = await setUp();
    pointer(window, 'pointermove', 140);
    pointer(window, 'pointermove', 100);
    pointer(window, 'pointerup', 100);
    expect(log).not.toContain('task-change');
    pointer(getBar(element, 'a'), 'pointerdown', 100);
    pointer(window, 'pointermove', 200);
    window.dispatchEvent(new Event('blur'));
    pointer(window, 'pointerup', 200);
    await syncChart(element);
    expect(element.tasks[0]).toEqual(TASKS[0]);
    element.editing = { move: false };
    await syncChart(element);
    expect(getBar(element, 'a').dataset['drag']).toBeUndefined();
    expect(getBar(element, 'a').getAttribute('role')).toBe('button');
    expect(getBar(element, 'a').getAttribute('aria-label')).toContain('Design');
  });
});

describe('GANT-A21-F01 row virtualization', () => {
  const tasks = Array.from({ length: 2000 }, (_, i) => ({
    id: String(i),
    name: `Task ${i}`,
    start: '2027-03-01',
  }));
  const rows = '.grid-pane .body .row';

  it('keeps only the rows in view, with their real positions', async () => {
    const element = await createChart({ tasks, rowHeight: 32 });
    const limit = Math.ceil((400 - 48) / 32) + 2 * 6 + 2;
    expect(getAll(element, rows).length).toBeLessThanOrEqual(limit);
    expect(getOne(element, '.grid-pane .body').style.height).toBe('64000px');
    expect(element.getVisibleRowRange()).toEqual({
      startIndex: 0,
      endIndex: 10,
    });
    element.virtualization = { rows: { enabled: false } };
    await syncChart(element);
    expect(getAll(element, rows)).toHaveLength(2000);
  });

  it('reports the range only when a scroll changes it', async () => {
    const onVisibleRangeChange = vi.fn();
    const element = await createChart({
      tasks,
      rowHeight: 32,
      onVisibleRangeChange,
    });
    const pane = getOne(element, '.timeline-pane');
    const scroll = async (top: number) => {
      pane.scrollTop = top;
      pane.dispatchEvent(new Event('scroll'));
      await new Promise((done) => requestAnimationFrame(done));
      await syncChart(element);
    };
    await scroll(1);
    await scroll(640);
    await scroll(640);
    expect(onVisibleRangeChange.mock.calls).toEqual([
      [{ startIndex: 0, endIndex: 11 }],
      [{ startIndex: 20, endIndex: 30 }],
    ]);
    const indexes = (side: string) =>
      getAll(element, `${side} .body .row`).map((row) =>
        row.getAttribute('aria-rowindex'),
      );
    expect(indexes('.grid-pane')).toEqual(indexes('.timeline-pane'));
    expect(getOne(element, '.grid-scroll').scrollTop).toBe(640);
  });
});
