/** State change commit of `war-bar-chart`: veto, event, history and save. */
import { diffState, isStateEqual, stateSlices } from './bar-chart-state.js';
import type { StateController } from './bar-chart-state-control.js';
import { copy, pick } from './bar-chart-state-copy.js';
import { saveState, writeStateUrl } from './bar-chart-state-persist.js';
import type {
  WarBarChartState,
  WarBarChartStateChange,
} from './bar-chart-types.js';

/** Builds the change record for a committed state. */
function createChange(
  c: StateController,
  state: WarBarChartState,
  changed: string[],
  source: string,
): WarBarChartStateChange {
  return {
    state: copy(state),
    changed,
    events: changed.map((slice) => ({
      type: `${slice}-change`,
      payload: state[slice as 'hidden'],
    })),
    meta: {
      source,
      seq: ++c.seq,
      timestamp: c.now(),
      correlationId: c.pending?.id,
    },
  } as WarBarChartStateChange;
}

/** Pushes the previous state to the undo history and clears redo. */
function recordHistory(c: StateController, previous: WarBarChartState): void {
  c.past.push(copy(previous));
  c.past.splice(0, c.past.length - (c.options.historyLimit ?? 50));
  c.future = [];
}

/** Tells the user and the page that a state change was blocked. */
function announceBlocked(
  c: StateController,
  context: { changed: string[]; reason: string },
  previous: WarBarChartState,
): void {
  if (context.reason) c.host.say(context.reason);
  c.host.emit('state-blocked', {
    changed: context.changed,
    reason: context.reason,
  });
  void c.apply(previous);
}

/** Commits a state change unless a listener prevents it. */
export function commitState(
  c: StateController,
  previous: WarBarChartState,
  next: WarBarChartState,
): void {
  const source = c.pending?.source ?? 'user';
  const context = {
    previous: copy(previous),
    next: copy(next),
    changed: Object.keys(diffState(previous, next)),
    source,
    prevented: false,
    reason: '',
  };
  c.options.onBeforeStateChange?.(context);
  if (context.prevented) {
    announceBlocked(c, context, previous);
    return;
  }
  const state = context.next;
  const changed = Object.keys(diffState(previous, state));
  if (!changed.length) {
    void c.apply(previous);
    return;
  }
  const change = createChange(c, state, changed, source);
  c.options.onStateChange?.(change.state, changed, change);
  c.host.emit('state-change', change);
  if (c.options.state) {
    void c.apply(previous);
    return;
  }
  c.last = copy(state);
  if (!isStateEqual(state, c.host.getState())) void c.apply(state);
  c.log.push(change);
  if (source !== 'history' && source !== 'replay') recordHistory(c, previous);
  c.options.onHistoryChange?.({
    canUndo: c.canUndo,
    canRedo: c.canRedo,
    size: c.past.length,
  });
  saveState(c, changed);
  if (source !== 'url') writeStateUrl(c);
  if (source !== 'link' && c.options.store)
    c.options.store.setState(pick(state, c.options.linkSlices ?? stateSlices));
}
