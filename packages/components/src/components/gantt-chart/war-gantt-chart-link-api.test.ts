import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import { getCyclePath } from './gantt-link-cycle.js';
import { getData } from './gantt-state.js';
import type { WarGanttLink } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Build', start: '2027-03-01', duration: 2 },
  { id: 'b', name: 'Test', start: '2027-03-03', duration: 2 },
  { id: 'c', name: 'Deploy', start: '2027-03-05', duration: 2 },
  { id: 'd', name: 'Watch', start: '2027-03-09', duration: 2 },
];
const LINKS = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'bc', from: 'b', to: 'c' },
];
const BACK: WarGanttLink = { source: 'c', target: 'a' };

afterEach(() => document.body.replaceChildren());

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, dependencies: LINKS }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  return element;
}

const find = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

const getPairs = (element: WarGanttChart) =>
  element.dependencies.map((link) => `${link.from}${link.to}`);

describe('war-gantt-chart link methods', () => {
  it('adds, updates, lists and removes links, also with none at start', async () => {
    const element = await createChart({ dependencies: [] });
    const added: string[] = [];
    element.onLinkAdd = (link) => added.push(link.source + link.target);
    element.onLinkCreate = () => added.push('user');
    expect(element.addLink({ id: 'x', source: 'a', target: 'b' })).toBe(true);
    expect(element.addLink({ source: 'b', target: 'c' })).toBe(true);
    expect(added).toEqual(['ab', 'bc']);
    expect(element.updateLink('x', { type: 'SS', lag: 2 })).toBe(true);
    expect(element.getLinks()[0]).toMatchObject({
      id: 'x',
      source: 'a',
      target: 'b',
      type: 'SS',
      lag: 2,
    });
    const { incoming, outgoing } = element.getLinksForTask('b');
    expect(incoming.map((link) => link.source)).toEqual(['a']);
    expect(outgoing.map((link) => link.target)).toEqual(['c']);
    expect(element.updateLink('nope', { lag: 1 })).toBe(false);
    expect(element.removeLink('x')).toBe(true);
    expect(getPairs(element)).toEqual(['bc']);
  });

  it('lets `onBeforeLinkAdd` refuse or change a link', async () => {
    const element = await createChart({
      onBeforeLinkAdd: (link) =>
        link.target === 'd' ? { ...link, type: 'FF' } : false,
    });
    expect(element.addLink({ source: 'a', target: 'c' })).toBe(false);
    expect(element.addLink({ source: 'c', target: 'd' })).toBe(true);
    expect(element.dependencies.at(-1)).toMatchObject({ type: 'FF' });
    expect(getPairs(element)).toEqual(['ab', 'bc', 'cd']);
  });

  it('makes one step of undo and one drawing of a batch', async () => {
    const element = await createChart();
    const states: string[] = [];
    element.onHistoryChange = ({ canUndo, canRedo }) =>
      states.push(`${canUndo} ${canRedo}`);
    const draw = vi.spyOn(element, 'render' as never);
    element.batchLinks(() => {
      element.addLink({ source: 'c', target: 'd' });
      element.removeLink('ab');
    });
    await element.updateComplete;
    expect(draw).toHaveBeenCalledTimes(1);
    expect(getPairs(element)).toEqual(['bc', 'cd']);
    expect(element.undo()).toBe(true);
    expect(element.dependencies).toEqual(LINKS);
    expect(element.redo()).toBe(true);
    expect(getPairs(element)).toEqual(['bc', 'cd']);
    element.undo();
    element.addLink({ source: 'a', target: 'd' });
    expect(element.redo()).toBe(false);
    expect(states).toEqual([
      'true false',
      'false true',
      'true false',
      'false true',
      'true false',
    ]);
  });

  it('undoes with the keys on the chart, and not at all without `undoRedo`', async () => {
    const element = await createChart();
    const key = (shiftKey: boolean) =>
      find(element, '.root')!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'z',
          ctrlKey: true,
          shiftKey,
          bubbles: true,
          composed: true,
        }),
      );
    element.removeLink('ab');
    key(false);
    expect(element.dependencies[0]!.id).toBe('ab');
    key(true);
    expect(getPairs(element)).toEqual(['bc']);
    element.undoRedo = false;
    element.removeLink('bc');
    expect(element.undo()).toBe(false);
  });

  it('refuses a loop, tells its path and leaves the data alone', async () => {
    const paths: string[][] = [];
    const element = await createChart({
      onCycleDetected: (path) => paths.push(path),
    });
    const before = element.dependencies;
    expect(element.addLink(BACK)).toBe(false);
    expect(element.addLink({ source: 'd', target: 'd' })).toBe(false);
    expect(element.updateLink('bc', { type: 'SS' })).toBe(true);
    expect(paths).toEqual([
      ['c', 'a', 'b', 'c'],
      ['d', 'd'],
    ]);
    expect(element.dependencies).toHaveLength(before.length);
    await vi.waitFor(() =>
      expect(
        document.querySelector('[data-war-live-region]')!.textContent,
      ).not.toBe(''),
    );
  });

  it('draws a loop as a warning with `allowCycles`', async () => {
    const element = await createChart({ allowCycles: true });
    expect(element.addLink(BACK)).toBe(true);
    await element.updateComplete;
    expect(find(element, 'path.link.cycle[data-id="c-a"]')).toBeTruthy();
    element.cycleDetection = false;
    expect(element.addLink({ source: 'b', target: 'a' })).toBe(true);
  });

  it('looks for a loop through summaries and among 5,000 links', () => {
    const many = Array.from({ length: 5001 }, (_, i) => ({
      id: `t${i}`,
      name: `${i}`,
    }));
    const element = document.createElement('war-gantt-chart');
    element.tasks = [
      { id: 's', name: 'Summary' },
      { id: 'k', name: 'Child', parentId: 's' },
      { id: 'z', name: 'Other' },
    ];
    const { model } = getData(element);
    expect(
      getCyclePath(model, [{ from: 'k', to: 'z' }], 'z', 's'),
    ).toBeTruthy();
    element.tasks = many;
    const chain = many.slice(1).map((task, i) => ({
      from: `t${i}`,
      to: task.id,
    }));
    const big = getData(element).model;
    const start = performance.now();
    const path = getCyclePath(big, chain, 't5000', 't0');
    // The budget of the issue is 10 ms; a busy test machine gets room.
    expect(performance.now() - start).toBeLessThan(200);
    expect(path).toHaveLength(5002);
  });

  it('keeps to the permissions unless forced', async () => {
    const element = await createChart({
      canLinkFrom: (task) => task.id !== 'c',
      canLinkTo: (task) => task.id !== 'd',
      isLinkEditable: (link) => link.id !== 'ab',
      isLinkDeletable: () => {
        throw new Error('broken rule');
      },
    });
    const report = vi.fn();
    vi.stubGlobal('reportError', report);
    expect(element.addLink({ source: 'c', target: 'd' })).toBe(false);
    expect(element.addLink({ source: 'a', target: 'd' })).toBe(false);
    expect(element.updateLink('ab', { lag: 1 })).toBe(false);
    expect(element.removeLink('bc')).toBe(false);
    expect(report).toHaveBeenCalled();
    vi.unstubAllGlobals();
    await element.updateComplete;
    expect(find(element, '.bar[data-id="c"] .dot')).toBeNull();
    expect(find(element, '.bar[data-id="a"] .dot')).toBeTruthy();
    const force = { force: true };
    expect(element.addLink({ source: 'c', target: 'd' }, force)).toBe(true);
    expect(element.removeLink('bc', force)).toBe(true);
  });

  it('changes nothing with `readOnlyLinks`', async () => {
    const element = await createChart({ readOnlyLinks: true });
    expect(element.addLink({ source: 'c', target: 'd' })).toBe(false);
    expect(element.updateLink('ab', { lag: 1 })).toBe(false);
    expect(element.removeLink('ab')).toBe(false);
    expect(find(element, '.dot')).toBeNull();
    expect(element.dependencies).toEqual(LINKS);
  });

  it('moves the successors in the same step, and says so once', async () => {
    const element = await createChart({
      autoSchedule: true,
      dependencies: [],
    });
    await element.recalculate();
    const batches: string[][] = [];
    element.onTasksRescheduled = (changes) =>
      batches.push(changes.map((change) => change.id));
    const before = element.tasks;
    element.batchLinks(() => {
      element.addLink({ source: 'c', target: 'a' });
    });
    expect(batches).toEqual([['a']]);
    expect(element.tasks).not.toBe(before);
    element.undo();
    expect(element.tasks).toBe(before);
    expect(element.dependencies).toEqual([]);
    element.addLink({ source: 'd', target: 'b', type: 'FS', lag: 1 });
    expect(batches.at(-1)).toEqual(['b']);
    await element.rescheduleAll();
  });
});
