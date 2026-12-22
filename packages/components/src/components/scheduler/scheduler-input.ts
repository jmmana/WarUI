import type * as Drag from './features/drag.js';
import type * as Month from './features/month.js';
import { openEvent, setSelectedSpan } from './scheduler-actions.js';
import { getCellSpan, handleGridKey } from './scheduler-grid-keyboard.js';
import { loadSchedulerFeature } from './scheduler-load.js';
import { getState } from './scheduler-state.js';
import { getColumns, type SchedulerFeatureLookup } from './scheduler-view.js';
import type { WarScheduler } from './war-scheduler.js';

/** The nearest element of the event's path with a data attribute. */
export function getPathTarget(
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
  const key = getPathTarget(event, '[data-key]')?.dataset['key'];
  if (key !== undefined) return openEvent(host, key);
  if (getPathTarget(event, '[data-more], [data-day]')) {
    lookup<typeof Month>('month')?.handleMonthClick(host, event);
    return;
  }
  const cell = getPathTarget(event, '[data-col][data-row]');
  if (!cell) return;
  const state = getState(host);
  const cursor = {
    col: Number(cell.dataset['col']),
    row: Number(cell.dataset['row']),
  };
  state.cursor = cursor;
  const column = getColumns(host, state.context!, lookup)[cursor.col]!;
  setSelectedSpan(host, getCellSpan(host, column, cursor.row));
}

/** Keys on an event or on a cell. */
export function handleKeydown(
  host: WarScheduler,
  event: KeyboardEvent,
  lookup: SchedulerFeatureLookup,
): void {
  const key = getPathTarget(event, '[data-key]')?.dataset['key'];
  if (key !== undefined) {
    const arrow = event.key.startsWith('Arrow');
    if (!arrow || !(event.altKey || event.shiftKey)) return;
    event.preventDefault();
    if (host.readonly) return;
    // Waiting for the chunk queues the key.
    const { key: pressed, altKey } = event;
    void loadSchedulerFeature<typeof Drag>(host, 'drag').then((drag) =>
      drag?.applyNudge(host, key, pressed, altKey, lookup),
    );
    return;
  }
  if (getPathTarget(event, '[data-day]')) {
    lookup<typeof Month>('month')?.handleMonthKey(host, event);
    return;
  }
  if (!getPathTarget(event, '[data-col][data-row]')) return;
  const columns = getColumns(host, getState(host).context!, lookup);
  handleGridKey(host, event, columns);
}
