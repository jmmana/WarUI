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

const LINKS = [{ from: 'a', to: 'b' }];
const TABLE = { mode: 'table', allowTableMode: true } as const;

const createTable = async (props: Partial<WarGanttChart> = {}) => {
  const element = await createChart({
    view: TABLE,
    dependencies: LINKS,
    ...props,
  });
  await settle(element);
  return element;
};

const getHeaders = (element: WarGanttChart) =>
  getAll(element, '[role="columnheader"]').map((h) => h.textContent.trim());

const getCell = (element: WarGanttChart, id: string, header: string) => {
  const at = getHeaders(element).indexOf(header);
  return getOne(element, `.row[data-id="${id}"] [data-col="${at}"]`);
};

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

/** Types a value in a cell and presses Enter. */
async function edit(
  element: WarGanttChart,
  id: string,
  header: string,
  value: string,
) {
  const cell = getCell(element, id, header);
  cell.focus();
  press(cell, 'Enter');
  const input = cell.querySelector('input')!;
  input.value = value;
  press(input, 'Enter');
  await settle(element);
  return input;
}

describe('table view (A22-F26)', () => {
  it('shows every property as an editable tree grid', async () => {
    const tasks = [{ ...TASKS[0]!, owner: 'Ana' }, ...TASKS.slice(1)];
    const element = await createTable({ tasks });
    expect(getOne(element, '.timeline-pane')).toBeNull();
    expect(getOne(element, '[role="treegrid"]')).toBeTruthy();
    expect(getHeaders(element)).toEqual([
      'Task',
      'Start',
      'End',
      'Duration',
      'Progress',
      'Status',
      'Depends on',
      'Leads to',
      'Assignees',
      'Type',
      'owner',
    ]);
    expect(getCell(element, 'a', 'Leads to').textContent).toContain('Build (');
    expect(getCell(element, 'b', 'Depends on').textContent).toContain(
      'Design (',
    );
  });

  it('switches with two pressed buttons and keeps task and selection', async () => {
    const modes: string[] = [];
    const element = await createChart({
      view: { allowTableMode: true },
      onViewModeChange: ({ mode }) => modes.push(mode),
    });
    await settle(element);
    const events = getEvents(element, 'war-view-mode-change');
    const cell = getOne(element, '.row[data-id="b"] .name');
    cell.click();
    cell.focus();
    const buttons = () => getAll(element, '.view-toggle button');
    expect(getOne(element, '.view-toggle').getAttribute('aria-label')).toBe(
      'View',
    );
    buttons()[1]!.click();
    await settle(element);
    expect(buttons()[1]!.getAttribute('aria-pressed')).toBe('true');
    expect(modes).toEqual(['table']);
    expect(events).toEqual([{ mode: 'table' }]);
    element.setViewMode('gantt');
    await settle(element);
    expect(modes).toEqual(['table', 'gantt']);
    const row = getOne(element, '.row[data-id="b"]');
    expect(row.getAttribute('aria-selected')).toBe('true');
    expect(getOne(element, '.timeline-pane')).toBeTruthy();
  });

  it('puts focus back on the same task after a switch', async () => {
    const element = await createTable();
    getCell(element, 'b', 'End').focus();
    element.setViewMode('gantt');
    await settle(element);
    const focused = element.shadowRoot!.activeElement as HTMLElement;
    expect(focused.closest<HTMLElement>('.row')!.dataset['id']).toBe('b');
  });

  it('saves dates, progress and own fields with the same events', async () => {
    const tasks = [{ ...TASKS[0]!, owner: 'Ana' }, ...TASKS.slice(1)];
    const element = await createTable({ tasks });
    const changes = getEvents<WarGanttTaskChangeDetail>(
      element,
      'war-task-change',
    );
    await edit(element, 'a', 'End', '2027-03-10');
    await edit(element, 'a', 'Progress', '40');
    await edit(element, 'a', 'owner', 'Luis');
    await edit(element, 'a', 'Status', 'late');
    expect(changes.map((change) => change.reason)).toEqual([
      'resize-end',
      'progress',
      'field',
      'field',
    ]);
    expect(element.tasks[0]).toMatchObject({
      progress: 40,
      owner: 'Luis',
      status: 'late',
    });
    expect(getCell(element, 'a', 'owner').textContent).toContain('Luis');
  });

  it('has colour and category columns, and asks for a name', async () => {
    const tasks = [
      { ...TASKS[0]!, category: 'code', color: 'var(--war-color-primary)' },
      ...TASKS.slice(1),
    ];
    const element = await createTable({ tasks, criticalPath: true });
    expect(getHeaders(element)).toEqual(
      expect.arrayContaining(['category', 'color', 'Slack']),
    );
    expect(getCell(element, 'm', 'Type').textContent).toContain('Critical');
    const input = await edit(element, 'a', 'Task', '  ');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('refuses what the Gantt refuses and says why', async () => {
    const element = await createTable();
    const input = await edit(element, 'a', 'End', '2027-02-01');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(element.tasks).toEqual(TASKS);
    press(input, 'Escape');
    expect(getCell(element, 'a', 'End').querySelector('input')).toBeNull();
    element.readonly = true;
    await settle(element);
    press(getCell(element, 'a', 'Task'), 'F2');
    expect(getCell(element, 'a', 'Task').querySelector('input')).toBeNull();
  });

  it('picks dependencies in a dialog and rejects a circle', async () => {
    const element = await createTable();
    const open = (id: string) => {
      const cell = getCell(element, id, 'Depends on');
      cell.focus();
      press(cell, 'Enter');
      return getOne(element, '[role="dialog"]');
    };
    const tick = (dialog: HTMLElement, name: string) => {
      const label = [...dialog.querySelectorAll('label')].find(
        (item) => item.textContent.trim() === name,
      )!;
      label.querySelector('input')!.click();
      dialog.querySelector('button')!.click();
      return settle(element);
    };
    await tick(open('m'), 'Build');
    expect(element.dependencies).toHaveLength(2);
    expect(element.dependencies[1]).toMatchObject({ from: 'b', to: 'm' });
    await tick(open('a'), 'Release');
    expect(element.dependencies).toHaveLength(2);
    await tick(open('b'), 'Design');
    expect(element.dependencies).toHaveLength(1);
  });

  it('shows only the columns asked for and stores nothing', async () => {
    const stored = vi.spyOn(Storage.prototype, 'setItem');
    const element = await createTable({
      tableView: { columns: [{ field: 'name' }, { field: 'end' }] },
    });
    expect(getHeaders(element)).toEqual(['Task', 'End']);
    element.setViewMode('gantt');
    await settle(element);
    expect(stored).not.toHaveBeenCalled();
  });
});
