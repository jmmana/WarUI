import { getCommitted, getInput, isMountedOrThrow, type PickerEvents } from './context.js';
import { applyCall, emitBuffered, emitEvent } from './bus.js';
import { emitAccept } from './popup.js';
import { getVisibleRange } from './observe.js';
import { handleReportValidation } from '../date-time-picker-validation.js';
import { syncError } from './field.js';
import { handleFirstMonth } from '../date-time-picker-month-panels.js';
import { formatTodayWall } from '../date-time-picker-formatting.js';
import { WarDateTimePickerError } from './errors.js';

export interface WarDateTimeClearOptions {
  emitAccept?: boolean;
  keepFocus?: boolean;
  /** Leaves a read-only picker untouched. */
  respectReadOnly?: boolean;
}

export interface WarDateTimeNavigateOptions {
  focusDay?: boolean;
  clamp?: boolean;
}

export type WarDateTimeFocusPartName = 'input' | 'trigger' | 'grid' | `segment:${'day' | 'month' | 'year' | 'hour' | 'minute' | 'second'}`;

export interface WarDateTimeFocusOptions {
  preventScroll?: boolean;
  /** Selects the text of the segment. */
  select?: boolean;
}

/** Says that the field is now empty. */
function emitEmptyInput(ctx: PickerEvents): void {
  emitEvent(ctx, 'input', { reason: 'clear', text: '', parsedValue: null, isComplete: false, segment: undefined });
}

/** Empties the value and the range. */
function applyEmpty(ctx: PickerEvents, isRange: boolean): void {
  const { host } = ctx;
  if (isRange) host.clearRange();
  host.clear();
  if (host.open || host.display === 'inline') {
    host.cursor = formatTodayWall(host);
    host.requestUpdate();
  }
  handleReportValidation(host);
  syncError(ctx);
}

/** `applyClear()`: the events of a person clearing the field; returns the old value. */
export function applyClear(ctx: PickerEvents, options: WarDateTimeClearOptions = {}): Promise<unknown> {
  return applyCall(ctx, () => {
    isMountedOrThrow(ctx);
    const { host } = ctx;
    const previous = getCommitted(ctx);
    if (options.respectReadOnly && host.readonly) return previous;
    const input = getInput(ctx);
    if (previous === null) {
      if (input?.value) {
        input.value = '';
        emitEmptyInput(ctx);
      }
      handleReportValidation(host);
      return previous;
    }
    const isInside = host.matches(':focus-within');
    // Ahead of everything, so `beforeChange` stays next to its `change`.
    emitEmptyInput(ctx);
    emitBuffered(ctx, ['rangeProgress', 'change', 'error', 'accept'], () => {
      applyEmpty(ctx, !!(previous as { start?: string }).start);
      if (options.emitAccept) emitAccept(ctx, 'shortcut');
    });
    if (options.keepFocus && isInside) input?.focus();
    return previous;
  });
}

/** Whether a day is outside `min` and `max`. */
function isOutside(ctx: PickerEvents, ms: number): boolean {
  const { min, max } = ctx.host.model!.limits;
  return (min !== undefined && ms < min) || (max !== undefined && ms > max);
}

/** A month that was not on screen goes to the first column. */
function syncFirstColumn(ctx: PickerEvents, before: number): void {
  const { host } = ctx;
  const target = new Date(host.cursor);
  const first = new Date(before);
  const gap = (target.getUTCFullYear() - first.getUTCFullYear()) * 12 + target.getUTCMonth() - first.getUTCMonth();
  const count = host.renderRoot.querySelectorAll('[role=grid]').length || 1;
  if (gap < 0 || gap >= count) host.leftMonth = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 1);
}

/** `openDate()`: shows the month of a date and leaves the value alone. */
export function openDate(ctx: PickerEvents, date: Date | number | string, options: WarDateTimeNavigateOptions = {}): Promise<{ start: string; end: string }> {
  return applyCall(ctx, () => {
    isMountedOrThrow(ctx);
    const { host } = ctx;
    const ms = new Date(date).getTime();
    if (!Number.isFinite(ms)) throw new WarDateTimePickerError('invalid-date');
    if (!options.clamp && isOutside(ctx, ms)) throw new WarDateTimePickerError('out-of-range');
    const isInGrid = !!host.renderRoot.querySelector('[data-cell]:focus');
    const before = handleFirstMonth(host);
    if (!host.navigateTo(date, { clamp: !!options.clamp })) throw new WarDateTimePickerError('prevented');
    syncFirstColumn(ctx, before);
    // DOM focus moves only when it already was in the grid; else Tab lands on the day.
    if (options.focusDay && isInGrid) host.focusDate(date);
    else host.requestUpdate();
    return host.updateComplete.then(() => getVisibleRange(ctx));
  });
}

const TOKENS: Record<string, RegExp> = { day: /d+/, month: /M+/, year: /y+/, hour: /[Hh]+/, minute: /m+/, second: /s+/ };

/** The element of a part, and the text range of a segment. */
function resolvePart(ctx: PickerEvents, target: WarDateTimeFocusPartName): { element: HTMLElement; range?: [number, number] } {
  const root = ctx.host.renderRoot;
  if (target === 'trigger' || target === 'grid') {
    const selector = target === 'grid' ? '[data-cell][tabindex="0"]' : '[part~=trigger]';
    const element = target === 'grid' && !ctx.host.isOpen() ? null : root.querySelector<HTMLElement>(selector);
    if (element) return { element };
  } else {
    const element = getInput(ctx);
    if (element && target === 'input') return { element };
    const token = TOKENS[target.slice(8)];
    const found = token?.exec(ctx.host.effectiveFormat);
    if (element && found) return { element, range: [found.index, found.index + found[0].length] };
  }
  throw new WarDateTimePickerError('target-unavailable');
}

/** Whether nothing above the picker hides it. */
function isShown(element: Element): boolean {
  for (let node: Element | null = element; node; node = node.parentElement)
    if (getComputedStyle(node).display === 'none') return false;
  return true;
}

/** `focusTarget()`: moves focus to a part of the picker. */
export function focusTarget(ctx: PickerEvents, target: WarDateTimeFocusPartName = 'input', options: WarDateTimeFocusOptions = {}): Promise<void> {
  return applyCall(ctx, () => {
    isMountedOrThrow(ctx);
    if (ctx.host.disabled || !isShown(ctx.host)) throw new WarDateTimePickerError('not-focusable');
    const { element, range } = resolvePart(ctx, target);
    element.focus({ preventScroll: !!options.preventScroll });
    if (range) (element as HTMLInputElement).setSelectionRange(range[0], options.select === false ? range[0] : range[1]);
  });
}
