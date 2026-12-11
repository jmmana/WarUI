/** Testing helpers: test IDs, zone/DST fixtures, harness verbs, fuzzing, snapshots, matrices (pure). */
import { createCalendar } from './headless.js';
import { renderClosedMarkup } from './framework-adapters.js';

export const TEST_PARTS = [
  'root',
  'input',
  'trigger',
  'popup',
  'grid',
] as const;
export type TestPart = (typeof TEST_PARTS)[number];
export const testId = (part: TestPart, prefix = ''): string =>
  `${prefix ? `${prefix}-` : ''}war-datepicker-${part}`;
export const allTestIds = (prefix = ''): string[] =>
  TEST_PARTS.map((p) => testId(p, prefix));

/** Runs `fn` as if the host were in `zone`; today comes from the fixed instant. */
export function withTimeZone<T>(
  zone: string,
  instant: number,
  fn: (ctx: {
    zone: string;
    today: string;
    render: (i: number) => string;
  }) => T,
): T {
  const fmt = (i: number) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      dateStyle: 'short',
      timeStyle: 'short',
      hourCycle: 'h23',
    }).format(new Date(i));
  return fn({
    zone,
    today: new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(instant)),
    render: fmt,
  });
}

export interface DstFixture {
  name: string;
  zone: string;
  instant: number;
  kind: 'gap' | 'overlap';
  expected: string;
}
export const DST_FIXTURES: DstFixture[] = [
  {
    name: 'New York spring forward',
    zone: 'America/New_York',
    instant: Date.UTC(2024, 2, 10, 7, 30),
    kind: 'gap',
    expected: '2024-03-10, 03:30',
  },
  {
    name: 'New York fall back',
    zone: 'America/New_York',
    instant: Date.UTC(2024, 10, 3, 6, 30),
    kind: 'overlap',
    expected: '2024-11-03, 01:30',
  },
  {
    name: 'Sydney spring forward',
    zone: 'Australia/Sydney',
    instant: Date.UTC(2024, 9, 5, 16, 30),
    kind: 'gap',
    expected: '2024-10-06, 03:30',
  },
];
export function runFixture(f: DstFixture): {
  name: string;
  actual: string;
  pass: boolean;
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: f.zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(f.instant));
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  const actual = `${g('year')}-${g('month')}-${g('day')}, ${g('hour')}:${g('minute')}`;
  return { name: f.name, actual, pass: actual === f.expected };
}

export interface PickerDriver {
  open(): void;
  pick(iso: string): void;
  selected(): string | null;
  press(key: string): void;
}
export type HarnessFlavour = 'testing-library' | 'playwright' | 'cypress';
/** Same intent-level verbs for every tool; each call is logged in a readable form. */
export function createHarness(driver: PickerDriver, flavour: HarnessFlavour) {
  const log: string[] = [];
  const say = (m: string) => log.push(`[${flavour}] ${m}`);
  return {
    log,
    open() {
      say('open()');
      driver.open();
    },
    selectDate(iso: string) {
      say(`selectDate(${iso})`);
      driver.open();
      driver.pick(iso);
    },
    getSelected() {
      say('getSelected()');
      return driver.selected();
    },
    pressKeys: (script: string) => pressKeys(script, (k) => driver.press(k)),
  };
}

/** 'ArrowRight x3, PageDown, Enter' to a key list, delivered one by one. */
export function parseKeyScript(script: string): string[] {
  return script.split(',').flatMap((part) => {
    const m = /^\s*(\S+)\s*(?:x(\d+))?\s*$/.exec(part);
    if (!m) throw new Error(`bad key step: ${part}`);
    return Array.from({ length: Number(m[2] ?? 1) }, () => m[1]!);
  });
}
export function pressKeys(
  script: string,
  press: (key: string) => void,
): string[] {
  const keys = parseKeyScript(script);
  keys.forEach(press);
  return keys;
}

