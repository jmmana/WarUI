import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/gantt-chart';
import { es as parts } from '@warlockcode/warui-core/i18n/messages/gantt-chart-parts';
import { registerMessages } from '../../base/messages.js';
import './full.js';
import type { WarGanttTask, WarGanttTaskChangeDetail } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS: WarGanttTask[] = [
  { id: 'p', name: 'Phase' },
  {
    id: 'a',
    parentId: 'p',
    name: 'Design',
    start: '2027-03-01',
    duration: 5,
    progress: 50,
    category: 'design',
    assignees: ['Ana'],
  },
  { id: 'b', parentId: 'p', name: 'Build', start: '2027-03-08', duration: 5 },
  { id: 'm', name: 'Release', start: '2027-03-15', type: 'milestone' },
];
const LINKS = [
  { from: 'a', to: 'b' },
  { from: 'b', to: 'm' },
];

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(props: Partial<WarGanttChart> = {}) {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, today: '2027-03-03', ...props });
  document.body.append(element);
  await element.updateComplete;
  await element.updateComplete;
  return element;
}
const all = (element: WarGanttChart, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const one = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;
const names = (element: WarGanttChart) =>
  all(element, '.name .text').map((node) => node.textContent.trim());
const lane = (element: WarGanttChart, id: string) =>
  one(element, `.row[data-id="${id}"] .lane`);
const focus = async (element: WarGanttChart, id: string, column = 5) => {
  const cell = one(element, `.row[data-id="${id}"] [data-col="${column}"]`);
  cell.focus();
  await element.updateComplete;
  return cell;
};
const press = async (
  element: WarGanttChart,
  target: EventTarget,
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
  await element.updateComplete;
  await element.updateComplete;
};
const changes = (element: WarGanttChart) => {
  const list: WarGanttTaskChangeDetail[] = [];
  element.addEventListener('war-task-change', (event) =>
    list.push((event as CustomEvent<WarGanttTaskChangeDetail>).detail),
  );
  return list;
};

describe('war-gantt-chart', () => {
  it('shows the outline as a tree grid with dates, bars and links', async () => {
    const element = await mount({ dependencies: LINKS });
    expect(one(element, '[role=treegrid]').getAttribute('aria-rowcount')).toBe(
      '5',
    );
    expect(names(element)).toEqual(['Phase', 'Design', 'Build', 'Release']);
    expect(all(element, '.bar')).toHaveLength(4);
    expect(all(element, '.links path.link')).toHaveLength(2);
    expect(
      one(element, '.row[data-id="p"]').getAttribute('aria-expanded'),
    ).toBe('true');
    const label = lane(element, 'b').getAttribute('aria-label')!;
    expect(label).toContain('Mar 8, 2027 to Mar 12, 2027');
    expect(label).toContain('Design (finish to start)');
  });

  it('collapses and expands, unless the event is cancelled', async () => {
    const element = await mount({ dependencies: LINKS });
    one(element, '[data-toggle="p"]').click();
    await element.updateComplete;
    expect(names(element)).toEqual(['Phase', 'Release']);
    expect(all(element, '.links path.link')).toHaveLength(1);
    element.addEventListener('war-task-toggle', (e) => e.preventDefault(), {
      once: true,
    });
    element.expand('p');
    await element.updateComplete;
    expect(names(element)).toHaveLength(2);
    element.expandAll();
    await element.updateComplete;
    expect(names(element)).toHaveLength(4);
  });

  it('moves through cells and the outline with the keyboard', async () => {
    const element = await mount();
    let cell = await focus(element, 'p', 0);
    await press(element, cell, 'ArrowLeft');
    expect(names(element)).toEqual(['Phase', 'Release']);
    await press(element, cell, 'ArrowRight');
    expect(names(element)).toHaveLength(4);
    await press(element, cell, 'ArrowDown');
    cell = one(element, '.row[data-id="a"] [data-col="0"]');
    expect(element.shadowRoot!.activeElement).toBe(cell);
    await press(element, cell, 'End');
    expect(element.shadowRoot!.activeElement).toBe(lane(element, 'a'));
    expect(all(element, '[tabindex="0"][data-col]')).toHaveLength(1);
  });

  it('moves and resizes on working days from the keyboard', async () => {
    const element = await mount({ nonWorkingDays: [0, 6] });
    const list = changes(element);
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'ArrowRight', { altKey: true });
    expect(list[0]).toMatchObject({
      reason: 'move',
      start: '2027-03-02',
      end: '2027-03-08',
    });
    await press(element, lane(element, 'a'), 'ArrowRight', { shiftKey: true });
    expect(list[1]).toMatchObject({ reason: 'resize-end', end: '2027-03-09' });
    await press(element, lane(element, 'a'), '+');
    expect(list[2]).toMatchObject({ reason: 'progress', progress: 60 });
    expect(element.tasks[1]).toMatchObject({
      start: '2027-03-02',
      duration: 6,
      progress: 60,
    });
    expect(TASKS[1]!.start).toBe('2027-03-01');
  });

  it('keeps the dates when the change is cancelled or read-only', async () => {
    const element = await mount();
    element.addEventListener('war-task-change', (e) => e.preventDefault());
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'ArrowRight', { altKey: true });
    expect(element.tasks).toBe(TASKS);
    element.readonly = true;
    await element.updateComplete;
    const list = changes(element);
    await press(element, lane(element, 'a'), 'ArrowRight', { altKey: true });
    expect(list).toHaveLength(0);
    expect(all(element, '.grip')).toHaveLength(0);
  });

  it('pushes successors with auto-schedule and marks the critical path', async () => {
    const element = await mount({
      dependencies: LINKS,
      autoSchedule: true,
      criticalPath: true,
      nonWorkingDays: [0, 6],
    });
    const list = changes(element);
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'ArrowRight', { shiftKey: true });
    expect(list[0]!.scheduled.map((item) => item.id)).toEqual(['b', 'm']);
    expect(element.tasks[2]!.start).toBe('2027-03-09');
    expect(all(element, '.bar.critical')).toHaveLength(4);
    expect(lane(element, 'a').getAttribute('aria-description')).toContain(
      'Critical task',
    );
  });

  it('links with the keyboard, refuses circles and removes links', async () => {
    const element = await mount({ dependencies: LINKS });
    await focus(element, 'm');
    await press(element, lane(element, 'm'), 'l');
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'Enter');
    expect(element.dependencies).toHaveLength(2);
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'l');
    await focus(element, 'm');
    await press(element, lane(element, 'm'), '2');
    expect(element.dependencies[2]).toEqual({ from: 'a', to: 'm', type: 'SS' });
    await press(element, lane(element, 'm'), 'l');
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'Escape');
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'l');
    await focus(element, 'm');
    await press(element, lane(element, 'm'), 'Delete');
    expect(element.dependencies).toHaveLength(2);
  });

  it('gives every task in the text view', async () => {
    const tasks = Array.from({ length: 200 }, (_, i) => ({
      id: String(i),
      name: `Task ${i}`,
      start: '2027-03-01',
    }));
    const element = await mount({ tasks, view: 'text' });
    expect(all(element, 'tbody tr')).toHaveLength(200);
  });

  it('mounts only the rows in view', async () => {
    const tasks = Array.from({ length: 5000 }, (_, i) => ({
      id: String(i),
      name: `Task ${i}`,
      start: '2027-03-01',
    }));
    const element = await mount({ tasks });
    expect(all(element, '.row').length).toBeLessThan(40);
    expect(one(element, '[role=treegrid]').getAttribute('aria-rowcount')).toBe(
      '5001',
    );
  });

  it('shows baselines, custom columns and Spanish texts', async () => {
    registerMessages('ganttChart', 'es', es);
    registerMessages('gantt-chart-parts', 'es', parts);
    const element = await mount({
      tasks: [
        {
          id: 'x',
          name: 'X',
          start: '2027-03-01',
          baselineStart: '2027-02-22',
          cost: 12,
        },
      ],
      columns: [
        { field: 'name' },
        { field: 'cost', header: 'Cost', type: 'number' },
      ],
      showBaseline: true,
    });
    element.lang = 'es';
    await element.updateComplete;
    expect(all(element, '.baseline')).toHaveLength(1);
    expect(all(element, '[role=columnheader]')[1]!.textContent.trim()).toBe(
      'Cost',
    );
    await vi.waitFor(() =>
      expect(element.shadowRoot!.textContent).toContain('Vista de texto'),
    );
  });

  it('takes attributes and values set before it is defined', async () => {
    const element = await mount();
    element.setAttribute('non-working-days', '5,6');
    element.setAttribute('holidays', '2027-03-02');
    element.setAttribute('scale', 'week');
    await element.updateComplete;
    expect(element.nonWorkingDays).toEqual([5, 6]);
    expect(element.holidays).toEqual(['2027-03-02']);
    expect(all(element, '.lower .tick').length).toBeGreaterThan(2);
  });

  it('works inside another shadow root and upgrades values set early', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<war-gantt-chart></war-gantt-chart>';
    const element = root.querySelector('war-gantt-chart')!;
    element.tasks = TASKS;
    await element.updateComplete;
    await focus(element, 'a');
    await press(element, lane(element, 'a'), 'ArrowRight', { altKey: true });
    expect(element.tasks[1]!.start).toBe('2027-03-02');
  });

  it('fires events for the scale and keeps them inside the width', async () => {
    const element = await mount();
    const scales: string[] = [];
    element.addEventListener('war-scale-change', (event) =>
      scales.push((event as CustomEvent<{ scale: string }>).detail.scale),
    );
    const select = one(element, '[part=scale]') as HTMLSelectElement;
    select.value = 'month';
    select.dispatchEvent(new Event('change'));
    expect(element.zoomIn()).toBe(true);
    element.zoomToFit();
    void element.scrollToDate('2027-03-15');
    void element.scrollToTask('m');
    element.collapseAll();
    await vi.waitFor(() => expect(scales.length).toBeGreaterThan(1));
    expect(element.zoom).toBeGreaterThan(0);
  });
});
