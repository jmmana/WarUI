import type { SwitchModel, WarSwitchState } from './switch-state.js';
import type { WarSwitchChangeDetail } from './switch-types.js';

/** Private `#` field state of WarSwitch. */
export interface SwitchInternals {
  baseline: SwitchModel | undefined;
  changed: boolean;
  touched: boolean;
  busy: boolean;
  queue: { checked: boolean; at: number; }[];
  optimisticInfo: WarSwitchChangeDetail | undefined;
  log: { at: number; from: WarSwitchState; to: WarSwitchState; cause: string; }[];
  stats: { changes: number; pointer: number; keyboard: number; programmatic: number; reset: number; lastChangeAt: number; };
  autoOffTimer: number | undefined;
  last: number;
  lockedUntil: number;
  suppressClick: boolean;
  holdTimer: number | undefined;
  dragStart: { x: number; t: number; moved: boolean; } | undefined;
  warned: boolean;
  unnamedWarned: boolean;
  announceQueue: string[];
  announceTimer: number | undefined;
  seen: WarSwitchState | undefined;
  applied: { [name: string]: string; };
  scheme: MediaQueryList | undefined;
  perf: { renders: number; lastRenderMs: number; maxRenderMs: number; overBudget: number; };
  startedAt: number;
  paused: boolean;
  dropped: number;
  events: { type: string; at: number; }[];
  unwatch: (() => void) | undefined;
  features: Map<string, Promise<unknown>>;
}

const INTERNALS = new WeakMap<object, SwitchInternals>();

/** Returns the private state of one switch, creating it on first use. @exception default-path */
export function getSwitchInternals(element: object): SwitchInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createSwitchInternals();
    INTERNALS.set(element, state);
  }
  return state;
}

/** Creates the interaction and queue private fields for one switch. @exception default-path */
function createSwitchInteractionState() {
  return {
    baseline: undefined,
    changed: false,
    touched: false,
    busy: false,
    queue: [],
    optimisticInfo: undefined,
    log: [],
    stats: { changes: 0, pointer: 0, keyboard: 0, programmatic: 0, reset: 0, lastChangeAt: 0 },
    autoOffTimer: undefined,
    last: 0,
    lockedUntil: 0,
    suppressClick: false,
    holdTimer: undefined,
    dragStart: undefined,
  };
}

/** Creates the runtime, theme and announcement private fields for one switch. */
function createSwitchRuntimeState() {
  return {
    warned: false,
    unnamedWarned: false,
    announceQueue: [],
    announceTimer: undefined,
    seen: undefined,
    applied: {},
    scheme: undefined,
    perf: { renders: 0, lastRenderMs: 0, maxRenderMs: 0, overBudget: 0 },
    startedAt: 0,
    paused: false,
    dropped: 0,
    events: [],
    unwatch: undefined,
    features: new Map<string, Promise<unknown>>(),
  };
}

/** Creates the complete private state with the same initial values the fields had. @exception default-path */
function createSwitchInternals(): SwitchInternals {
  return {
    ...createSwitchInteractionState(),
    ...createSwitchRuntimeState(),
  };
}
