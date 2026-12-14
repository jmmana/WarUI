/**
 * Testing and developer-experience toolkit for the time picker: clock mocking, a consumer
 * harness, dev-mode warnings, an event inspector, locale matrices, stable selectors,
 * migration and changelog data, a licence check, a benchmark harness and sandbox
 * serialisation. Nothing here touches the network.
 */

// ---- F05 / F12: clock -------------------------------------------------------------

export interface TimeClock {
  now(): number;
  setNow(ms: number): void;
  advance(ms: number): void;
  freeze(): void;
  unfreeze(): void;
  readonly frozen: boolean;
}
export function createTimeClock(
  start = Date.UTC(2024, 0, 1, 10, 0),
): TimeClock {
  let current = start;
  let frozen = false;
  return {
    now: () => current,
    setNow: (ms) => void (current = ms),
    advance: (ms) => void (current += ms),
    freeze: () => void (frozen = true),
    unfreeze: () => void (frozen = false),
    get frozen() {
      return frozen;
    },
  };
}
/** "Now" as HH:mm, rounded to the step (nowRounding). */
export function nowTime(
  clock: TimeClock,
  step = 1,
  rounding: 'nearest' | 'floor' | 'ceil' = 'nearest',
  timeZone = 'UTC',
): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(clock.now());
  const [h, m] = parts.split(':').map(Number) as [number, number];
  const total = h * 60 + m;
  const q = total / step;
  const rounded =
    Math.round(
      (rounding === 'floor'
        ? Math.floor(q)
        : rounding === 'ceil'
          ? Math.ceil(q)
          : Math.round(q)) * step,
    ) % 1440;
  return `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`;
}
/** Wall time in a zone at an instant, with a DST flag from the zone offset change. */
export function wallTimeIn(
  ms: number,
  timeZone: string,
): { time: string; offsetMinutes: number } {
  const f = (t: number) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    }).format(t);
  const wall = f(ms);
  const [h, m] = wall.split(':').map(Number) as [number, number];
  const utc = new Date(ms);
  return {
    time: wall,
    offsetMinutes: h * 60 + m - (utc.getUTCHours() * 60 + utc.getUTCMinutes()),
  };
}
export function dstGap(
  timeZone: string,
  day: string,
): { springForward: boolean; before: number; after: number } {
  const noon = (d: string) =>
    wallTimeIn(Date.parse(`${d}T12:00:00Z`), timeZone).offsetMinutes;
  const prev = new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
  const before = noon(prev);
  const after = noon(day);
  return { springForward: after > before, before, after };
}

// ---- F06 / F16: harness and selectors -----------------------------------------------

