// ---- F13 / F14: dev warnings and inspector -----------------------------------------------------

export interface TimeDevWarning {
  code: string;
  message: string;
}

/** Returns the developer warnings for the given time options. */
export function getDevWarnings(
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

/** Returns the options with old names renamed and a note for each rename. */
export function getMigratedTimeOptions(options: Record<string, unknown>): {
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

/** Returns the changelog entries that match the type and minimum version. */
export function getFilteredChangelog(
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

/** Returns whether a package has a licence and no runtime dependencies, with the problems found. */
export function getLicenceReport(pkg: {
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
export function getNetworkAudit(
  requests: readonly string[],
  allowed: readonly string[] = [],
): string[] {
  return requests.filter((r) => !allowed.some((a) => r.startsWith(a)));
}


// ---- F20 / F21 ---------------------------------------------------------------------------------------

/** Times creating the given number of instances and returns total and per-instance milliseconds. */
export function measureBenchmarkInstances(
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

/** Formats the sandbox state as a base64 string. */
export function formatSandbox(s: TimeSandboxState): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(s))));
}

/** Parses a base64 sandbox string back into the state, or undefined when invalid. */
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

/** Formats the recorded calls as a test harness script. */
export function formatHarnessScript(calls: readonly string[]): string {
  return [
    'const harness = new TimePickerHarness(picker);',
    ...calls.map((c) => {
      const [name, ...rest] = c.split(' ');
      return `harness.${name}(${rest.length ? JSON.stringify(rest.join(' ')) : ''});`;
    }),
  ].join('\n');
}
