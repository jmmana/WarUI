import type { WarAlert } from './war-alert.js';
import { state } from './alert-visibility.js';

/** Private `#` field state of WarAlert. */
export interface AlertInternals {
  timer: number | undefined;
  exitTimer: number | undefined;
  remaining: number;
  startedAt: number;
  armed: boolean;
  hover: boolean;
  focus: boolean;
  ready: boolean;
  queueName: string;
}

const INTERNALS = new WeakMap<object, AlertInternals>();

/** Returns the private state of one element, creating it on first use. */
export function getAlertInternals(element: object): AlertInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createAlertInternals(element);
    INTERNALS.set(element, state);
  }
  return state;
}

/** Creates a subset of private fields for WarAlert. */
function createAlertStatePart() {
  return {
    timer: undefined,
    exitTimer: undefined,
    remaining: 0,
    startedAt: 0,
    armed: false,
    hover: false,
    focus: false,
    ready: false,
    queueName: '',
  };
}

/** Creates the complete private state with the same initial values the fields had. */
function createAlertInternals(_element: object): AlertInternals {
  return {
    ...createAlertStatePart(),
  };
}
