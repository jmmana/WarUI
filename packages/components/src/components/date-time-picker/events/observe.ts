import { getSource, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';
import { isGestureOn } from './gestures.js';
import type { WarDateTimeReason, WarDateTimeSource } from './types.js';
import { isoDay } from '../day-rules.js';
import { handleFirstMonth } from '../date-time-picker-month-panels.js';

/** Why the view changes. */
function computeViewReason(ctx: PickerEvents): WarDateTimeReason<'viewChange'> {
  if (ctx.apiDepth || !ctx.gesture) return 'api';
  if (isGestureOn(ctx, '[data-cell]')) return 'auto-advance';
  return ctx.gesture.type === 'keydown' ? 'keyboard' : 'header-click';
}

/** `viewChange`, only when the view really differs. */
export function emitView(ctx: PickerEvents, detail: Record<string, unknown>, reason = computeViewReason(ctx), source: WarDateTimeSource = getSource(ctx)): void {
  const view = detail.view as string;
  const previousView = (detail.previousView as string | undefined) ?? ctx.lastView;
  ctx.lastView = view;
  if (view !== previousView) emitEvent(ctx, 'viewChange', { view, previousView, reason }, { source });
}

/** Why the shown month changes. */
function computeMonthReason(ctx: PickerEvents): WarDateTimeReason<'monthNavigate'> {
  const gesture = ctx.apiDepth ? undefined : ctx.gesture;
  if (!gesture) return 'api';
  if (gesture.type === 'keydown' && gesture.key?.startsWith('Page')) return 'page-key';
  if (gesture.type === 'keydown' && gesture.key?.startsWith('Arrow')) return 'focus-crossing';
  if (isGestureOn(ctx, '[data-cell], select, [role=option]')) return 'year-month-selection';
  if (isGestureOn(ctx, 'button')) return 'arrow-button';
  return gesture.source === 'touch' ? 'swipe' : 'arrow-button';
}

/** The first and last day drawn, outside days included. */
export function getVisibleRange(ctx: PickerEvents): { start: string; end: string } {
  const days = [...ctx.host.renderRoot.querySelectorAll('[data-day]')].map((cell) => cell.getAttribute('data-day')!).sort();
  const cursor = isoDay(handleFirstMonth(ctx.host));
  return { start: days[0] ?? cursor, end: days.at(-1) ?? cursor };
}

/** `monthNavigate` after a redraw that shows another month. */
export function emitMonth(ctx: PickerEvents, isReset: boolean): void {
  const { host } = ctx;
  if (!host.model || host.view !== 'day') return;
  const month = isoDay(handleFirstMonth(host)).slice(0, 7);
  const previousMonth = ctx.lastMonth;
  ctx.lastMonth = month;
  if (isReset || !previousMonth || month === previousMonth) return;
  const index = (text: string) => Number(text.slice(0, 4)) * 12 + Number(text.slice(5, 7));
  const step = index(month) - index(previousMonth);
  const direction = Math.abs(step) > 1 ? 'jump' : step > 0 ? 'forward' : 'backward';
  const data = { month, previousMonth, direction, reason: computeMonthReason(ctx), visibleRange: getVisibleRange(ctx) };
  emitEvent(ctx, 'monthNavigate', data);
}

/** A view set by no event: a new `minView`, `mode` or a reset on opening. */
export function syncView(ctx: PickerEvents, isOpening: boolean): void {
  if (ctx.host.view === ctx.lastView) return;
  emitView(ctx, { view: ctx.host.view }, isOpening ? 'open-reset' : 'config-change', 'system');
}

/** A change of the time view (hours, minutes, seconds). */
export function emitTimeView(ctx: PickerEvents, detail: Record<string, unknown>): void {
  const view = detail.view as string;
  const previousView = (detail.previousView as string | undefined) ?? '';
  if (view !== previousView) emitEvent(ctx, 'viewChange', { view, previousView, reason: computeViewReason(ctx) });
}
