/** Headless range logic: state machine, prop getters, constraint guards, reducers (DATE-A22). */
import {
  addDays,
  addMonths,
  daysBetween,
  orderRange,
  parseIso,
  type IsoRange,
} from './range-tools-core.js';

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

export const defaultReducer: RangeReducer = (_s, c) => c.changes;

export interface RangeConstraints {
  min?: string;
  max?: string;
  disabled?: readonly string[];
  minLength?: number;
  maxLength?: number;
}

/** F16: returns the reason a date or range is rejected, or undefined when valid. */
export function checkConstraints(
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

/** F01/F11/F16/F18: framework-agnostic range state machine. */
export function createRangeMachine(options: RangeMachineOptions = {}) {
  let internal: RangeMachineState = { value: options.defaultValue ?? {} };
  const listeners = new Set<() => void>();
  const current = (): RangeMachineState =>
    options.value ? { ...internal, value: options.value } : internal;
  const apply = (type: RangeChange['type'], changes: RangeMachineState) => {
    const reducer = options.stateReducer ?? defaultReducer;
    const next = reducer(current(), { type, changes });
    if (
      options.constraints &&
      checkConstraints(next.value, options.constraints)
    )
      return;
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

/** F02: the shape React/Vue/Svelte/Solid adapters wrap (useSyncExternalStore style). */
export function toExternalStore(machine: RangeMachine) {
  return {
    subscribe: (l: () => void) => machine.subscribe(l),
    getSnapshot: () => machine.getState().value,
  };
}

/** F20: deterministic ids that never depend on Math.random. */
export function createIdGenerator(prefix = 'war-range') {
  let n = 0;
  return (part = 'id') => `${prefix}-${part}-${++n}`;
}

/** F03: root context shared by sub-parts. */
export function createRangeContext(options: RangeMachineOptions = {}) {
  const nextId = createIdGenerator();
  const root = nextId('root');
  return {
    machine: createRangeMachine(options),
    ids: {
      root,
      start: `${root}-start`,
      end: `${root}-end`,
      popover: `${root}-popover`,
      calendar: `${root}-calendar`,
    },
  };
}
export type RangeContext = ReturnType<typeof createRangeContext>;

/** F04: attributes for the start or end input. */
export function inputProps(ctx: RangeContext, part: 'start' | 'end') {
  const v = ctx.machine.getState().value;
  return {
    id: ctx.ids[part],
    value: v[part] ?? '',
    'aria-label': part === 'start' ? 'Start date' : 'End date',
    'aria-controls': ctx.ids.popover,
    'data-part': `input-${part}`,
  };
}

/** F05: trigger plus popover state. */
export function createPopoverState(ctx: RangeContext, open = false) {
  let isOpen = open;
  return {
    toggle: () => (isOpen = !isOpen),
    close: () => (isOpen = false),
    get open() {
      return isOpen;
    },
    triggerProps: () => ({
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': isOpen,
      'aria-controls': ctx.ids.popover,
    }),
  };
}

/** F06: month anchors for a multi-month calendar. */
export function visibleMonths(first: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addMonths(first, i));
}

/** F07: roving focus target for an arrow, page or home/end key. */
export function rovingTarget(date: string, key: string): string {
  const step: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  };
  if (key in step) return addDays(date, step[key]!);
  if (key === 'PageDown') return addMonths(date, 1).slice(0, 8) + date.slice(8);
  if (key === 'PageUp') return addMonths(date, -1).slice(0, 8) + date.slice(8);
  return date;
}

/** F08/F15: range-state attributes for one cell. */
export function cellState(date: string, state: RangeMachineState) {
  const { start, end } = state.value;
  const edge = end ?? state.hover;
  const [lo, hi] = start && edge ? [start, edge].sort() : [start, start];
  return {
    'data-selected': date === start || date === end || undefined,
    'data-range-start': date === lo || undefined,
    'data-range-end': date === hi || undefined,
    'data-in-range': lo && hi && date > lo && date < hi ? true : undefined,
  };
}

/** F09: apply a preset by id. */
export function applyPreset(
  presets: Record<string, () => IsoRange>,
  id: string,
): IsoRange | undefined {
  return presets[id]?.();
}

/** F10/F17: draft versus committed value with apply and cancel. */
export function createDraftModel(committed: IsoRange = {}) {
  let value = committed;
  let draft = committed;
  return {
    setDraft: (d: IsoRange) => (draft = d),
    apply: () => (value = draft),
    cancel: () => (draft = value),
    get draft() {
      return draft;
    },
    get committed() {
      return value;
    },
    get dirty() {
      return draft !== value;
    },
  };
}

/** F12: prop getter that runs the user's handler first, then ours unless prevented. */
export function mergeHandlers<E extends { defaultPrevented?: boolean }>(
  user: ((e: E) => void) | undefined,
  own: (e: E) => void,
): (e: E) => void {
  return (e) => {
    user?.(e);
    if (!e.defaultPrevented) own(e);
  };
}

/** F13: named slot overrides over defaults. */
export function resolveSlots<T extends Record<string, string>>(
  defaults: T,
  overrides: Partial<T> = {},
): T {
  return { ...defaults, ...overrides };
}

/** F14: asChild merges our props onto the consumer's element description. */
export function mergeIntoChild(
  own: Record<string, unknown>,
  child: { tag: string; props: Record<string, unknown> },
) {
  return {
    tag: child.tag,
    props: {
      ...own,
      ...child.props,
      class: [own.class, child.props.class].filter(Boolean).join(' '),
    },
  };
}

/** F19: minimal date adapter built on Intl. */
export function createIntlAdapter(locale: string) {
  const fmt = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  });
  return {
    format: (iso: string) => fmt.format(parseIso(iso) ?? 0),
    isValid: (iso: string) => parseIso(iso) !== undefined,
  };
}

