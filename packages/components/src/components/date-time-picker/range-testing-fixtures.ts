/** Fixtures and typing helpers for the range picker (DATE-A25). Pure and DOM-free. */
import { getRovingTarget, type RangeMachine } from './range-headless.js';
import { orderRange, parseIso, type IsoRange } from './range-tools-core.js';
import { stateMatrix } from '../../base/reliability-kit.js';

/** F01: one stable test id convention. */
export const getRangeTestId = (
  part: string,
  ...qualifiers: (string | number)[]
): string => ['war-range', part, ...qualifiers].join('-');

/** F02: deterministic clock. */
export function createRangeClock(startIso: string) {
  let t = parseIso(startIso) ?? 0;
  return {
    now: () => t,
    tick(ms: number) {
      t += ms;
      return t;
    },
    today: () => new Date(t).toISOString().slice(0, 10),
  };
}

/** F03: testing-library style helpers over a machine. */
export function setRangeDates(
  machine: RangeMachine,
  start: string,
  end: string,
): IsoRange {
  machine.click(start);
  machine.click(end);
  return machine.getState().value;
}
/** Formats a range as start to end, the start alone, or none. */
export const formatRangeText = (r: IsoRange): string =>
  r.start && r.end ? `${r.start} to ${r.end}` : (r.start ?? 'none');

/** F04/F13/F18: runs a fixture table and returns the failing rows. */
export function handleRangeCases<I, O>(
  cases: readonly { name: string; input: I; expected: O }[],
  fn: (input: I) => O,
): string[] {
  return cases
    .filter((c) => JSON.stringify(fn(c.input)) !== JSON.stringify(c.expected))
    .map((c) => c.name);
}

/** F05: output that never depends on the host locale or time zone. */
export function formatRangeFixed(
  iso: string,
  locale = 'en-US',
  timeZone = 'UTC',
): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone,
  }).format(parseIso(iso) ?? 0);
}

/** F06: focus path produced by a key sequence. */
export function getRangeKeyboardPath(
  start: string,
  keys: readonly string[],
): string[] {
  const path = [start];
  for (const k of keys) path.push(getRovingTarget(path.at(-1)!, k));
  return path;
}

/** F07: replays pointer events against a machine, returning the preview after each. */
export function getRangePointerScript(
  machine: RangeMachine,
  events: readonly ['click' | 'hover', string][],
): (IsoRange | string | undefined)[] {
  return events.map(([type, date]) => {
    if (type === 'click') machine.click(date);
    else machine.hoverDate(date);
    const s = machine.getState();
    return s.hover
      ? s.anchor
        ? orderRange(s.anchor, s.hover)
        : s.value
      : s.value;
  });
}

/** F08: a11y rules over plain node descriptors. */
export interface NodeInfo {
  role?: string;
  label?: string;
  tabindex?: number;
}
/** Returns the accessibility issues found in the rendered nodes. */
export function getRangeNodeIssues(nodes: readonly NodeInfo[]): string[] {
  const problems: string[] = [];
  nodes.forEach((n, i) => {
    if (n.role === 'gridcell' && !n.label) problems.push(`cell ${i}: no label`);
    if (n.role === 'button' && !n.label) problems.push(`button ${i}: no name`);
    if ((n.tabindex ?? 0) > 0) problems.push(`node ${i}: positive tabindex`);
  });
  return problems;
}

/** F09: which required roles are not present. */
export const getMissingRangeRoles = (
  required: readonly string[],
  present: readonly string[],
): string[] => required.filter((r) => !present.includes(r));

/** F10: cartesian product of state axes. */
export function getRangeStateMatrix(
  axes: Record<string, readonly string[]>,
): Record<string, string>[] {
  return stateMatrix(axes);
}

/** F11/F22: motion and contrast modes resolved to deterministic flags. */
export function getRangeRenderMode(opts: {
  reducedMotion: boolean;
  forcedColors: boolean;
}) {
  return {
    animations: !opts.reducedMotion,
    transitionMs: opts.reducedMotion ? 0 : 150,
    rangeIndicator: opts.forcedColors ? 'outline' : 'fill',
  } as const;
}

/** F12: typing that works with fake timers because the scheduler is injected. */
export function handleRangeTyping(
  setValue: (v: string) => void,
  text: string,
  schedule: (cb: () => void, ms: number) => void,
  delay = 10,
): void {
  [...text].forEach((_, i) =>
    schedule(() => setValue(text.slice(0, i + 1)), delay * (i + 1)),
  );
}

/** F13: parses the typed range text forms the picker accepts. */
export function parseRangeText(text: string): IsoRange | undefined {
  const parts = text
    .split(/\s*(?:to|-|–|—|\/\/)\s*(?=\d{4})/)
    .map((p) => p.trim());
  if (parts.length !== 2 || !parseIso(parts[0]) || !parseIso(parts[1]))
    return undefined;
  return orderRange(parts[0]!, parts[1]!);
}

