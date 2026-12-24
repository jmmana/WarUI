import { afterEach, describe, expect, it } from 'vitest';
import './war-gantt-chart.js';
import { getHistory } from './gantt-history.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Build', start: '2027-03-01', duration: 2 },
  { id: 'b', name: 'Test', start: '2027-03-03', duration: 2 },
];

afterEach(() => document.body.replaceChildren());

async function createChart(): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, dependencies: [] });
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  return element;
}

describe('war-gantt-chart history under `readOnlyLinks`', () => {
  it('keeps a step that changes links, and says it cannot be undone', async () => {
    const element = await createChart();
    const states: string[] = [];
    element.onHistoryChange = ({ canUndo, canRedo }) =>
      states.push(`${canUndo} ${canRedo}`);
    element.addLink({ source: 'a', target: 'b' });
    element.readOnlyLinks = true;
    await element.updateComplete;
    expect(states.at(-1)).toBe('false false');
    expect(element.undo()).toBe(false);
    expect(element.dependencies).toHaveLength(1);
    element.readOnlyLinks = false;
    await element.updateComplete;
    expect(states.at(-1)).toBe('true false');
    expect(element.undo()).toBe(true);
    element.readOnlyLinks = true;
    await element.updateComplete;
    expect(states.at(-1)).toBe('false false');
    expect(element.redo()).toBe(false);
    expect(element.dependencies).toHaveLength(0);
    expect(element.redo({ force: true })).toBe(true);
    expect(element.dependencies).toHaveLength(1);
  });

  it('still undoes and redoes a step of tasks only', async () => {
    const element = await createChart();
    element.addLink({ source: 'a', target: 'b' });
    getHistory(element).applyData({ tasks: [TASKS[0]!] });
    element.readOnlyLinks = true;
    expect(element.undo()).toBe(true);
    expect(element.tasks).toHaveLength(2);
    expect(element.dependencies).toHaveLength(1);
    // The next step back adds the link: it stays.
    expect(element.undo()).toBe(false);
    expect(element.redo()).toBe(true);
    expect(element.tasks).toHaveLength(1);
  });
});