/** F21: plain month model so any markup can be rendered. */
export function monthModel(monthStart: string) {
  const first = new Date(parseIso(monthStart) ?? 0);
  const lead = first.getUTCDay();
  const days = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => addDays(monthStart, i)),
  ];
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** F22: keeps coordinated ranges from overlapping; later ranges yield. */
export function coordinateRanges(
  ranges: IsoRange[],
  next: IsoRange,
): IsoRange[] {
  return [
    ...ranges.filter((r) => !(r.start! <= next.end! && next.start! <= r.end!)),
    next,
  ].sort((a, b) => a.start!.localeCompare(b.start!));
}

/** F23: opt-in, in-memory, local-only event inspector. */
export function createInspector(limit = 50) {
  const events: { type: string; at: number; detail: unknown }[] = [];
  let on = false;
  return {
    enable: () => (on = true),
    record(type: string, detail: unknown, at = Date.now()) {
      if (!on) return;
      events.push({ type, at, detail });
      if (events.length > limit) events.shift();
    },
    get events() {
      return events;
    },
  };
}

/** F24: scripted harness that drives a machine and reports a snapshot. */
export function createTestHarness(options: RangeMachineOptions = {}) {
  const machine = createRangeMachine(options);
  return {
    machine,
    clicks(...dates: string[]) {
      dates.forEach((d) => machine.click(d));
      return machine.getState().value;
    },
  };
}

/** F25: snapshot serialisation and restore. */
export function serializeRangeState(state: RangeMachineState): string {
  return JSON.stringify({ v: 1, ...state });
}
export function restoreRangeState(text: string): RangeMachineState | undefined {
  try {
    const o = JSON.parse(text) as RangeMachineState & { v?: number };
    if (o.v !== 1 || typeof o.value !== 'object') return undefined;
    return { value: o.value, anchor: o.anchor, hover: o.hover };
  } catch {
    return undefined;
  }
}
