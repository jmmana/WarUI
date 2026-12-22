import type * as Drag from './features/drag.js';
import type * as Month from './features/month.js';
import { openEvent, selectSpan } from './scheduler-actions.js';
import { cellSpan, handleGridKey } from './scheduler-grid-keyboard.js';
import { useFeature } from './scheduler-load.js';
import { getState } from './scheduler-state.js';
import { columnsOf, type SchedulerFeatureLookup } from './scheduler-view.js';
import type { WarScheduler } from './war-scheduler.js';

/** The nearest element of the event's path with a data attribute. */
export function pathTarget(
  event: Event,
  selector: string,
): HTMLElement | undefined {
  return event
    .composedPath()
    .find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.matches(selector),
    );
}

/** A click on an event, a "+N more" button or free time. */
export function handleClick(
  host: WarScheduler,
  event: MouseEvent,
  lookup: SchedulerFeatureLookup,
): void {
  const key = pathTarget(event, '[data-key]')?.dataset['key'];
  if (key !== undefined) return openEvent(host, key);
  if (pathTarget(event, '[data-more], [data-day]')) {
    lookup<typeof Month>('month')?.handleMonthClick(host, event);
    return;
  }
  const cell = pathTarget(event, '[data-col][data-row]');
  if (!cell) return;
  const state = getState(host);
  const cursor = {
    col: Number(cell.dataset['col']),
    row: Number(cell.dataset['row']),
  };
  state.cursor = cursor;
  const column = columnsOf(host, state.context!, lookup)[cursor.col]!;
  selectSpan(host, cellSpan(host, column, cursor.row));
}

/** Keys on an event or on a cell. */
export function handleKeydown(
  host: WarScheduler,
  event: KeyboardEvent,
  lookup: SchedulerFeatureLookup,
): void {
  const key = pathTarget(event, '[data-key]')?.dataset['key'];
  if (key !== undefined) {
    const arrow = event.key.startsWith('Arrow');
    if (!arrow || !(event.altKey || event.shiftKey)) return;
    event.preventDefault();
    if (host.readonly) return;
    // Waiting for the chunk queues the key.
    const { key: pressed, altKey } = event;
    void useFeature<typeof Drag>(host, 'drag').then((drag) =>
      drag?.nudge(host, key, pressed, altKey, lookup),
    );
    return;
  }
  if (pathTarget(event, '[data-day]')) {
    lookup<typeof Month>('month')?.handleMonthKey(host, event);
    return;
  }
  if (!pathTarget(event, '[data-col][data-row]')) return;
  const columns = columnsOf(host, getState(host).context!, lookup);
  handleGridKey(host, event, columns);
}
