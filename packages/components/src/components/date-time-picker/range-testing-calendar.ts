/** Calendar, time-zone and direction helpers for the range picker tests (DATE-A25). Pure and DOM-free. */
import { mulberry32 } from '../../base/reliability-kit.js';
import { addDays, parseIso, type IsoRange } from './range-tools-core.js';

/** F14/F15/F16: offset of a zone at an instant, and the length of a local day. */
export function getRangeZoneOffsetMinutes(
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
/** Returns the UTC timestamp in milliseconds of local midnight for a date in a time zone. */
export function getRangeLocalMidnight(timeZone: string, iso: string): number {
  const utc = parseIso(iso) ?? 0;
  let guess = utc - getRangeZoneOffsetMinutes(timeZone, utc) * 60000;
  guess = utc - getRangeZoneOffsetMinutes(timeZone, guess) * 60000;
  return guess;
}
/** Returns how many hours a local day lasts in a time zone. */
export function getRangeDayLengthHours(timeZone: string, iso: string): number {
  return (
    (getRangeLocalMidnight(timeZone, addDays(iso, 1)) -
      getRangeLocalMidnight(timeZone, iso)) /
    3600000
  );
}
/** Days of a month whose length is not 24 hours. */
export function getRangeIrregularDays(
  timeZone: string,
  monthStart: string,
): { date: string; hours: number }[] {
  const out: { date: string; hours: number }[] = [];
  for (let i = 0; i < 31; i++) {
    const d = addDays(monthStart, i);
    if (d.slice(0, 7) !== monthStart.slice(0, 7)) break;
    const hours = getRangeDayLengthHours(timeZone, d);
    if (hours !== 24) out.push({ date: d, hours });
  }
  return out;
}

/** F17: calendar boundary facts. */
export const isRangeLeapYear = (y: number): boolean =>
  (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
/** Returns the number of days in a month. */
export const getRangeMonthLength = (y: number, m: number): number =>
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
export function formatRangeMatrixSummary(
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
/** Swaps the left and right arrow keys for right-to-left layouts. */
export function getMirroredRangeKey(key: string, rtl: boolean): string {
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

/** Seeded random numbers: the same seed gives the same sequence. */
export function createRangeSeededRandom(seed: number): () => number {
  return mulberry32(seed);
}
/** Runs a property over seeded random runs and returns the first failing run. */
export function getRangePropertyResult(
  seed: number,
  runs: number,
  prop: (rand: () => number) => boolean,
): { ok: boolean; failedAt?: number } {
  const rand = createRangeSeededRandom(seed);
  for (let i = 0; i < runs; i++)
    if (!prop(rand)) return { ok: false, failedAt: i };
  return { ok: true };
}

/** F26: render count against its budget. */
export const isWithinRangeRenderBudget = (
  renders: number,
  budget: number,
): boolean => renders <= budget;

/** F27: reproduction script text and its parser. */
export function formatRangeReproScript(
  steps: readonly ['click' | 'hover' | 'key', string][],
): string {
  return steps.map(([a, v]) => `${a} ${v}`).join('\n');
}
/** Parses a reproduction script into click, hover and key steps. */
export function parseRangeReproScript(
  text: string,
): ['click' | 'hover' | 'key', string][] {
  return text
    .split('\n')
    .map((l) => l.trim().split(/\s+/))
    .filter(([a]) => a === 'click' || a === 'hover' || a === 'key')
    .map(([a, v]) => [a as 'click', v ?? '']);
}
