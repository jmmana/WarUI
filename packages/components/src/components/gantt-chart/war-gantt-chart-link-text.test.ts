import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttDependency, WarGanttValidation } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Pour', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Frame', start: '2027-03-08', duration: 2 },
  { id: 'c', name: 'Roof', start: '2027-03-18', duration: 2 },
];

afterEach(() => document.body.replaceChildren());

function addChart(properties: Partial<WarGanttChart>): WarGanttChart {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, dependencies: [] }, properties);
  document.body.append(element);
  return element;
}

async function createChart(
  properties: Partial<WarGanttChart>,
): Promise<WarGanttChart> {
  const element = addChart(properties);
  await new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  await element.updateComplete;
  return element;
}

/** The predecessors cell of a task, once it shows its text. */
async function findCell(element: WarGanttChart, text: string) {
  const find = () =>
    [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>(
        '.row[data-id="c"] [role="gridcell"]',
      ),
    ].find((item) => item.textContent.trim() === text);
  await vi.waitFor(() => expect(find()).toBeTruthy());
  return find()!;
}

const open = (cell: HTMLElement) => {
  cell.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, composed: true }),
  );
  return cell.querySelector('input')!;
};

describe('war-gantt-chart predecessors cell left as it was', () => {
  it.each<[string, Partial<WarGanttDependency>, string]>([
    ['an explicit working mode', { lag: 2, lagMode: 'working' }, '1FS+2d'],
    ['a mode without a lag', { lagMode: 'elapsed' }, '1'],
    ['an unknown type', { type: 'XX' as 'FS' }, '1'],
  ])('changes nothing with %s', async (_, extra, text) => {
    const dependencies = [{ id: '1', from: 'a', to: 'c', ...extra }];
    const events: string[] = [];
    const element = await createChart({
      dependencies,
      predecessorsColumn: true,
      onLinkAdd: () => events.push('add'),
    });
    element.addEventListener('war-dependency-add', () => events.push('event'));
    const cell = await findCell(element, text);
    open(cell).dispatchEvent(new FocusEvent('blur'));
    const input = open(cell);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(events).toEqual([]);
    expect(element.dependencies).toBe(dependencies);
    // Typed again in other words, it is still the same link.
    const again = open(cell);
    again.value = ` ${text} `;
    again.dispatchEvent(new FocusEvent('blur'));
    expect(events).toEqual([]);
    expect(element.dependencies).toBe(dependencies);
  });
});

describe('war-gantt-chart task numbers', () => {
  it('names the row in the whole list, also under a closed summary', async () => {
    const tasks = [
      { id: 's', name: 'Phase' },
      { id: 'x', parentId: 's', name: 'X', start: '2027-03-01', duration: 1 },
      { id: 'y', parentId: 's', name: 'Y', start: '2027-03-02', duration: 1 },
      { id: 'z', name: 'Z', start: '2027-03-09', duration: 1 },
    ];
    const element = await createChart({
      tasks,
      dependencies: [{ from: 'x', to: 'z' }],
    });
    expect(element.formatPredecessors('z')).toBe('2');
    element.collapse('s');
    await element.updateComplete;
    expect(element.formatPredecessors('z')).toBe('2');
  });
});

describe('war-gantt-chart loops asked about early', () => {
  it.each([
    [
      'loops',
      [
        ['a', 'b'],
        ['b', 'a'],
      ],
      1,
    ],
    ['no loops', [['a', 'b']], 0],
  ])('tells %s once the code arrives', async (_, pairs, count) => {
    const seen: WarGanttValidation[] = [];
    const dependencies = pairs.map(([from, to]) => ({ from: from!, to: to! }));
    const asked = addChart({
      dependencies,
      onDependencyIssues: (result) => seen.push(result),
    });
    const early = addChart({ dependencies, cycleLinkClass: 'broken' });
    for (const element of [asked, early]) {
      vi.spyOn(element, 'feature').mockReturnValueOnce(undefined);
      expect(element.validateDependencies().cycles).toEqual([]);
    }
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    expect(seen[0]!.cycles).toHaveLength(count);
    await vi.waitFor(() =>
      expect(early.shadowRoot!.querySelectorAll('path.link')).not.toHaveLength(
        0,
      ),
    );
    await early.updateComplete;
    expect(early.shadowRoot!.querySelectorAll('path.broken')).toHaveLength(
      count * 2,
    );
  });

  it('says the list is cut when loops through the outline do not fit', async () => {
    const children = Array.from({ length: 101 }, (_, at) => ({
      id: `k${at}`,
      parentId: 's',
      name: `K${at}`,
      start: '2027-03-01',
      duration: 1,
    }));
    const element = await createChart({
      tasks: [{ id: 's', name: 'Phase' }, ...children],
      dependencies: children.map(({ id }) => ({ from: 's', to: id })),
    });
    const result = element.validateDependencies();
    expect(result.cycles).toHaveLength(100);
    expect(result.isTruncated).toBe(true);
  });
});
