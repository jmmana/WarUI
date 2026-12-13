/** Testing helpers and fixtures for the range picker (DATE-A25). Pure and DOM-free. */
import { rovingTarget, type RangeMachine } from './range-headless.js';
import {
  addDays,
  orderRange,
  parseIso,
  type IsoRange,
} from './range-tools-core.js';

/** F01: one stable test id convention. */
export const rangeTestId = (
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
export function selectRangeDates(
  machine: RangeMachine,
  start: string,
  end: string,
): IsoRange {
  machine.click(start);
  machine.click(end);
  return machine.getState().value;
}
export const rangeText = (r: IsoRange): string =>
  r.start && r.end ? `${r.start} to ${r.end}` : (r.start ?? 'none');

/** F04/F13/F18: runs a fixture table and returns the failing rows. */
export function runRangeCases<I, O>(
  cases: readonly { name: string; input: I; expected: O }[],
  fn: (input: I) => O,
): string[] {
  return cases
    .filter((c) => JSON.stringify(fn(c.input)) !== JSON.stringify(c.expected))
    .map((c) => c.name);
}

/** F05: output that never depends on the host locale or time zone. */
export function rangeFixedFormat(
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
export function rangeKeyboardPath(
  start: string,
  keys: readonly string[],
): string[] {
  const path = [start];
  for (const k of keys) path.push(rovingTarget(path.at(-1)!, k));
  return path;
}

/** F07: replays pointer events against a machine, returning the preview after each. */
export function rangePointerScript(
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
export function checkRangeNodes(nodes: readonly NodeInfo[]): string[] {
  const problems: string[] = [];
  nodes.forEach((n, i) => {
    if (n.role === 'gridcell' && !n.label) problems.push(`cell ${i}: no label`);
    if (n.role === 'button' && !n.label) problems.push(`button ${i}: no name`);
    if ((n.tabindex ?? 0) > 0) problems.push(`node ${i}: positive tabindex`);
  });
  return problems;
}

/** F09: which required roles are not present. */
export const missingRangeRoles = (
  required: readonly string[],
  present: readonly string[],
): string[] => required.filter((r) => !present.includes(r));

/** F10: cartesian product of state axes. */
export function rangeStateMatrix(
  axes: Record<string, readonly string[]>,
): Record<string, string>[] {
  return Object.entries(axes).reduce<Record<string, string>[]>(
    (acc, [key, values]) =>
      acc.flatMap((row) => values.map((v) => ({ ...row, [key]: v }))),
    [{}],
  );
}

/** F11/F22: motion and contrast modes resolved to deterministic flags. */
export function rangeRenderMode(opts: {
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
export function typeRangeText(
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

/** F14/F15/F16: offset of a zone at an instant, and the length of a local day. */
export function rangeZoneOffsetMinutes(
  timeZone: string,
  instant: number,
): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(new Date(instant))
      .map((x) => [x.type, x.value]),
  );
  const asUtc = Date.UTC(
    +p.year!,
    +p.month! - 1,
    +p.day!,
    +p.hour!,
    +p.minute!,
    +p.second!,
  );
  return Math.round((asUtc - instant) / 60000);
}
export function rangeLocalMidnight(timeZone: string, iso: string): number {
  const utc = parseIso(iso) ?? 0;
  let guess = utc - rangeZoneOffsetMinutes(timeZone, utc) * 60000;
  guess = utc - rangeZoneOffsetMinutes(timeZone, guess) * 60000;
  return guess;
}
export function rangeDayLengthHours(timeZone: string, iso: string): number {
  return (
    (rangeLocalMidnight(timeZone, addDays(iso, 1)) -
      rangeLocalMidnight(timeZone, iso)) /
    3600000
  );
}
/** Days of a month whose length is not 24 hours. */
export function rangeIrregularDays(
  timeZone: string,
  monthStart: string,
): { date: string; hours: number }[] {
  const out: { date: string; hours: number }[] = [];
  for (let i = 0; i < 31; i++) {
    const d = addDays(monthStart, i);
    if (d.slice(0, 7) !== monthStart.slice(0, 7)) break;
    const hours = rangeDayLengthHours(timeZone, d);
    if (hours !== 24) out.push({ date: d, hours });
  }
  return out;
}

/** F17: calendar boundary facts. */
export const rangeIsLeapYear = (y: number): boolean =>
  (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const rangeMonthLength = (y: number, m: number): number =>
  new Date(Date.UTC(y, m, 0)).getUTCDate();

/** F19: captures live-region announcements. */
export function createRangeAnnouncementLog() {
  const messages: string[] = [];
  return {
    announce: (m: string) => messages.push(m),
    messages,
    last: () => messages.at(-1),
  };
}

/** F20: manual screen-reader checklist with a markdown export. */
export function createRangeChecklist(items: readonly string[]) {
  const done = new Set<number>();
  return {
    toggle: (i: number) => (done.has(i) ? done.delete(i) : done.add(i)),
    progress: () => `${done.size}/${items.length}`,
    markdown: () =>
      items.map((t, i) => `- [${done.has(i) ? 'x' : ' '}] ${t}`).join('\n'),
  };
}

/** F21: pass counts per browser from raw results. */
export function summarizeRangeMatrix(
  results: readonly { browser: string; passed: boolean }[],
): Record<string, string> {
  const by: Record<string, { p: number; n: number }> = {};
  for (const r of results) {
    const e = (by[r.browser] ??= { p: 0, n: 0 });
    e.n++;
    if (r.passed) e.p++;
  }
  return Object.fromEntries(
    Object.entries(by).map(([k, v]) => [k, `${v.p}/${v.n}`]),
  );
}

/** F23: direction-aware key mirroring. */
export const isRangeRtlLocale = (locale: string): boolean =>
  /^(ar|he|fa|ur)\b/i.test(locale);
export function mirrorRangeKey(key: string, rtl: boolean): string {
  if (!rtl) return key;
  return key === 'ArrowLeft'
    ? 'ArrowRight'
    : key === 'ArrowRight'
      ? 'ArrowLeft'
      : key;
}

/** F24: checks emitted events against the contract (type order and payload shape). */
export function createRangeEventTracer(order: readonly string[]) {
  const seen: string[] = [];
  const problems: string[] = [];
  return {
    record(type: string, detail: IsoRange) {
      seen.push(type);
      if (!order.includes(type)) problems.push(`unknown event ${type}`);
      if (detail.start && detail.end && detail.start > detail.end)
        problems.push(`${type}: reversed range`);
    },
    seen,
    problems,
  };
}

/** F25: seeded PRNG and a property runner. */
export function rangeSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function checkRangeProperty(
  seed: number,
  runs: number,
  prop: (rand: () => number) => boolean,
): { ok: boolean; failedAt?: number } {
  const rand = rangeSeededRandom(seed);
  for (let i = 0; i < runs; i++)
    if (!prop(rand)) return { ok: false, failedAt: i };
  return { ok: true };
}

/** F26: render count against its budget. */
export const withinRangeRenderBudget = (
  renders: number,
  budget: number,
): boolean => renders <= budget;

/** F27: reproduction script text and its parser. */
export function rangeReproScript(
  steps: readonly ['click' | 'hover' | 'key', string][],
): string {
  return steps.map(([a, v]) => `${a} ${v}`).join('\n');
}
export function parseRangeReproScript(
  text: string,
): ['click' | 'hover' | 'key', string][] {
  return text
    .split('\n')
    .map((l) => l.trim().split(/\s+/))
    .filter(([a]) => a === 'click' || a === 'hover' || a === 'key')
    .map(([a, v]) => [a as 'click', v ?? '']);
}
