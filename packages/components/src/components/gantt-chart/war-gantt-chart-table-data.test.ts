import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChart,
  getAll,
  getEvents,
  getOne,
  syncChart,
  TASKS,
} from './war-gantt-chart-accept-helpers.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import type { WarGanttTaskChangeDetail } from './gantt-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const settle = async (element: WarGanttChart) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  await syncChart(element);
};

const TABLE = { mode: 'table', allowTableMode: true } as const;
const LINKS = [{ from: 'a', to: 'b', lag: 2 }];

const createTable = async (props: Partial<WarGanttChart> = {}) => {
  const element = await createChart({
    view: TABLE,
    dependencies: LINKS,
    ...props,
  });
  await settle(element);
  return element;
};

const getCell = (element: WarGanttChart, id: string, header: string) => {
  const at = getAll(element, '[role="columnheader"]')
    .map((head) => head.textContent.trim())
    .indexOf(header);
  return getOne(element, `.row[data-id="${id}"] [data-col="${at}"]`);
};

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

const open = (element: WarGanttChart, id: string, header: string) => {
  const cell = getCell(element, id, header);
  cell.focus();
  press(cell, 'Enter');
  return cell.querySelector('input');
};

async function edit(
  element: WarGanttChart,
  id: string,
  header: string,
  value: string,
) {
  const input = open(element, id, header)!;
  input.value = value;
  press(input, 'Enter');
  await settle(element);
}

const find = (element: WarGanttChart, id: string) =>
  element.tasks.find((task) => task.id === id) as unknown as Record<
    string,
    unknown
  >;

describe('table view writes what it shows (A22-F26)', () => {
  it('gives an undated task a duration and no dates', async () => {
    const tasks = [...TASKS, { id: 'u', name: 'Later' }];
    const element = await createTable({ tasks });
    const changes = getEvents<WarGanttTaskChangeDetail>(
      element,
      'war-task-change',
    );
    await edit(element, 'u', 'Duration', '4');
    expect(find(element, 'u')).toEqual({ id: 'u', name: 'Later', duration: 4 });
    expect(changes[0]).toMatchObject({ start: '', end: '' });
    await edit(element, 'u', 'Start', '2027-03-01');
    expect(find(element, 'u')).toMatchObject({
      start: '2027-03-01',
      end: '2027-03-04',
      duration: 4,
    });
  });

  it('keeps the type of an own field, and leaves objects alone', async () => {
    const own = {
      tags: ['x'],
      points: [1, 2],
      done: false,
      meta: { a: 1 },
      due: new Date(2027, 2, 9),
    };
    const tasks = [{ ...TASKS[0]!, ...own }, ...TASKS.slice(1)];
    const element = await createTable({
      tasks: tasks,
      tableView: {
        columns: [
          { field: 'name' },
          { field: 'tags' },
          { field: 'points' },
          { field: 'done' },
          { field: 'meta' },
          { field: 'due', type: 'date' },
        ],
      },
    });
    await edit(element, 'a', 'tags', 'x, y');
    await edit(element, 'a', 'points', '3, 5');
    await edit(element, 'a', 'due', '2027-03-12');
    const box = open(element, 'a', 'done')!;
    expect(box.type).toBe('checkbox');
    box.checked = true;
    press(box, 'Enter');
    await settle(element);
    expect(open(element, 'a', 'meta')).toBeNull();
    // A task without the field follows the type the others give it.
    await edit(element, 'b', 'tags', 'z');
    expect(find(element, 'a')).toMatchObject({
      tags: ['x', 'y'],
      points: [3, 5],
      done: true,
      meta: { a: 1 },
      due: new Date(2027, 2, 12),
    });
    expect(find(element, 'b')['tags']).toEqual(['z']);
  });

  it('sends the previous values with every change', async () => {
    const element = await createTable();
    const changes = getEvents<WarGanttTaskChangeDetail>(
      element,
      'war-task-change',
    );
    await edit(element, 'a', 'Status', 'late');
    await edit(element, 'a', 'Task', 'Draw');
    const previous = { start: '2027-03-01', end: '2027-03-05', progress: 0 };
    expect(changes.map((change) => change.previous)).toEqual([
      previous,
      previous,
    ]);
  });
});

/** Opens the picker of a task, sets one link and saves. */
async function pick(element: WarGanttChart, name: string, type: string) {
  const dialog = getOne(element, '[role="dialog"]');
  const row = [...dialog.querySelectorAll('div')].find((item) =>
    item.textContent.includes(name),
  )!;
  row.querySelector('select')!.value = type;
  dialog.querySelector('button')!.click();
  await settle(element);
}

describe('dependency picker (A22-F26)', () => {
  it('keeps the old link when the new one is cancelled', async () => {
    const element = await createTable();
    const removed = getEvents(element, 'war-dependency-remove');
    element.addEventListener('war-dependency-add', (event) =>
      event.preventDefault(),
    );
    open(element, 'b', 'Depends on');
    await pick(element, 'Design', 'SS');
    expect(element.dependencies).toEqual(LINKS);
    expect(removed).toEqual([]);
  });

  it('changes a type as one undo step', async () => {
    const element = await createTable();
    const removed = getEvents(element, 'war-dependency-remove');
    const added = getEvents(element, 'war-dependency-add');
    open(element, 'b', 'Depends on');
    await pick(element, 'Design', 'SS');
    expect(element.dependencies).toEqual([
      { from: 'a', to: 'b', lag: 2, type: 'SS' },
    ]);
    expect([added.length, removed.length]).toEqual([1, 1]);
    getCell(element, 'b', 'Task').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'z',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );
    await settle(element);
    expect(element.dependencies).toEqual(LINKS);
  });

  it('has one picker, gone with the table', async () => {
    const element = await createTable();
    open(element, 'b', 'Depends on');
    open(element, 'm', 'Depends on');
    expect(getAll(element, '[role="dialog"]')).toHaveLength(1);
    element.setViewMode('gantt');
    await settle(element);
    expect(getAll(element, '[role="dialog"]')).toHaveLength(0);
    element.setViewMode('table');
    await settle(element);
    open(element, 'b', 'Depends on');
    element.remove();
    expect(getAll(element, '[role="dialog"]')).toHaveLength(0);
  });
});

describe('without `layout` (A22-F25)', () => {
  const looksReflowed = (element: WarGanttChart) =>
    element.hasAttribute('data-layout') ||
    getOne(element, '.root').classList.contains('reflow');

  it('is unchanged by a callback alone', async () => {
    const element = await createChart({ onLayoutModeChange: () => {} });
    await settle(element);
    expect(looksReflowed(element)).toBe(false);
  });

  it('is as before once `layout` is taken back', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(39);
    const element = await createChart({
      layout: { responsiveBreakpoint: 2000 },
    });
    await settle(element);
    expect(looksReflowed(element)).toBe(true);
    element.layout = undefined;
    await settle(element);
    expect(looksReflowed(element)).toBe(false);
    expect(element.rowHeight).toBe(36);
  });
});
