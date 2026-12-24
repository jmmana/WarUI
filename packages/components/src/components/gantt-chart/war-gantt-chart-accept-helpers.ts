import './full.js';
import type { WarGanttTask } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export const TASKS: WarGanttTask[] = [
  { id: 'a', name: 'Design', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Build', start: '2027-03-03', duration: 5 },
  { id: 'm', name: 'Release', start: '2027-03-20', type: 'milestone' },
];

/** Waits for the updates a change sets off. */
export async function syncChart(element: WarGanttChart) {
  for (let i = 0; i < 3; i++) await element.updateComplete;
}

/** A chart with the sample tasks, already drawn. */
export async function createChart(
  props: Partial<WarGanttChart> = {},
  prepare?: (element: WarGanttChart) => void,
) {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, today: '2027-03-03', ...props });
  prepare?.(element);
  document.body.append(element);
  await syncChart(element);
  return element;
}

/** Every match inside the chart. */
export const getAll = (element: WarGanttChart, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
/** The first match inside the chart. */
export const getOne = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;
/** The bar of a task, not the one left behind by a drag. */
export const getBar = (element: WarGanttChart, id: string) =>
  getOne(element, `.bar[data-id="${id}"]:not(.origin)`);

/** The details of the events of one name, as they arrive. */
export function getEvents<T>(element: WarGanttChart, name: string): T[] {
  const list: T[] = [];
  element.addEventListener(name, (event) =>
    list.push((event as CustomEvent<T>).detail),
  );
  return list;
}