export interface A11yState {
  name: string;
  hasLabel: boolean;
  gridHasName: boolean;
  focusable: number;
  ariaExpandedOnTrigger: boolean;
  errorLinked?: boolean;
  hasError?: boolean;
}
/** Rule checks over a picker state (a stand-in for running an engine such as axe in the browser). */
export function auditPicker(
  states: A11yState[],
): Array<{ state: string; rule: string }> {
  const out: Array<{ state: string; rule: string }> = [];
  for (const s of states) {
    if (!s.hasLabel) out.push({ state: s.name, rule: 'label' });
    if (!s.gridHasName) out.push({ state: s.name, rule: 'grid-name' });
    if (s.focusable !== 1) out.push({ state: s.name, rule: 'single-tab-stop' });
    if (!s.ariaExpandedOnTrigger)
      out.push({ state: s.name, rule: 'aria-expanded' });
    if (s.hasError && !s.errorLinked)
      out.push({ state: s.name, rule: 'error-linked' });
  }
  return out;
}

/** Records live-region announcements with timestamps from an injected clock. */
export function createPickerAnnouncementRecorder(now: () => number) {
  const heard: Array<{ at: number; text: string }> = [];
  return {
    announce(text: string) {
      heard.push({ at: now(), text });
    },
    get heard() {
      return heard;
    },
    last: () => heard[heard.length - 1]?.text,
  };
}
export const getFocusOrder = (
  parts: Array<{ name: string; tabindex: number }>,
): string[] => parts.filter((p) => p.tabindex >= 0).map((p) => p.name);
export const assertFocusReturn = (before: string, after: string): boolean =>
  before === after;

export type Theme = 'light' | 'dark' | 'high-contrast' | 'compact';
export const baselineKey = (
  theme: Theme,
  state: string,
  locale = 'en-US',
): string => `${theme}/${state}/${locale}`;
/** Compares two renders by serialized markup; returns the first differing index or -1. */
export function diffBaseline(baseline: string, live: string): number {
  const n = Math.max(baseline.length, live.length);
  for (let i = 0; i < n; i++) if (baseline[i] !== live[i]) return i;
  return -1;
}
/** Layout risks for a locale: direction, digits, week start, longest month name. */
export function localeLayoutRisks(locale: string) {
  const f = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
  const names = Array.from({ length: 12 }, (_, i) =>
    f.format(new Date(Date.UTC(2024, i, 1))),
  );
  const dir = /^(ar|he|fa|ur)/.test(locale) ? 'rtl' : 'ltr';
  return {
    locale,
    dir,
    longestMonth: names.reduce((a, b) => (b.length > a.length ? b : a)),
    nonLatinDigits:
      new Intl.NumberFormat(locale).format(1234).search(/[0-9]/) === -1,
  };
}
/** static-for-test pins the popup at a fixed offset from the trigger, ignoring the viewport. */
export function staticPosition(
  trigger: { x: number; y: number; height: number },
  offset = 4,
): { x: number; y: number } {
  return { x: trigger.x, y: trigger.y + trigger.height + offset };
}

export interface ParseVector {
  input: string;
  locale: string;
  format: string;
  today: string;
  expected: string | null;
}
export const PARSE_VECTORS: ParseVector[] = [
  {
    input: '15/03/2024',
    locale: 'en-GB',
    format: 'DD/MM/YYYY',
    today: '2024-03-01',
    expected: '2024-03-15',
  },
  {
    input: '03/15/2024',
    locale: 'en-US',
    format: 'MM/DD/YYYY',
    today: '2024-03-01',
    expected: '2024-03-15',
  },
  {
    input: '30/02/2024',
    locale: 'en-GB',
    format: 'DD/MM/YYYY',
    today: '2024-03-01',
    expected: null,
  },
  {
    input: '2024-03-15',
    locale: 'sv-SE',
    format: 'YYYY-MM-DD',
    today: '2024-03-01',
    expected: '2024-03-15',
  },
];
export function runVectors(
  parse: (v: ParseVector) => string | null,
  vectors = PARSE_VECTORS,
) {
  const rows = vectors.map((v) => ({
    input: v.input,
    expected: v.expected,
    actual: parse(v),
    pass: parse(v) === v.expected,
  }));
  return {
    rows,
    passed: rows.filter((r) => r.pass).length,
    total: rows.length,
  };
}