export interface HarnessTarget {
  open?(): void;
  close?(): void;
  setTime(t: string): void;
  getValue(): unknown;
  getAttribute?(name: string): string | null;
}
export class TimePickerHarness {
  readonly calls: string[] = [];
  constructor(private readonly target: HarnessTarget) {}
  open(): this {
    this.calls.push('open');
    this.target.open?.();
    return this;
  }
  close(): this {
    this.calls.push('close');
    this.target.close?.();
    return this;
  }
  setTime(t: string): this {
    this.calls.push(`setTime ${t}`);
    this.target.setTime(t);
    return this;
  }
  /** Types text as a user would and commits it. */
  typeText(text: string): this {
    this.calls.push(`typeText ${text}`);
    const m = /^(\d{1,2}):?(\d{2})\s*([ap]m)?$/i.exec(text.trim());
    if (m) {
      let h = Number(m[1]);
      if (m[3]) h = (h % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0);
      this.target.setTime(`${String(h).padStart(2, '0')}:${m[2]}`);
    }
    return this;
  }
  selectHour(h: number): this {
    const [, m] = this.minutes();
    return this.setTime(
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
  selectMinute(m: number): this {
    const [h] = this.minutes();
    return this.setTime(
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
  selectPeriod(period: 'AM' | 'PM'): this {
    const [h, m] = this.minutes();
    const base = h % 12;
    return this.setTime(
      `${String(base + (period === 'PM' ? 12 : 0)).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
  getValue(): unknown {
    return this.target.getValue();
  }
  private minutes(): [number, number] {
    const m = /^(\d{2}):(\d{2})/.exec(String(this.getValue()));
    return [Number(m?.[1] ?? 0), Number(m?.[2] ?? 0)];
  }
}
export const timeTestParts = [
  'input',
  'hour',
  'minute',
  'period',
  'toggle',
  'panel',
  'option',
] as const;
export function testSelector(
  part: (typeof timeTestParts)[number],
  testId?: string,
): string {
  return `${testId ? `[data-testid="${testId}"] ` : ''}[part~="${part}"]`;
}

// ---- F07 / F15: parse, format, matrix -------------------------------------------------

export function parseTimeInput(
  text: string,
  o: { strict?: boolean } = {},
): string | undefined {
  const re = o.strict
    ? /^(\d{2}):(\d{2})$/
    : /^\s*(\d{1,2})[:.]?(\d{2})\s*([ap])?\.?m?\.?\s*$/i;
  const m = re.exec(text);
  if (!m) return undefined;
  let h = Number(m[1]);
  const min = Number(m[2]);
  const mer = (m[3] ?? '').toLowerCase();
  if (mer) {
    if (h < 1 || h > 12) return undefined;
    h = (h % 12) + (mer === 'p' ? 12 : 0);
  }
  if (h > 23 || min > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}
export function formatTimeLabel(
  value: string,
  o: { locale?: string; hourCycle?: 'h12' | 'h23' } = {},
): string {
  const [h, m] = value.split(':').map(Number) as [number, number];
  return new Intl.DateTimeFormat(o.locale ?? 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: o.hourCycle ?? 'h23',
    timeZone: 'UTC',
  }).format(Date.UTC(2024, 0, 1, h, m));
}
export function localeMatrix(
  locales: readonly string[],
  cycles: readonly ('h12' | 'h23')[],
  value = '14:30',
): {
  locale: string;
  hourCycle: string;
  text: string;
  dir: string;
  numbering: string;
}[] {
  return locales.flatMap((locale) =>
    cycles.map((hourCycle) => {
      const l = new Intl.Locale(locale) as Intl.Locale & {
        getTextInfo?: () => { direction: string };
        textInfo?: { direction: string };
      };
      const dir =
        (l.getTextInfo?.() ?? l.textInfo)?.direction ??
        (/^(ar|he|fa|ur)/.test(locale) ? 'rtl' : 'ltr');
      return {
        locale,
        hourCycle,
        text: formatTimeLabel(value, { locale, hourCycle }),
        dir,
        numbering: new Intl.NumberFormat(locale).resolvedOptions()
          .numberingSystem,
      };
    }),
  );
}

// ---- F08: validation ------------------------------------------------------------------

export class TimeFieldModel {
  value: string | null = null;
  touched = false;
  dirty = false;
  private readonly initial: string | null;
  constructor(
    private readonly o: {
      required?: boolean;
      minTime?: string;
      maxTime?: string;
      validators?: ((v: string | null) => string | undefined)[];
      initial?: string | null;
    } = {},
  ) {
    this.initial = o.initial ?? null;
    this.value = this.initial;
  }
  set(v: string | null): void {
    this.value = v;
    this.dirty = v !== this.initial;
  }
  blur(): void {
    this.touched = true;
  }
  reset(): void {
    this.value = this.initial;
    this.touched = false;
    this.dirty = false;
  }
  get errors(): string[] {
    const e: string[] = [];
    if (this.o.required && this.value === null) e.push('required');
    if (this.value !== null && this.o.minTime && this.value < this.o.minTime)
      e.push('minTime');
    if (this.value !== null && this.o.maxTime && this.value > this.o.maxTime)
      e.push('maxTime');
    for (const v of this.o.validators ?? []) {
      const msg = v(this.value);
      if (msg) e.push(msg);
    }
    return e;
  }
}

// ---- F09: keyboard contract -------------------------------------------------------------

export function keyboardStep(
  value: string,
  key: string,
  o: { minuteStep?: number; pageStep?: number; segment: 'hour' | 'minute' } = {
    segment: 'minute',
  },
): string {
  const [h, m] = value.split(':').map(Number) as [number, number];
  const delta =
    key === 'ArrowUp'
      ? 1
      : key === 'ArrowDown'
        ? -1
        : key === 'PageUp'
          ? (o.pageStep ?? 10)
          : key === 'PageDown'
            ? -(o.pageStep ?? 10)
            : 0;
  let total = h * 60 + m;
  if (o.segment === 'hour') total += delta * 60;
  else total += delta * (key.startsWith('Page') ? 1 : (o.minuteStep ?? 1));
  total = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
export function nextSegment(
  order: readonly string[],
  current: string,
  key: 'ArrowLeft' | 'ArrowRight',
  wrap: boolean,
): string {
  const i = order.indexOf(current) + (key === 'ArrowRight' ? 1 : -1);
  if (i < 0) return wrap ? order[order.length - 1]! : order[0]!;
  if (i >= order.length) return wrap ? order[0]! : order[order.length - 1]!;
  return order[i]!;
}

// ---- F10: accessibility audit ---------------------------------------------------------------

export function auditAccessibility(a: {
  ariaLabel?: string;
  ariaLabelledby?: string;
  hasLabel?: boolean;
  errors?: boolean;
  ariaDescribedby?: string;
  open?: boolean;
  popupRole?: string;
}): string[] {
  const out: string[] = [];
  if (!a.ariaLabel && !a.ariaLabelledby && !a.hasLabel)
    out.push('missing-accessible-name');
  if (a.errors && !a.ariaDescribedby) out.push('error-not-described');
  if (a.open && a.popupRole !== 'listbox' && a.popupRole !== 'dialog')
    out.push('popup-without-role');
  return out;
}

// ---- F13 / F14: dev warnings and inspector -----------------------------------------------------

export interface TimeDevWarning {
  code: string;
  message: string;
}
export function devWarnings(
  o: {
    minuteStep?: number;
    minTime?: string;
    maxTime?: string;
    value?: string;
    ariaLabel?: string;
    hasLabel?: boolean;
  },
  devMode = true,
): TimeDevWarning[] {
  if (!devMode) return [];
  const w: TimeDevWarning[] = [];
  if (
    o.minuteStep !== undefined &&
    (o.minuteStep < 1 || 60 % o.minuteStep !== 0)
  )
    w.push({ code: 'W001', message: 'minuteStep should divide 60.' });
  if (o.minTime && o.maxTime && o.minTime > o.maxTime)
    w.push({ code: 'W002', message: 'minTime is after maxTime.' });
  if (
    o.value &&
    ((o.minTime && o.value < o.minTime) || (o.maxTime && o.value > o.maxTime))
  )
    w.push({ code: 'W003', message: 'value is outside minTime and maxTime.' });
  if (!o.ariaLabel && !o.hasLabel)
    w.push({
      code: 'W004',
      message: 'No accessible name: set ariaLabel or add a label.',
    });
  return w;
}
export interface InspectedEvent {
  seq: number;
  name: string;
  source: 'user' | 'api' | 'form';
  detail: unknown;
}
export class TimeEventInspector {
  readonly events: InspectedEvent[] = [];
  record(
    name: string,
    detail: unknown,
    source: InspectedEvent['source'] = 'user',
  ): void {
    this.events.push({ seq: this.events.length + 1, name, source, detail });
  }
  filter(name: string): InspectedEvent[] {
    return this.events.filter((e) => e.name === name);
  }
  clear(): void {
    this.events.length = 0;
  }
}

// ---- F17 / F18 / F19 -------------------------------------------------------------------------------

export const timeMigrations: readonly {
  kind: 'alias' | 'event' | 'value';
  from: string;
  to: string;
  note: string;
}[] = [
  {
    kind: 'alias',
    from: 'minuteInterval',
    to: 'minuteStep',
    note: 'Renamed in 0.4.',
  },
  {
    kind: 'alias',
    from: 'is24Hour',
    to: 'hourCycle="h23"',
    note: 'Use hourCycle instead of a boolean.',
  },
  {
    kind: 'event',
    from: 'onSelect',
    to: 'valueChange',
    note: 'Fires on commit.',
  },
  {
    kind: 'value',
    from: 'Date object',
    to: 'HH:mm string',
    note: 'Use valueType="date" to keep Date.',
  },
];
export function migrate(options: Record<string, unknown>): {
  options: Record<string, unknown>;
  notes: string[];
} {
  const out = { ...options };
  const notes: string[] = [];
  for (const m of timeMigrations) {
    if (m.kind === 'alias' && m.from in out) {
      if (m.from === 'is24Hour') out.hourCycle = out[m.from] ? 'h23' : 'h12';
      else out[m.to] = out[m.from];
      delete out[m.from];
      notes.push(`${m.from} -> ${m.to}`);
    }
  }
  return { options: out, notes };
}
export type ChangelogType =
  'added' | 'fixed' | 'deprecated' | 'breaking' | 'security';
export interface ChangelogEntry {
  version: string;
  type: ChangelogType;
  text: string;
}
export function filterChangelog(
  entries: readonly ChangelogEntry[],
  f: { type?: ChangelogType; from?: string },
): ChangelogEntry[] {
  const cmp = (a: string, b: string) =>
    a.localeCompare(b, undefined, { numeric: true });
  return entries.filter(
    (e) =>
      (!f.type || e.type === f.type) &&
      (!f.from || cmp(e.version, f.from) >= 0),
  );
}
export function verifyLicence(pkg: {
  license?: string;
  dependencies?: Record<string, string>;
  files?: readonly string[];
}): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  if (!pkg.license) problems.push('no license field');
  if (Object.keys(pkg.dependencies ?? {}).length > 0)
    problems.push('runtime dependencies present');
  if (!(pkg.files ?? []).some((f) => /^(LICENSE|NOTICE)/.test(f)))
    problems.push('no LICENSE or NOTICE file');
  return { ok: problems.length === 0, problems };
}
/** Hosts a request would reach; the docs-only audit expects none for the picker. */
export function networkAudit(
  requests: readonly string[],
  allowed: readonly string[] = [],
): string[] {
  return requests.filter((r) => !allowed.some((a) => r.startsWith(a)));
}

// ---- F20 / F21 ---------------------------------------------------------------------------------------

export function benchmarkInstances(
  count: number,
  create: () => unknown,
  now: () => number = () => performance.now(),
): { count: number; totalMs: number; perInstanceMs: number } {
  const t = now();
  for (let i = 0; i < count; i++) create();
  const totalMs = now() - t;
  return { count, totalMs, perInstanceMs: totalMs / Math.max(1, count) };
}
export interface TimeSandboxState {
  controls: Record<string, string | number | boolean>;
  clock: number;
  locale: string;
}
export function serializeSandbox(s: TimeSandboxState): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(s))));
}
export function parseSandbox(text: string): TimeSandboxState | undefined {
  try {
    const v = JSON.parse(
      decodeURIComponent(escape(atob(text))),
    ) as TimeSandboxState;
    return typeof v.clock === 'number' &&
      typeof v.locale === 'string' &&
      typeof v.controls === 'object'
      ? v
      : undefined;
  } catch {
    return undefined;
  }
}
export function exportHarnessScript(calls: readonly string[]): string {
  return [
    'const harness = new TimePickerHarness(picker);',
    ...calls.map((c) => {
      const [name, ...rest] = c.split(' ');
      return `harness.${name}(${rest.length ? JSON.stringify(rest.join(' ')) : ''});`;
    }),
  ].join('\n');
}
