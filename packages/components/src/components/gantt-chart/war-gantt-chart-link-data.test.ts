import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttDependency, WarGanttValidation } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

// 2027-03-05 is a Friday; `a` ends on it.
const TASKS = [
  { id: 'a', name: 'Pour', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Frame', start: '2027-03-08', duration: 2 },
  { id: 'c', name: 'Roof', start: '2027-03-18', duration: 2 },
  { id: 'd', name: 'Paint', start: '2027-03-25', duration: 2 },
];

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, dependencies: [] }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  await element.updateComplete;
  return element;
}

const find = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

const getStart = (element: WarGanttChart, id: string) =>
  String(element.tasks.find((task) => task.id === id)!.start);

const link = (extra: Partial<WarGanttDependency> = {}) => ({
  id: 'ab',
  from: 'a',
  to: 'b',
  ...extra,
});

describe('war-gantt-chart calendar-aware lag', () => {
  async function schedule(extra: Partial<WarGanttChart>, lag = link()) {
    const element = await createChart({
      autoSchedule: true,
      nonWorkingDays: [0, 6],
      ...extra,
    });
    element.addLink({ ...lag, source: 'a', target: 'b' });
    await element.updateComplete;
    return getStart(element, 'b');
  }

  it('skips days off in working mode and counts them in elapsed mode', async () => {
    expect(await schedule({}, link({ lag: 2 }))).toBe('2027-03-10');
    const elapsed = link({ lag: 3, lagMode: 'elapsed' });
    // Saturday plus three days is Tuesday.
    expect(await schedule({}, elapsed)).toBe('2027-03-09');
    expect(
      await schedule({ defaultLagMode: 'elapsed' }, link({ lag: 3 })),
    ).toBe('2027-03-09');
    const calendar = { nonWorkingDays: [0, 6], holidays: ['2027-03-08'] };
    expect(await schedule({ calendar }, link({ lag: 2 }))).toBe('2027-03-11');
  });

  it('marks elapsed lag in its label and in words', async () => {
    const element = await createChart({
      showLagLabels: true,
      dependencies: [link({ lag: 2, lagMode: 'elapsed' })],
    });
    expect(find(element, 'text.lag')!.textContent.trim()).toBe('+2ed');
    const lane = find(element, '.row[data-id="b"] .lane')!;
    expect(lane.getAttribute('aria-label')).toContain('2 elapsed days lag');
  });
});

describe('war-gantt-chart connector styles', () => {
  it('names the type, adds the classes and the style of a link', async () => {
    const element = await createChart({
      dependencies: [link({ type: 'SS', style: 'stroke-width: 4' })],
      linkClass: () => ['external', 'late'],
    });
    const path = find(element, 'path.link')!;
    expect([...path.classList]).toEqual([
      'link',
      'war-gantt-link--ss',
      'external',
      'late',
    ]);
    expect(path.getAttribute('style')).toBe('stroke-width: 4');
    expect(find(element, '.arrow')!.classList).toContain('war-gantt-link--ss');
    element.linkClass = () => undefined;
    await element.updateComplete;
    expect(find(element, 'path.external')).toBeNull();
  });
});

describe('war-gantt-chart loop report', () => {
  const LOOPS = [
    link(),
    { id: 'bc', from: 'b', to: 'c' },
    { id: 'ca', from: 'c', to: 'a' },
    { id: 'ba', from: 'b', to: 'a' },
  ];

  it('lists every loop, marks its links and clears once fixed', async () => {
    const seen: WarGanttValidation[] = [];
    const element = await createChart({
      dependencies: LOOPS,
      cycleLinkClass: 'broken',
      onDependencyIssues: (result) => seen.push(result),
    });
    const result = element.validateDependencies();
    expect(result.isTruncated).toBe(false);
    expect(result.cycles.map((cycle) => cycle.linkIds.join()).sort()).toEqual([
      'ab,ba',
      'ab,bc,ca',
    ]);
    expect(result.cycles[0]!.taskIds).toContain('a');
    expect(seen).toHaveLength(1);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelectorAll('path.broken')).toHaveLength(4);
    element.dependencies = [LOOPS[0]!, LOOPS[1]!];
    await element.updateComplete;
    expect(seen.at(-1)!.cycles).toEqual([]);
    expect(find(element, 'path.broken')).toBeNull();
  });
});

describe('war-gantt-chart links out of the rows on screen', () => {
  it('scrolls to and focuses either end of a link', async () => {
    const element = await createChart({ dependencies: [link()] });
    const scroll = vi.spyOn(element, 'scrollToTask');
    expect(element.scrollToLinkEndpoint('ab', 'source')).toBe(true);
    expect(scroll).toHaveBeenLastCalledWith('a');
    expect(element.scrollToLinkEndpoint('ab')).toBe(true);
    expect(scroll).toHaveBeenLastCalledWith('b');
    expect(element.scrollToLinkEndpoint('nope')).toBe(false);
  });
});

describe('war-gantt-chart predecessors typed as text', () => {
  const LINKS = [
    { id: '1', from: 'a', to: 'c', lag: 2 },
    { id: '2', from: 'b', to: 'c', type: 'SS' as const },
  ];

  it('writes and reads the same links, by row or by id', async () => {
    const element = await createChart({ dependencies: LINKS });
    expect(element.formatPredecessors('c')).toBe('1FS+2d, 2SS');
    const read = element.parsePredecessors(' 1fs +2d ; 2ss', 'c');
    expect(read.errors).toEqual([]);
    expect(read.links).toEqual([
      { source: 'a', target: 'c', type: 'FS', lag: 2, lagUnit: 'day' },
      { source: 'b', target: 'c', type: 'SS' },
    ]);
    element.predecessorIdMode = 'id';
    expect(element.formatPredecessors('c')).toBe('aFS+2d, bSS');
    expect(element.parsePredecessors('aFF-1ew', 'c').links[0]).toMatchObject({
      type: 'FF',
      lag: -1,
      lagUnit: 'week',
      lagMode: 'elapsed',
    });
    expect(element.parsePredecessors('a, zz9', 'c').errors).toMatchObject([
      { token: 'zz9' },
    ]);
  });

  it('applies typed text as one step, and nothing when a token is wrong', async () => {
    const element = await createChart({
      dependencies: LINKS,
      predecessorsColumn: true,
    });
    const cell = () =>
      [
        ...element.shadowRoot!.querySelectorAll<HTMLElement>(
          '.row[data-id="c"] [role="gridcell"]',
        ),
      ].find((item) => item.textContent.includes('2SS'))!;
    await vi.waitFor(() => expect(cell()).toBeTruthy());
    const target = cell();
    const type = (value: string) => {
      target.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true, composed: true }),
      );
      const input = target.querySelector('input')!;
      input.value = value;
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      return input;
    };
    const wrong = type('1, 9SS');
    expect(wrong.getAttribute('aria-invalid')).not.toBeNull();
    expect(target.querySelector(`#link-error`)!.textContent).toContain('9SS');
    expect(element.dependencies).toEqual(LINKS);
    wrong.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    // A loop is refused as when it is drawn: `c` cannot wait for itself.
    type('3');
    expect(element.dependencies).toEqual(LINKS);
    target.querySelector('input')!.remove();
    type('2FF');
    expect(element.dependencies.map((item) => [item.from, item.type])).toEqual([
      ['b', 'FF'],
    ]);
    element.undo();
    expect(element.dependencies).toEqual(LINKS);
  });
});
