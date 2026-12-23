import { type IsoRange, daysBetween, addDays, orderRange } from './range-tools-core.js';

export interface RangeMachineState {
  value: IsoRange;
  anchor?: string;
  hover?: string;
}

export interface RangeChange {
  type: 'click' | 'hover' | 'reset' | 'set';
  changes: RangeMachineState;
}

export type RangeReducer = (
  state: RangeMachineState,
  change: RangeChange,
) => RangeMachineState;


/** Default reducer that accepts the proposed changes as they are. */
export const getDefaultRangeChanges: RangeReducer = (_s, c) => c.changes;


export interface RangeConstraints {
  min?: string;
  max?: string;
  disabled?: readonly string[];
  minLength?: number;
  maxLength?: number;
}


/** F16: returns the reason a date or range is rejected, or undefined when valid. */
export function getConstraintViolation(
  range: IsoRange,
  rules: RangeConstraints,
): string | undefined {
  for (const d of [range.start, range.end]) {
    if (!d) continue;
    if (rules.min && d < rules.min) return 'before-min';
    if (rules.max && d > rules.max) return 'after-max';
    if (rules.disabled?.includes(d)) return 'disabled-date';
  }
  if (range.start && range.end) {
    const len = daysBetween(range.start, range.end) + 1;
    if (rules.minLength && len < rules.minLength) return 'too-short';
    if (rules.maxLength && len > rules.maxLength) return 'too-long';
    for (let d = range.start; d <= range.end; d = addDays(d, 1))
      if (rules.disabled?.includes(d)) return 'disabled-inside';
  }
  return undefined;
}


export interface RangeMachineOptions {
  value?: IsoRange;
  defaultValue?: IsoRange;
  onValueChange?: (value: IsoRange) => void;
  stateReducer?: RangeReducer;
  constraints?: RangeConstraints;
}


/** Tells whether a value breaks the given constraints. */
function hasBrokenConstraints(
  value: IsoRange,
  constraints?: RangeConstraints,
): boolean {
  return !!constraints && !!getConstraintViolation(value, constraints);
}

/** F01/F11/F16/F18: framework-agnostic range state machine. */
export function createRangeMachine(options: RangeMachineOptions = {}) {
  let internal: RangeMachineState = { value: options.defaultValue ?? {} };
  const listeners = new Set<() => void>();
  const current = (): RangeMachineState =>
    options.value ? { ...internal, value: options.value } : internal;
  const apply = (type: RangeChange['type'], changes: RangeMachineState) => {
    const reducer = options.stateReducer ?? getDefaultRangeChanges;
    const next = reducer(current(), { type, changes });
    if (hasBrokenConstraints(next.value, options.constraints)) return;
    const changed = next.value !== current().value;
    internal = options.value ? { ...next, value: internal.value } : next;
    if (changed) options.onValueChange?.(next.value);
    listeners.forEach((l) => l());
  };
  return {
    getState: current,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    click(date: string) {
      const s = current();
      if (!s.anchor)
        apply('click', {
          anchor: date,
          value: { start: date },
          hover: undefined,
        });
      else
        apply('click', {
          anchor: undefined,
          value: orderRange(s.anchor, date),
          hover: undefined,
        });
    },
    hoverDate(date: string | undefined) {
      const s = current();
      apply('hover', { ...s, hover: date });
    },
    reset() {
      apply('reset', { value: {}, anchor: undefined, hover: undefined });
    },
    set(value: IsoRange) {
      apply('set', { ...current(), anchor: undefined, value });
    },
  };
}

export type RangeMachine = ReturnType<typeof createRangeMachine>;