/** Reproducible PRNG (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Fuzzes selection against min/max/disabled rules; invariants: a selected day is never out of bounds or disabled. */
export function fuzzDatePicker(
  seed: number,
  runs = 200,
): { seed: number; runs: number; violations: string[] } {
  const rnd = seededRandom(seed);
  const day = () =>
    new Date(Date.UTC(2024, 0, 1) + Math.floor(rnd() * 366) * 86_400_000)
      .toISOString()
      .slice(0, 10);
  const violations: string[] = [];
  for (let i = 0; i < runs; i++) {
    const [lo, hi] = [day(), day()].sort() as [string, string];
    const blockedDow = Math.floor(rnd() * 7);
    const c = createCalendar({
      minDate: lo,
      maxDate: hi,
      isDateDisabled: (d) =>
        new Date(`${d}T00:00:00Z`).getUTCDay() === blockedDow,
      today: lo,
    });
    const target = day();
    const ok = c.actions.select(target);
    const v = c.state.value;
    if (
      ok &&
      v !== null &&
      (v < lo ||
        v > hi ||
        new Date(`${v}T00:00:00Z`).getUTCDay() === blockedDow)
    )
      violations.push(`run ${i}: ${v}`);
    if (!ok && v !== null) violations.push(`run ${i}: rejected but value set`);
  }
  return { seed, runs, violations };
}

/** Server and client markup must match for the same injected locale, zone and today. */
export function hydrationDeterminism(
  props: { value: string; locale: string },
  renders = 2,
): boolean {
  const first = renderClosedMarkup(props);
  return Array.from({ length: renders - 1 }).every(
    () => renderClosedMarkup(props) === first,
  );
}

export type Stability = 'stable' | 'beta' | 'experimental';
export type ApiSnapshot = Record<string, Stability>;
/** Contract diff: removed or de-stabilized entries are breaking; additions are not. */
export function diffApi(
  prev: ApiSnapshot,
  next: ApiSnapshot,
): { breaking: string[]; added: string[] } {
  const rank: Record<Stability, number> = {
    stable: 2,
    beta: 1,
    experimental: 0,
  };
  return {
    breaking: Object.keys(prev).filter(
      (k) => !(k in next) || rank[next[k]!] < rank[prev[k]!],
    ),
    added: Object.keys(next).filter((k) => !(k in prev)),
  };
}

export const TEST_TYPES = ['unit', 'harness', 'e2e', 'a11y', 'visual'] as const;
/** Coverage matrix: areas with a missing test type are listed as gaps. */
export function coverageGaps(
  matrix: Record<string, Partial<Record<(typeof TEST_TYPES)[number], boolean>>>,
): string[] {
  return Object.entries(matrix).flatMap(([area, t]) =>
    TEST_TYPES.filter((x) => !t[x]).map((x) => `${area}:${x}`),
  );
}
export interface SupportEntry {
  browser: string;
  platform: string;
  at?: string;
  verified: string;
  status: 'tested' | 'untested';
}
/** Support matrix: entries not verified within `maxAgeDays` are stale. */
export function staleSupport(
  entries: SupportEntry[],
  today: string,
  maxAgeDays = 180,
): string[] {
  const age = (d: string) => (Date.parse(today) - Date.parse(d)) / 86_400_000;
  return entries
    .filter((e) => e.status !== 'tested' || age(e.verified) > maxAgeDays)
    .map((e) => `${e.browser}/${e.platform}${e.at ? `+${e.at}` : ''}`);
}
