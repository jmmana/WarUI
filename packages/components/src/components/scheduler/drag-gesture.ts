import { DAY_MS } from '@warlockcode/warui-core/scheduler/civil';
import {
  moveOccurrence,
  resizeOccurrence,
} from '@warlockcode/warui-core/scheduler/edit';
import type { SchedulerOccurrence } from '@warlockcode/warui-core/scheduler/types';
import { shiftBetween, type SchedulerSpot } from './drag-locate.js';
import { commitChange, selectSpan } from './scheduler-actions.js';
import type { SchedulerColumn } from './scheduler-columns.js';
import { cellSpan } from './scheduler-grid-keyboard.js';
import { slotMinutes } from './scheduler-grid.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** A drag under way. */
export interface SchedulerGesture {
  host: WarScheduler;
  columns: readonly SchedulerColumn[];
  from: SchedulerSpot;
  /** Absent when free time is being chosen. */
  item?: SchedulerOccurrence;
  isResize: boolean;
}

/** The row of the time grid at a minute; -1 over the all-day strip. */
function rowAt(gesture: SchedulerGesture, spot: SchedulerSpot): number {
  if (spot.minute === undefined) return -1;
  const ctx = getState(gesture.host).context!;
  const row = Math.floor((spot.minute - ctx.rules.minMinute) / ctx.slot);
  return Math.min(row, slotMinutes(ctx).length - 1);
}

/** Highlights the free time between the start of the drag and `to`. */
function previewSpan(gesture: SchedulerGesture, to: SchedulerSpot): void {
  const { from, columns, host } = gesture;
  const state = getState(host);
  if (from.col === undefined) {
    state.selection = {
      startWall: Math.min(from.day, to.day),
      endWall: Math.max(from.day, to.day) + DAY_MS,
      allDay: true,
    };
    return;
  }
  const start = rowAt(gesture, from);
  const end = start < 0 ? -1 : Math.max(0, rowAt(gesture, to));
  state.selection = cellSpan(host, columns[from.col]!, start, end);
}

/** The dragged event as it would be with the pointer at `to`. */
function previewItem(gesture: SchedulerGesture, to: SchedulerSpot): void {
  const { from, columns, item, host } = gesture;
  const state = getState(host);
  const ctx = state.context!;
  const shift = shiftBetween(from, to, ctx.slot);
  const resourceId =
    !gesture.isResize && to.col !== undefined && columns[to.col]!.holds
      ? columns[to.col]!.resourceId || undefined
      : item!.event.resourceId;
  const next = gesture.isResize
    ? resizeOccurrence(item!, shift, ctx.zone, ctx.slot)
    : moveOccurrence(item!, shift, ctx.zone);
  const event = { ...next.event, resourceId };
  state.draft = { key: item!.key, item: { ...next, event }, resourceId };
}

/** Shows what letting go at `to` would do. */
export function preview(gesture: SchedulerGesture, to: SchedulerSpot): void {
  if (gesture.item) previewItem(gesture, to);
  else previewSpan(gesture, to);
  gesture.host.requestUpdate();
}

/** Ends a drag; `keep` applies it. */
export function finish(gesture: SchedulerGesture, keep: boolean): void {
  const { host, item } = gesture;
  const state = getState(host);
  const { draft, selection } = state;
  state.draft = undefined;
  host.requestUpdate();
  if (!item) {
    state.selection = undefined;
    if (keep && selection) selectSpan(host, selection);
    return;
  }
  if (!keep || !draft) return;
  const kind = gesture.isResize ? 'resize' : 'move';
  commitChange(host, item, draft.item, kind, draft.resourceId);
}
