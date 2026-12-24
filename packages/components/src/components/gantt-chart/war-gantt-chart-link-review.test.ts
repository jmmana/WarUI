import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './war-gantt-chart.js';
import { getCyclePath } from './gantt-link-cycle.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Build', start: '2027-03-01', duration: 2 },
  { id: 'b', name: 'Test', start: '2027-03-01', duration: 2 },
  { id: 'c', name: 'Deploy', start: '2027-03-01', duration: 2 },
];

afterEach(() => document.body.replaceChildren());

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  return element;
}

const getStarts = (element: WarGanttChart) =>
  element.tasks.map((task) => String(task.start));

async function createScheduled() {
  const element = await createChart({ autoSchedule: true });
  await element.recalculate();
  const batches: string[][] = [];
  element.onTasksRescheduled = (changes) =>
    batches.push(changes.map((change) => change.id));
  return { element, batches };
}

describe('war-gantt-chart link methods, review', () => {
  it('tells of moved tasks only when the change is applied', async () => {
    const { element, batches } = await createScheduled();
    const cancel = (event: Event) => event.preventDefault();
    element.addEventListener('war-dependency-add', cancel);
    expect(element.addLink({ source: 'a', target: 'b' })).toBe(false);
    expect(batches).toEqual([]);
    element.removeEventListener('war-dependency-add', cancel);
    let seen = '';
    element.onTasksRescheduled = () => {
      seen = `${element.dependencies.length} ${getStarts(element)[1]!}`;
    };
    element.addLink({ source: 'a', target: 'b' });
    expect(seen).toBe('1 2027-03-03');
  });

  it('schedules a batch once, as part of its one step', async () => {
    const { element, batches } = await createScheduled();
    const before = element.tasks;
    element.batchLinks(() => {
      element.addLink({ source: 'a', target: 'b' });
      expect(element.tasks).toBe(before);
      element.addLink({ source: 'b', target: 'c' });
    });
    expect(batches).toEqual([['b', 'c']]);
    expect(element.undo()).toBe(true);
    expect(element.tasks).toBe(before);
    expect(element.dependencies).toEqual([]);
  });

  it('leaves links and dates agreeing when a batch throws', async () => {
    const { element, batches } = await createScheduled();
    expect(() =>
      element.batchLinks(() => {
        element.addLink({ source: 'a', target: 'b' });
        throw new Error('broken');
      }),
    ).toThrow('broken');
    expect(getStarts(element)[1]).toBe('2027-03-03');
    expect(batches).toEqual([['b']]);
    element.undo();
    expect(element.dependencies).toEqual([]);
    expect(getStarts(element)[1]).toBe('2027-03-01');
  });

  it('forgets the history when `undoRedo` is turned off', async () => {
    const element = await createChart();
    element.addLink({ source: 'a', target: 'b' });
    element.undoRedo = false;
    await element.updateComplete;
    element.undoRedo = true;
    await element.updateComplete;
    expect(element.undo()).toBe(false);
    element.addLink({ source: 'b', target: 'c' });
    element.undoRedo = false;
    element.addLink({ source: 'a', target: 'c' });
    element.undoRedo = true;
    expect(element.undo()).toBe(false);
    expect(element.dependencies).toHaveLength(3);
  });

  it('takes a `null` answer as no change, and warns about half a link', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const element = await createChart({
      onBeforeLinkAdd: () => null as never,
    });
    expect(element.addLink({ source: 'a', target: 'b' })).toBe(true);
    element.onBeforeLinkAdd = () => ({ source: 'b' }) as never;
    expect(element.addLink({ source: 'b', target: 'c' })).toBe(false);
    expect(element.dependencies).toEqual([{ from: 'a', to: 'b' }]);
    expect(String(warn.mock.calls.at(-1)?.[0])).toContain('onBeforeLinkAdd');
    setDevMode(false);
    warn.mockRestore();
  });

  it('forces a link on a read-only chart that had none, and undoes it', async () => {
    const element = await createChart({ readonly: true });
    const force = { force: true };
    expect(element.addLink({ source: 'a', target: 'b' }, force)).toBe(true);
    expect(element.undo()).toBe(false);
    expect(element.undo(force)).toBe(true);
    expect(element.dependencies).toEqual([]);
    expect(element.redo(force)).toBe(true);
    expect(element.dependencies).toHaveLength(1);
  });

  it('looks once at each task under large summaries', () => {
    const element = document.createElement('war-gantt-chart');
    const children = (parent: string) =>
      Array.from({ length: 5000 }, (_, i) => ({
        id: `${parent}${i}`,
        name: `${i}`,
        parentId: parent,
      }));
    element.tasks = [
      { id: 'p', name: 'First' },
      ...children('p'),
      { id: 'q', name: 'Second' },
      ...children('q'),
      { id: 'z', name: 'Other' },
    ];
    const { model } = getData(element);
    const links = [{ from: 'p', to: 'q' }];
    const start = performance.now();
    expect(getCyclePath(model, links, 'z', 'p')).toBeUndefined();
    const many = children('q').map(({ id }) => ({ from: 'p', to: id }));
    expect(getCyclePath(model, many, 'z', 'p')).toBeUndefined();
    expect(getCyclePath(model, links, 'q7', 'p3')).toBeDefined();
    // Room for a busy machine; looking again at each child takes seconds.
    expect(performance.now() - start).toBeLessThan(500);
  });
});
