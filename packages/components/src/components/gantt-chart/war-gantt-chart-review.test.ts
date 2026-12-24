import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChart,
  getBar,
  getOne,
  syncChart,
  TASKS,
} from './war-gantt-chart-accept-helpers.js';
import type { WarGanttDependency, WarGanttTask } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => (document.body.innerHTML = ''));

const wait = async (element: WarGanttChart) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve));
    await syncChart(element);
  }
};
const press = async (
  element: WarGanttChart,
  target: Element,
  key: string,
  init: KeyboardEventInit = {},
) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  await wait(element);
  return event;
};
const focusLane = async (element: WarGanttChart, id: string) => {
  const lane = getOne(element, `.row[data-id="${id}"] .lane`);
  lane.focus();
  await wait(element);
  return lane;
};
const progressOf = (element: WarGanttChart, id: string) =>
  element.tasks.find((task) => task.id === id)!.progress ?? 0;
const pointer = (target: EventTarget, type: string, x = 0, y = 0) =>
  target.dispatchEvent(
    new MouseEvent(type, {
      clientX: x,
      clientY: y,
      button: 0,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

describe('history with a controlled application', () => {
  it('keeps every step when a listener assigns the new tasks', async () => {
    const element = await createChart();
    element.addEventListener('war-task-change', (event) => {
      element.tasks = (
        event as CustomEvent<{ tasks: WarGanttTask[] }>
      ).detail.tasks;
    });
    const lane = await focusLane(element, 'a');
    await press(element, lane, '+');
    await press(element, lane, '+');
    expect(progressOf(element, 'a')).toBe(20);
    await press(element, lane, 'z', { ctrlKey: true });
    expect(progressOf(element, 'a')).toBe(10);
    await press(element, lane, 'z', { ctrlKey: true });
    expect(progressOf(element, 'a')).toBe(0);
  });

  it('undoes a link the listener already stored', async () => {
    const element = await createChart();
    element.addEventListener('war-dependency-add', (event) => {
      element.dependencies = (
        event as CustomEvent<{ dependencies: WarGanttDependency[] }>
      ).detail.dependencies;
    });
    const lane = await focusLane(element, 'a');
    await press(element, lane, 'l');
    await press(element, await focusLane(element, 'b'), 'Enter');
    expect(element.dependencies).toHaveLength(1);
    await press(element, lane, 'z', { ctrlKey: true });
    expect(element.dependencies).toHaveLength(0);
  });
});

describe('browser shortcuts', () => {
  it('leaves Ctrl and Cmd with -, +, = and L to the browser', async () => {
    const element = await createChart();
    const lane = await focusLane(element, 'a');
    for (const key of ['+', '-', '=', 'l'])
      for (const init of [{ ctrlKey: true }, { metaKey: true }]) {
        const event = await press(element, lane, key, init);
        expect(event.defaultPrevented, key).toBe(false);
      }
    expect(progressOf(element, 'a')).toBe(0);
    expect(element.shadowRoot!.textContent).not.toContain('Linking');
  });
});

describe('task colour', () => {
  it('writes one value only', async () => {
    const mixed = 'oklch(from var(--war-color-primary) l c h / 50%)';
    const tasks = [
      { ...TASKS[0]!, color: 'var(--war-color-danger);position:fixed;inset:0' },
      { ...TASKS[1]!, color: mixed },
    ];
    const element = await createChart({ tasks });
    expect(getBar(element, 'a').getAttribute('style')).not.toContain('fixed');
    expect(getBar(element, 'b').getAttribute('style')).toContain(
      `--own:${mixed}`,
    );
  });
});

describe('recalculate with an engine', () => {
  it('patches the duration of a task the engine lengthens', async () => {
    const element = await createChart({
      scheduling: {
        engine: () => [{ id: 'a', start: '2027-03-01', end: '2027-03-09' }],
      },
    });
    await element.recalculate();
    expect(element.tasks[0]).toMatchObject({ end: '2027-03-09', duration: 9 });
  });
});

describe('pointer', () => {
  it('scrolls while a link is dragged straight down', async () => {
    const element = await createChart();
    await focusLane(element, 'a');
    const spy = vi.spyOn(window, 'requestAnimationFrame');
    const dot = getBar(element, 'a').querySelector('.dot.end')!;
    pointer(dot, 'pointerdown', 100, 10);
    await wait(element);
    spy.mockClear();
    pointer(window, 'pointermove', 100, 90);
    expect(spy).toHaveBeenCalled();
    pointer(window, 'pointercancel');
    spy.mockRestore();
  });

  it('focuses the bar that is pressed', async () => {
    const element = await createChart();
    await focusLane(element, 'b');
    const bar = getBar(element, 'a');
    expect(bar.getAttribute('tabindex')).toBe('-1');
    pointer(bar, 'pointerdown', 100, 10);
    await wait(element);
    expect(element.shadowRoot!.activeElement).toBe(bar);
    pointer(window, 'pointercancel');
  });

  it('never focuses inside the hidden drawing when a link is chosen', async () => {
    const element = await createChart({
      dependencies: [{ from: 'a', to: 'b' }],
    });
    await focusLane(element, 'a');
    pointer(getOne(element, '.hit'), 'pointerdown');
    await wait(element);
    const active = element.shadowRoot!.activeElement!;
    expect(active).not.toBeNull();
    expect(active.closest('[aria-hidden="true"]')).toBeNull();
    await press(element, active, 'Delete');
    expect(element.dependencies).toHaveLength(0);
    expect(element.tasks).toHaveLength(3);
  });
});
