import { type IsoRange, parseIso, addDays } from './range-tools-core.js';
import { type RangeMachineOptions, createRangeMachine, type RangeMachineState } from './range-state-machine.js';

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
export function createMergedHandler<E extends { defaultPrevented?: boolean }>(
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
export function createMergedChildProps(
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
export function getMonthModel(monthStart: string) {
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
export function getCoordinatedRanges(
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
  let isEnabled = false;
  return {
    enable: () => (isEnabled = true),
    record(type: string, detail: unknown, at = Date.now()) {
      if (!isEnabled) return;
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
export function formatRangeState(state: RangeMachineState): string {
  return JSON.stringify({ v: 1, ...state });
}

/** Parses a JSON string back into a range machine state, or undefined when invalid. */
export function parseRangeState(text: string): RangeMachineState | undefined {
  try {
    const o = JSON.parse(text) as RangeMachineState & { v?: number };
    if (o.v !== 1 || typeof o.value !== 'object') return undefined;
    return { value: o.value, anchor: o.anchor, hover: o.hover };
  } catch {
    return undefined;
  }
}
