import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';
import { rangeViolation } from './range-selection.js';
import { getRangeFromWalls } from './range-picking.js';
import { handleSelecting } from './date-time-picker-pick-gestures.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';

/** Executes dragStart for WarDateTimePicker. */
export function handleDragStart(host: DateTimePickerHost, view: ViewName, wall: number, event?: PointerEvent): void {
  clearTimeout(host.holdTimer);
  if (event?.pointerType === 'touch' && host.touchDragDelay) {
    host.holdTimer = setTimeout(
      () => handleBeginDrag(host, view, wall),
      host.touchDragDelay,
    );
    return;
  }
  handleBeginDrag(host, view, wall);
}

/** Executes autoNavigate for WarDateTimePicker. */
export function handleAutoNavigate(host: DateTimePickerHost, direction: 'previous' | 'next', on: boolean): void {
  clearInterval(host.autoTimer);
  host.autoTimer = undefined;
  const delay = host.autoNavigateDelay;
  if (!on || !delay || !handleSelecting(host)) return;
  host.autoTimer = setInterval(() => {
    if (!handleSelecting(host)) return handleAutoNavigate(host, direction, false);
    host.navigate(direction, 'drag');
  }, delay);
}

/** Ends a drag without a range on Escape, or once the pointer is let go anywhere. */
function handleArmCancel(host: DateTimePickerHost): void {
  const page = host.ownerDocument;
  const stop = (): void => {
    host.dragFrom = undefined;
    page.removeEventListener('keydown', onKey, true);
    page.removeEventListener('pointerup', stop);
    page.removeEventListener('pointercancel', stop);
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || host.dragFrom === undefined) return;
    // This Escape is for the drag: the popup stays open.
    event.preventDefault();
    event.stopPropagation();
    stop();
  };
  page.addEventListener('keydown', onKey, true);
  page.addEventListener('pointerup', stop);
  page.addEventListener('pointercancel', stop);
}

/** Executes beginDrag for WarDateTimePicker. */
export function handleBeginDrag(host: DateTimePickerHost, view: ViewName, wall: number): void {
  if (view !== 'day' || getSelectionMode(host) !== 'range') return;
  const r = host.rangeValue;
  if (host.edgeDrag && r?.start && r.end) {
    const day = isoDay(wall);
    const edge =
      day === r.end ? 'end' : day === r.start ? 'start' : undefined;
    if (edge) {
      host.activeEnd = edge;
      host.dragFrom = dayWall(edge === 'end' ? r.start : r.end);
      handleArmCancel(host);
      return;
    }
  }
  if (!host.dragSelect) return;
  host.dragFrom = wall;
  handleArmCancel(host);
}

/** Executes dragEnd for WarDateTimePicker. */
export function handleDragEnd(host: DateTimePickerHost, event: PointerEvent): void {
  clearTimeout(host.holdTimer);
  handleAutoNavigate(host, 'next', false);
  const from = host.dragFrom;
  host.dragFrom = undefined;
  if (from === undefined || host.locked) return;
  // Touch keeps the pointer captured on the first cell, so look under the finger.
  const under =
    (host.renderRoot as ShadowRoot).elementFromPoint?.(
      event.clientX,
      event.clientY,
    ) ?? (event.target as Element);
  const day = under.closest?.('[data-day]')?.getAttribute('data-day');
  const to = day ? dayWall(day) : undefined;
  if (to === undefined || to === from) return;
  const range = getRangeFromWalls(from, to);
  if (!rangeViolation(range, handleRangeRules(host))) host.applyRange(range);
}
