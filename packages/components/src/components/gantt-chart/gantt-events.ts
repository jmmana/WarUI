import type { WarGanttChart } from './war-gantt-chart.js';

/** The element an event started on, inside the shadow root. */
const getOrigin = (event: Event) => event.composedPath()[0] as HTMLElement;

/** A click opens or closes a summary, or chooses a task. */
export function handleGridClick(host: WarGanttChart, event: Event): void {
  const target = getOrigin(event);
  const toggle = target.dataset?.['toggle'];
  if (toggle) return host.toggle(toggle);
  const row = target.closest?.<HTMLElement>('.row');
  if (row) host.selectTask(row.dataset['id']!);
}

/** A press on a bar, one of its handles or a link goes to the editor. */
export function handleGridPress(
  host: WarGanttChart,
  event: PointerEvent,
): void {
  const target = getOrigin(event);
  if (host.readonly || event.button !== 0) return;
  if (!target.closest?.('[data-drag], [data-link]')) return;
  host.runEdit((editor) => editor.handlePointer(event, target));
}

/** Keeps the tab stop where the focus is, and fetches the editor early. */
export function handleGridFocus(host: WarGanttChart, event: Event): void {
  const cell = getOrigin(event).closest?.<HTMLElement>('[data-col]');
  const row = cell?.closest<HTMLElement>('.row');
  if (!row) return;
  host.activeId = row.dataset['id']!;
  host.activeCol = Number(cell!.dataset['col']);
  if (!host.readonly) void host.loadPart('edit');
}
