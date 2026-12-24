import { es } from '@warlockcode/warui-core/i18n/messages/gantt-chart-parts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import { setDevMode } from '../../base/dev-warn.js';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Pour', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Frame', start: '2027-03-11', duration: 5 },
  { id: 'c', name: 'Order', start: '2027-03-18', duration: 3 },
];
const LINKS = [
  { id: 'one', source: 'a', target: 'b' },
  { source: 'b', target: 'c', type: 'FS' as const, lag: -2 },
];

afterEach(() => document.body.replaceChildren());

async function createChart(
  properties: Partial<WarGanttChart>,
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

const getAll = (element: WarGanttChart, selector: string) => [
  ...element.shadowRoot!.querySelectorAll(selector),
];

const getPaths = (element: WarGanttChart) =>
  getAll(element, 'path.link').map((path) => path.getAttribute('d'));

const getLabels = (element: WarGanttChart) =>
  getAll(element, 'text.lag').map((label) => label.textContent.trim());

async function change(
  element: WarGanttChart,
  properties: Partial<WarGanttChart>,
): Promise<void> {
  Object.assign(element, properties);
  await element.updateComplete;
}

describe('war-gantt-chart links', () => {
  it('draws one connector per link, by `source` and `target`', async () => {
    const element = await createChart({ links: LINKS });
    await vi.waitFor(() => expect(getPaths(element)).toHaveLength(2));
    expect(
      getAll(element, 'path.link').map((path) => path.getAttribute('data-id')),
    ).toEqual(['one', 'b-c']);
    expect(element.links[0]).toMatchObject({ source: 'a', target: 'b' });
    expect(element.dependencies[0]).toEqual({ id: 'one', from: 'a', to: 'b' });
    element.links = undefined;
    expect(element.dependencies).toHaveLength(2);
  });

  it('reads the id of a link from `linkIdField`', async () => {
    const element = await createChart({
      linkIdField: 'key',
      dependencies: [{ from: 'a', to: 'b', key: 'k7' } as never],
    });
    await vi.waitFor(() =>
      expect(getAll(element, '[data-id="k7"]')).toHaveLength(1),
    );
  });

  it('warns once for each task a link names that is not there', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const element = await createChart({
      links: [...LINKS, { source: 'a', target: 'zz' }],
    });
    await vi.waitFor(() => expect(getPaths(element)).toHaveLength(2));
    await change(element, {
      links: [...LINKS, { source: 'zz', target: 'b' }],
    });
    await change(element, { tasks: [...TASKS] });
    const named = warn.mock.calls.filter(([text]) =>
      String(text).includes('"zz"'),
    );
    expect(named).toHaveLength(1);
    setDevMode(false);
    warn.mockRestore();
  });

  it('hides the connectors with `showLinks` off and keeps the bars', async () => {
    const element = await createChart({ links: LINKS });
    await vi.waitFor(() => expect(getPaths(element)).toHaveLength(2));
    const bars = () =>
      getAll(element, '.bar').map((bar) => bar.getAttribute('style'));
    const before = bars();
    await change(element, { showLinks: false });
    expect(getPaths(element)).toEqual([]);
    expect(bars()).toEqual(before);
    expect(element.dependencies).toHaveLength(2);
    await change(element, { showLinks: true });
    expect(getPaths(element)).toHaveLength(2);
  });

  it('draws a link again when one of its tasks moves', async () => {
    const element = await createChart({ links: LINKS });
    await vi.waitFor(() => expect(getPaths(element)).toHaveLength(2));
    const before = getPaths(element);
    await change(element, {
      tasks: TASKS.map((task) =>
        task.id === 'b' ? { ...task, duration: 8 } : task,
      ),
    });
    expect(getPaths(element)[1]).not.toBe(before[1]);
  });

  it('labels lag and lead only when asked to', async () => {
    const element = await createChart({
      links: [
        { ...LINKS[0]!, lag: 1, lagUnit: 'week' },
        LINKS[1]!,
        { source: 'a', target: 'c' },
      ],
    });
    await vi.waitFor(() => expect(getPaths(element)).toHaveLength(3));
    expect(getLabels(element)).toEqual([]);
    await change(element, { showLagLabels: true });
    expect(getLabels(element)).toEqual(['+1w', '-2d']);
    await change(element, { formatLag: (lag) => `wait ${lag}` });
    expect(getLabels(element)).toEqual(['wait 1', 'wait -2']);
  });

  it('keeps the lag through JSON and says lag or lead in words', async () => {
    const element = await createChart({
      links: [{ ...LINKS[0]!, lag: 3 }, LINKS[1]!],
    });
    element.links = JSON.parse(JSON.stringify(element.links)) as never;
    expect(element.links.map((link) => link.lag)).toEqual([3, -2]);
    expect(element.dependencies.map((link) => link.lag)).toEqual([3, -2]);
    await vi.waitFor(() => {
      const said = getAll(element, '.lane').map((lane) =>
        lane.getAttribute('aria-label'),
      );
      expect(said.join()).toContain('(finish to start, 3 working days lag)');
      expect(said.join()).toContain('(finish to start, 2 working days lead)');
    });
  });

  it('schedules a lag in weeks as the working days of a week', async () => {
    const element = await createChart({
      nonWorkingDays: [0, 6],
      autoSchedule: true,
      links: [{ source: 'a', target: 'b', lag: 1, lagUnit: 'week' }],
    });
    const { tasks } = await element.recalculate();
    // Five working days after the Friday of the first week.
    expect(tasks.find((task) => task.id === 'b')!.start).toBe('2027-03-15');
  });

  it('names each pair of tasks apart, whatever their ids hold', async () => {
    const tasks = ['1', '1-1'].map((id) => ({ ...TASKS[0]!, id, name: id }));
    const element = await createChart({
      tasks,
      dependencies: [{ from: '1', to: '1-1' }],
    });
    const ids = () =>
      getAll(element, 'path.link').map((path) => path.getAttribute('data-id'));
    await vi.waitFor(() => expect(ids()).toEqual(['1-1%2D1']));
    await change(element, { dependencies: [{ from: '1-1', to: '1' }] });
    expect(ids()).toEqual(['1%2D1-1']);
    expect(element.removeLink('1-1-1')).toBe(false);
    expect(element.dependencies).toHaveLength(1);
  });

  it('warns once and removes nothing by an id two links share', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const element = await createChart({
      dependencies: [
        { id: 'k', from: 'a', to: 'b' },
        { id: 'k', from: 'b', to: 'c' },
      ],
    });
    const ids = () =>
      getAll(element, 'path.link').map((path) => path.getAttribute('data-id'));
    await vi.waitFor(() => expect(ids()).toEqual(['a-b', 'b-c']));
    expect(element.removeLink('k')).toBe(false);
    expect(element.dependencies).toHaveLength(2);
    expect(element.removeLink('b-c')).toBe(true);
    expect(element.dependencies[0]!.from).toBe('a');
    const shared = warn.mock.calls.filter(([text]) =>
      String(text).includes('"k"'),
    );
    expect(shared).toHaveLength(1);
    setDevMode(false);
    warn.mockRestore();
  });

  it('counts a week of lag again when the working days change', async () => {
    const element = await createChart({
      links: [{ source: 'a', target: 'b', lag: 1, lagUnit: 'week' }],
    });
    const said = () =>
      getAll(element, '.lane')
        .map((lane) => lane.getAttribute('aria-label'))
        .join();
    await vi.waitFor(() => expect(said()).toContain('7 working days lag'));
    await change(element, { nonWorkingDays: [0, 6] });
    expect(said()).toContain('5 working days lag');
    await change(element, { nonWorkingDays: [0, 1, 2, 3, 4, 5, 6] });
    expect(said()).toContain('1 working day lag');
  });

  it('writes the unit of a lag in the language of the chart', async () => {
    registerMessages('gantt-chart-parts', 'es', es);
    const element = await createChart({
      showLagLabels: true,
      links: [{ source: 'a', target: 'b', lag: 2, lagUnit: 'week' }],
    });
    element.lang = 'es';
    element.requestUpdate();
    await vi.waitFor(() => expect(getLabels(element)).toEqual(['+2sem']));
  });
});
