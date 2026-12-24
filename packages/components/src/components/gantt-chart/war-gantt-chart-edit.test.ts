import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import type { WarGanttTask } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS: WarGanttTask[] = [
  { id: 'a', name: 'Design', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Build', start: '2027-03-08', duration: 5 },
  { id: 'c', name: 'Test', start: '2027-03-15', duration: 2 },
];

afterEach(() => (document.body.innerHTML = ''));

async function settle(element: WarGanttChart) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
  }
}
async function mount(props: Partial<WarGanttChart> = {}) {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, today: '2027-03-03', ...props });
  document.body.append(element);
  await settle(element);
  return element;
}
const one = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;
const cell = (element: WarGanttChart, id: string, column = 0) =>
  one(element, `.row[data-id="${id}"] [data-col="${column}"]`);
const press = async (
  element: WarGanttChart,
  target: HTMLElement,
  key: string,
  init: KeyboardEventInit = {},
) => {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await settle(element);
};
const focus = async (element: WarGanttChart, id: string, column = 0) => {
  cell(element, id, column).focus();
  await settle(element);
  return cell(element, id, column);
};
const names = (element: WarGanttChart) =>
  element.tasks.map((task) => task.name);
const button = async (element: WarGanttChart, label: string) => {
  const found = [...element.shadowRoot!.querySelectorAll('button')].find(
    (item) =>
      (item.getAttribute('aria-label') ?? item.textContent.trim()) === label,
  )!;
  found.click();
  await settle(element);
};
const type = async (element: WarGanttChart, value: string, key = 'Enter') => {
  const input = one(element, '.rename') as HTMLInputElement;
  input.value = value;
  await press(element, input, key);
};

describe('war-gantt-chart editing', () => {
  it('adds a task, names it in place and undoes both steps', async () => {
    const element = await mount();
    await focus(element, 'a');
    await press(element, cell(element, 'a'), 'Insert');
    expect(names(element)).toEqual(['Design', 'New task', 'Build', 'Test']);
    await type(element, 'Review');
    expect(names(element)[1]).toBe('Review');
    await press(element, cell(element, 'task-4'), 'z', { ctrlKey: true });
    expect(names(element)[1]).toBe('New task');
    await button(element, 'Undo');
    expect(element.tasks).toBe(TASKS);
    await button(element, 'Redo');
    expect(element.tasks).toHaveLength(4);
  });

  it('renames with F2 and keeps the name on Escape', async () => {
    const element = await mount();
    await focus(element, 'b');
    await press(element, cell(element, 'b'), 'F2');
    await type(element, 'Nothing', 'Escape');
    expect(names(element)[1]).toBe('Build');
    expect(one(element, '.rename')).toBeNull();
  });

  it('indents, outdents and deletes with links', async () => {
    const element = await mount({ dependencies: [{ from: 'a', to: 'b' }] });
    await focus(element, 'b');
    await press(element, cell(element, 'b'), 'ArrowRight', {
      altKey: true,
      shiftKey: true,
    });
    expect(element.tasks[0]!.children?.[0]?.id).toBe('b');
    await press(element, cell(element, 'b'), 'ArrowLeft', {
      altKey: true,
      shiftKey: true,
    });
    expect(element.tasks.map((task) => task.id)).toEqual(['a', 'b', 'c']);
    await press(element, cell(element, 'b'), 'Delete');
    expect(names(element)).toEqual(['Design', 'Test']);
    expect(element.dependencies).toEqual([]);
    await button(element, 'Undo');
    expect(element.dependencies).toHaveLength(1);
  });

  it('keeps everything when the events are cancelled', async () => {
    const element = await mount();
    for (const name of ['war-task-add', 'war-task-delete', 'war-task-move'])
      element.addEventListener(name, (event) => event.preventDefault());
    await focus(element, 'b');
    await press(element, cell(element, 'b'), 'Insert');
    await press(element, cell(element, 'b'), 'Delete');
    await press(element, cell(element, 'b'), 'ArrowRight', {
      altKey: true,
      shiftKey: true,
    });
    expect(element.tasks).toBe(TASKS);
    element.addEventListener('war-history', (e) => e.preventDefault());
    await press(element, cell(element, 'b', 5), '+');
    const changed = element.tasks;
    await button(element, 'Undo');
    expect(element.tasks).toBe(changed);
  });

  it('forgets the history when the application replaces the tasks', async () => {
    const element = await mount();
    await focus(element, 'a');
    await press(element, cell(element, 'a'), 'Delete');
    element.tasks = [...TASKS];
    await settle(element);
    await press(element, cell(element, 'a'), 'z', { ctrlKey: true });
    expect(element.tasks).toHaveLength(3);
  });

  it('offers no editing when read-only', async () => {
    const element = await mount({ readonly: true });
    await focus(element, 'a');
    await press(element, cell(element, 'a'), 'Insert');
    await press(element, cell(element, 'a'), 'Delete');
    expect(element.tasks).toBe(TASKS);
    expect(one(element, '[part=toolbar]').textContent).not.toContain('Add');
  });

  it('resizes columns from the keyboard and reports the width', async () => {
    const element = await mount();
    const sizes: unknown[] = [];
    element.addEventListener('war-column-resize', (event) =>
      sizes.push((event as CustomEvent).detail),
    );
    await focus(element, 'a');
    await press(element, cell(element, 'a'), 'ArrowRight', {
      ctrlKey: true,
      shiftKey: true,
    });
    expect(sizes).toHaveLength(1);
    const handle = one(element, '[part=column-grip]');
    handle.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 0, bubbles: true }),
    );
    handle.dispatchEvent(new MouseEvent('pointermove', { clientX: 50 }));
    handle.dispatchEvent(new MouseEvent('pointerup'));
    expect(sizes).toHaveLength(2);
  });

  it('reports dependencies it cannot draw', async () => {
    const links = [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'a' },
    ];
    const element = await mount({ dependencies: links });
    expect(element.rejectedDependencies).toEqual([links[1]]);
  });
});
