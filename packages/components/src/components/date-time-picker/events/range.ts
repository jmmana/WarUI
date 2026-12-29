import { getSource, syncValue, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';
import { emitChange } from './change.js';
import type { WarDateTimeReason } from './types.js';

type Range = { start?: string | null; end?: string | null } | null;

interface RangeState {
  start: string | null;
  end: string | null;
  frame?: number | undefined;
  hover?: Range;
}

const states = new WeakMap<PickerEvents, RangeState>();

/** The range listeners know about. */
function getRangeState(ctx: PickerEvents): RangeState {
  let state = states.get(ctx);
  if (!state) states.set(ctx, (state = { start: null, end: null }));
  return state;
}

/** Sends one `rangeProgress` step. */
function emitPhase(ctx: PickerEvents, phase: string, start: string | null, end: string | null, reason: WarDateTimeReason<'rangeProgress'>, hoverDate: string | null = null): void {
  const nextEndpoint = start && !end ? 'end' : 'start';
  emitEvent(ctx, 'rangeProgress', { phase, start, end, nextEndpoint, hoverDate, reason }, { source: getSource(ctx) });
}

/** A step of building a range; `change` only once it is complete. */
export function emitRange(ctx: PickerEvents, range: Range, reason: WarDateTimeReason<'rangeProgress'> = 'pick'): void {
  const state = getRangeState(ctx);
  const start = range?.start || null;
  const end = range?.end || null;
  if (start === state.start && end === state.end) return;
  const previous = { start: state.start, end: state.end };
  state.start = start;
  state.end = end;
  // The start typed beside an end that stays.
  if (start && end && !previous.start && previous.end === end) emitPhase(ctx, 'start-selected', start, end, reason);
  if (start && end) {
    // The second pick was before the first: the two ends changed places.
    if (previous.start && !previous.end && end === previous.start && start !== end)
      emitPhase(ctx, 'swapped', start, end, reason);
    if (previous.start || previous.end !== end) emitPhase(ctx, 'end-selected', start, end, reason);
    const known = ctx.lastValue as Range;
    emitChange(ctx, { value: { start, end }, previousValue: known?.start && known.end ? known : null }, 'range-complete');
  } else if (start) emitPhase(ctx, 'start-selected', start, end, reason);
  else {
    emitPhase(ctx, 'reset', null, null, reason);
    // A complete range that is dropped is a change to empty.
    if (previous.start && previous.end) emitChange(ctx, { value: null, previousValue: previous }, 'clear');
  }
}

/** A tentative end under the pointer or the focus: opt-in, at most one per frame. */
export function emitRangeHover(ctx: PickerEvents, preview: Range): void {
  if (!ctx.host.rangeHoverEvents) return;
  const state = getRangeState(ctx);
  state.hover = preview;
  state.frame ??= requestAnimationFrame(() => {
    state.frame = undefined;
    const hover = state.hover;
    if (!hover?.start || !hover.end) return;
    const hoverDate = hover.start === state.start ? hover.end : hover.start;
    emitPhase(ctx, 'preview', state.start, null, 'hover', hoverDate);
  });
}

/** Forgets the range, and stops a pending preview. */
export function syncRangeState(ctx: PickerEvents): void {
  const state = getRangeState(ctx);
  const range = ctx.host.rangeValue;
  state.start = range?.start ?? null;
  state.end = range?.end ?? null;
  syncValue(ctx);
}
