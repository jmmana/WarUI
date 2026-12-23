import { addMonths, addDays, type IsoRange } from './range-tools-core.js';
import { type RangeMachine, type RangeMachineOptions, createRangeMachine, type RangeMachineState } from './range-state-machine.js';

/** F02: the shape React/Vue/Svelte/Solid adapters wrap (useSyncExternalStore style). */
export function createExternalStore(machine: RangeMachine) {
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
export function getInputProps(ctx: RangeContext, part: 'start' | 'end') {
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
export function getVisibleMonths(first: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addMonths(first, i));
}


/** F07: roving focus target for an arrow, page or home/end key. */
export function getRovingTarget(date: string, key: string): string {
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
export function getCellState(date: string, state: RangeMachineState) {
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
