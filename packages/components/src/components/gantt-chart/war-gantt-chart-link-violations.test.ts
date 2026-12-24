import { afterEach, describe, expect, it } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Design', start: '2027-03-01', duration: 4 },
  { id: 'b', name: 'Build', start: '2027-03-03', duration: 4 },
];

afterEach(() => document.body.replaceChildren());

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, showViolations: true }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  await element.updateComplete;
  return element;
}

const findAll = (element: WarGanttChart, selector: string) => [
  ...element.shadowRoot!.querySelectorAll(selector),
];

const moveSuccessor = async (element: WarGanttChart, start: string) => {
  element.tasks = [TASKS[0]!, { ...TASKS[1]!, start }];
  await element.updateComplete;
};

describe('war-gantt-chart links that do not hold', () => {
  it('lists, marks and describes one, until the task is moved', async () => {
    const told: number[] = [];
    const element = await createChart({
      dependencies: [{ id: 'ab', from: 'a', to: 'b' }],
      violationLinkClass: 'late',
      onViolationsChange: (list) => told.push(list.length),
    });
    expect(element.getViolations()).toEqual([
      { id: 'ab', source: 'a', target: 'b', type: 'FS', days: 2 },
    ]);
    expect(findAll(element, 'path.link.violation.late')).toHaveLength(1);
    expect(findAll(element, '.warning title')[0]!.textContent).toBe(
      'Starts 2 days before Design finishes',
    );
    expect(element.shadowRoot!.textContent).toContain(
      'Starts 2 days before Design finishes',
    );
    await moveSuccessor(element, '2027-03-05');
    expect(element.getViolations()).toEqual([]);
    expect(findAll(element, '.violation, .warning')).toHaveLength(0);
    expect(told).toEqual([1, 0]);
  });

  it.each([
    ['FS', 0, 2],
    ['SS', 3, 1],
    ['FF', 1, 0],
    ['FF', 3, 1],
    ['SF', 6, 0],
    ['SF', 9, 3],
  ] as const)('counts %s with lag %i as %i days', async (type, lag, days) => {
    const element = await createChart({
      dependencies: [{ from: 'a', to: 'b', type, lag }],
    });
    expect(element.getViolations()[0]?.days ?? 0).toBe(days);
  });

  it('draws nothing without `showViolations`, but still answers', async () => {
    const element = await createChart({
      showViolations: false,
      dependencies: [{ from: 'a', to: 'b' }],
    });
    expect(findAll(element, '.violation, .warning')).toHaveLength(0);
    expect(element.getViolations()).toHaveLength(1);
  });
});
