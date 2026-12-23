import { describe, expect, it } from 'vitest';
import {
  buildGanttModel,
  createWorkCalendar,
  removeTask,
  type GanttDependency,
  type GanttTask,
} from './index.js';
import { buildGanttGraph } from './graph.js';

const calendar = createWorkCalendar();

describe('links that close a circle', () => {
  it('costs a few passes over 10,000 linked tasks, not one per link', () => {
    const size = 10_000;
    const tasks = Array.from({ length: size }, (_, i) => ({
      id: `${i}`,
      name: `${i}`,
    }));
    // Listed from the end, each link would search the whole chain before it.
    const links = tasks
      .slice(1)
      .map((_, i) => ({ from: `${i}`, to: `${i + 1}` }));
    links.reverse();
    links.push({ from: `${size - 1}`, to: '0' });
    let steps = 0;
    const graph = buildGanttGraph(
      buildGanttModel(tasks, calendar),
      links,
      () => steps++,
    );
    expect(graph.rejected).toEqual([links.at(-1)]);
    expect(steps).toBeGreaterThan(0);
    expect(steps).toBeLessThan(size * 20);
  }, 120_000);

  it('rejects the later link of a circle, whatever the order of tasks', () => {
    const tasks = ['c', 'b', 'a'].map((id) => ({ id, name: id }));
    const links = [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
      { from: 'c', to: 'a' },
      { from: 'a', to: 'c' },
    ];
    const graph = buildGanttGraph(buildGanttModel(tasks, calendar), links);
    expect(graph.rejected).toEqual([links[2]]);
  });
});

describe('a list that mixes children and parentId', () => {
  it('removes a nested task', () => {
    const tasks: GanttTask[] = [
      { id: 'a', name: 'A', children: [{ id: 'b', name: 'B' }] },
      { id: 'c', name: 'C', parentId: 'a' },
    ];
    const next = removeTask(tasks, calendar, 'b')!;
    expect(buildGanttModel(next.tasks, calendar).byId.has('b')).toBe(false);
    expect(buildGanttModel(next.tasks, calendar).byId.has('c')).toBe(true);
  });
});

describe('the same link written two ways', () => {
  it('counts 1 and "1" once', () => {
    // Plain JavaScript data may use numbers; that is the case under test.
    const tasks = [1, 2].map((id) => ({ id, name: `${id}` })) as unknown[];
    const links = [
      { from: 1, to: 2 },
      { from: '1', to: '2' },
    ] as unknown[] as GanttDependency[];
    const graph = buildGanttGraph(
      buildGanttModel(tasks as GanttTask[], calendar),
      links,
    );
    expect(graph.links).toHaveLength(1);
    expect(graph.rejected).toEqual([links[1]]);
  });
});
