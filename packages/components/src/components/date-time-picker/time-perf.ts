/**
 * Headless performance toolkit for the time picker: import graph, size budgets,
 * module registry, formatter cache, lazy popup, retention, virtual windows,
 * disabled-range index, render counting, slot memoization, input scheduling,
 * layout batching, SSR-safe output, hydration, shared resources, diagnostics and
 * benchmarks. Pure and clock-injectable so every behaviour is testable.
 */

// ---- F01 / F02 / F03 / F04 ---------------------------------------------------

export type TimeModuleName =
  'core' | 'seconds' | 'meridiem' | 'range' | 'clock-face';

const MODULE_DEPENDENCIES: Readonly<
  Record<TimeModuleName, readonly TimeModuleName[]>
> = {
  core: [],
  seconds: ['core'],
  meridiem: ['core'],
  range: ['core', 'seconds'],
  'clock-face': ['core'],
};

/** The modules a bundler keeps when the given optional modules are imported. */
export function timeImportGraph(optional: readonly TimeModuleName[]): {
  included: TimeModuleName[];
  excluded: TimeModuleName[];
} {
  const included = new Set<TimeModuleName>(['core']);
  const visit = (m: TimeModuleName): void => {
    if (included.has(m) && m !== 'core') return;
    included.add(m);
    MODULE_DEPENDENCIES[m].forEach(visit);
  };
  optional.forEach(visit);
  const all = Object.keys(MODULE_DEPENDENCIES) as TimeModuleName[];
  return {
    included: all.filter((m) => included.has(m)),
    excluded: all.filter((m) => !included.has(m)),
  };
}

export interface TimeSizeEntry {
  readonly name: string;
  readonly bytes: number;
}

export function checkTimeSizeBudget(
  entries: readonly TimeSizeEntry[],
  budgets: Readonly<Record<string, number>>,
): {
  name: string;
  bytes: number;
  budget: number | undefined;
  status: 'ok' | 'OVER' | 'NO BUDGET';
}[] {
  return entries.map(({ name, bytes }) => {
    const budget = budgets[name];
    return {
      name,
      bytes,
      budget,
      status:
        budget === undefined ? 'NO BUDGET' : bytes > budget ? 'OVER' : 'ok',
    };
  });
}

export const timePickerDependencies = {
  dependencies: [] as readonly string[],
  peerDependencies: {
    vanilla: [] as readonly string[],
    react: ['react'],
    vue: ['vue'],
    angular: ['@angular/core'],
    svelte: ['svelte'],
  } as Readonly<Record<string, readonly string[]>>,
  platformApis: [
    'Intl.DateTimeFormat',
    'Intl.Locale',
    'Intl.DateTimeFormat.prototype.formatToParts',
    'ResizeObserver',
    'IntersectionObserver',
  ] as readonly string[],
};

export interface TimeModule {
  readonly name: string;
  install(target: TimeModuleTarget): void;
}
export interface TimeModuleTarget {
  readonly installed: string[];
}

const globalModules = new Map<string, TimeModule>();
export function registerTimeModule(module: TimeModule): void {
  globalModules.set(module.name, module);
}
/** A picker core that only has the modules it was given. */
export function createTimeModularPicker(
  modules: readonly (string | TimeModule)[] = [],
): TimeModuleTarget {
  const target: TimeModuleTarget = { installed: [] };
  for (const m of modules) {
    const resolved = typeof m === 'string' ? globalModules.get(m) : m;
    if (!resolved)
      throw new Error(
        `Unknown time picker module "${typeof m === 'string' ? m : 'object'}"`,
      );
    resolved.install(target);
    target.installed.push(resolved.name);
  }
  return target;
}

// ---- F05: formatter cache ----------------------------------------------------

export class TimeFormatterCache {
  created = 0;
  private readonly cache = new Map<string, Intl.DateTimeFormat>();
  get(
    locale: string,
    options: Intl.DateTimeFormatOptions = {},
  ): Intl.DateTimeFormat {
    const key = `${locale}|${JSON.stringify(options)}`;
    let f = this.cache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
      this.cache.set(key, f);
      this.created += 1;
    }
    return f;
  }
  /** Formats minutes after midnight. */
  label(
    minutes: number,
    locale: string,
    hourCycle?: 'h11' | 'h12' | 'h23' | 'h24',
  ): string {
    const f = this.get(locale, {
      hour: 'numeric',
      minute: '2-digit',
      ...(hourCycle ? { hourCycle } : {}),
    });
    return f.format(Date.UTC(2024, 0, 1, 0, minutes));
  }
}

// ---- F06 / F07: lazy popup and retention -------------------------------------

export type TimePopupRetention = 'keep' | 'destroy' | 'idle';
export interface TimePopupHostOptions {
  lazyPopup?: boolean;
  popupRetention?: TimePopupRetention;
  retentionIdleMs?: number;
  nodesPerPopup?: number;
  onPopupMount?: () => void;
  onPopupUnmount?: () => void;
}

export class TimePopupLifecycle {
  mounted = false;
  mountCount = 0;
  isOpen = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(private readonly o: TimePopupHostOptions = {}) {
    if (o.lazyPopup === false) this.mount();
  }
  get nodeCount(): number {
    return 12 + (this.mounted ? (this.o.nodesPerPopup ?? 240) : 0);
  }
  private mount(): void {
    if (this.mounted) return;
    this.mounted = true;
    this.mountCount += 1;
    this.o.onPopupMount?.();
  }
  private unmount(): void {
    if (!this.mounted) return;
    this.mounted = false;
    this.o.onPopupUnmount?.();
  }
  preload(): void {
    this.mount();
  }
  open(): void {
    if (this.timer) clearTimeout(this.timer);
    this.mount();
    this.isOpen = true;
  }
  close(): void {
    this.isOpen = false;
    const mode = this.o.popupRetention ?? 'keep';
    if (mode === 'destroy') this.unmount();
    else if (mode === 'idle')
      this.timer = setTimeout(
        () => this.unmount(),
        this.o.retentionIdleMs ?? 10_000,
      );
  }
}

// ---- F08 / F09: virtual lists -------------------------------------------------

export interface TimeVirtualInput {
  total: number;
  slotHeight: number;
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
}
export function timeVirtualWindow(i: TimeVirtualInput): {
  start: number;
  end: number;
  rendered: number;
  offset: number;
  height: number;
} {
  const overscan = i.overscan ?? 6;
  const first = Math.floor(i.scrollTop / i.slotHeight);
  const visible = Math.ceil(i.viewportHeight / i.slotHeight);
  const start = Math.max(0, first - overscan);
  const end = Math.min(i.total, first + visible + overscan);
  return {
    start,
    end,
    rendered: end - start,
    offset: start * i.slotHeight,
    height: i.total * i.slotHeight,
  };
}
export function shouldVirtualizeTimeSlots(
  total: number,
  mode: 'auto' | boolean = 'auto',
  threshold = 200,
): boolean {
  return mode === 'auto' ? total > threshold : mode;
}
export function timeScrollOffsetFor(
  index: number,
  alignment: 'center' | 'start' | 'nearest',
  i: Pick<
    TimeVirtualInput,
    'slotHeight' | 'viewportHeight' | 'scrollTop' | 'total'
  >,
): number {
  const top = index * i.slotHeight;
  const max = Math.max(0, i.total * i.slotHeight - i.viewportHeight);
  let target = top;
  if (alignment === 'center')
    target = top - (i.viewportHeight - i.slotHeight) / 2;
  else if (alignment === 'nearest') {
    if (top < i.scrollTop) target = top;
    else if (top + i.slotHeight > i.scrollTop + i.viewportHeight)
      target = top + i.slotHeight - i.viewportHeight;
    else target = i.scrollTop;
  }
  return Math.min(max, Math.max(0, target));
}

// ---- F10: disabled-range index -----------------------------------------------

export class TimeDisabledIndex {
  private readonly merged: [number, number][];
  checks = 0;
  constructor(ranges: readonly (readonly [number, number])[]) {
    const sorted = ranges
      .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number])
      .sort((x, y) => x[0] - y[0]);
    this.merged = [];
    for (const r of sorted) {
      const last = this.merged[this.merged.length - 1];
      if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
      else this.merged.push([...r]);
    }
  }
  get rangeCount(): number {
    return this.merged.length;
  }
  /** O(log n) test; minutes after midnight. */
  isDisabled(minute: number): boolean {
    this.checks += 1;
    let lo = 0;
    let hi = this.merged.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const [a, b] = this.merged[mid]!;
      if (minute < a) hi = mid - 1;
      else if (minute > b) lo = mid + 1;
      else return true;
    }
    return false;
  }
}

// ---- F11: render counter ------------------------------------------------------

export class TimeRenderCounter {
  private readonly counts = new Map<string, number>();
  constructor(public enabled = true) {}
  hit(id: string): void {
    if (this.enabled) this.counts.set(id, (this.counts.get(id) ?? 0) + 1);
  }
  get(id: string): number {
    return this.counts.get(id) ?? 0;
  }
  snapshot(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }
  reset(): void {
    this.counts.clear();
  }
}

// ---- F12: memoized slot generation -------------------------------------------

export interface TimeSlotKey {
  step: number;
  minTime?: string;
  maxTime?: string;
  locale?: string;
  disabledRanges?: readonly (readonly [number, number])[];
}
export class TimeSlotMemo {
  generations = 0;
  private key = '';
  private slots: readonly number[] = [];
  get(k: TimeSlotKey): readonly number[] {
    const key = JSON.stringify([
      k.step,
      k.minTime,
      k.maxTime,
      k.locale,
      k.disabledRanges,
    ]);
    if (key === this.key) return this.slots;
    const toMin = (t: string | undefined, d: number) => {
      const m = /^(\d{2}):(\d{2})$/.exec(t ?? '');
      return m ? Number(m[1]) * 60 + Number(m[2]) : d;
    };
    const index = new TimeDisabledIndex(k.disabledRanges ?? []);
    const out: number[] = [];
    for (
      let m = toMin(k.minTime, 0);
      m <= toMin(k.maxTime, 1439);
      m += Math.max(1, k.step)
    )
      if (!index.isDisabled(m)) out.push(m);
    this.key = key;
    this.slots = out;
    this.generations += 1;
    return out;
  }
}

// ---- F13: input scheduler -----------------------------------------------------

export class TimeInputScheduler {
  parseCalls = 0;
  updates = 0;
  private pending: string | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(
    private readonly mode: 'frame' | 'debounce' | 'blur',
    private readonly debounceMs: number,
    private readonly parse: (text: string) => unknown,
    private readonly raf: (cb: () => void) => void = (cb) =>
      void setTimeout(cb, 16),
  ) {}
  type(text: string): void {
    if (this.mode === 'blur') {
      this.pending = text;
      return;
    }
    if (this.mode === 'debounce') {
      this.pending = text;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), this.debounceMs);
      return;
    }
    const scheduled = this.pending !== undefined;
    this.pending = text;
    if (!scheduled) this.raf(() => this.flush());
  }
  blur(): void {
    this.flush();
  }
  flush(): void {
    if (this.pending === undefined) return;
    const text = this.pending;
    this.pending = undefined;
    this.parseCalls += 1;
    this.parse(text);
    this.updates += 1;
  }
}

// ---- F14: layout batching -----------------------------------------------------

export class TimeLayoutBatcher {
  reflows = 0;
  private reads: (() => void)[] = [];
  private writes: (() => void)[] = [];
  measure(fn: () => void): void {
    this.reads.push(fn);
  }
  mutate(fn: () => void): void {
    this.writes.push(fn);
  }
  /** Runs every read before any write, so the whole batch costs at most one layout. */
  flush(): void {
    if (this.reads.length > 0) this.reflows += 1;
    this.reads.splice(0).forEach((f) => f());
    this.writes.splice(0).forEach((f) => f());
  }
}

// ---- F15: reserved width ------------------------------------------------------

export function timeReservedWidthCh(
  locale: string,
  hourCycle: 'h11' | 'h12' | 'h23' | 'h24' = 'h23',
  seconds = false,
): number {
  const cache = new TimeFormatterCache();
  let widest = 0;
  for (const m of [0, 9 * 60 + 8, 12 * 60 + 38, 23 * 60 + 59])
    widest = Math.max(
      widest,
      cache
        .get(locale, {
          hour: '2-digit',
          minute: '2-digit',
          ...(seconds ? { second: '2-digit' } : {}),
          hourCycle,
        })
        .format(Date.UTC(2024, 0, 1, 0, m)).length,
    );
  return widest + 2;
}

// ---- F16 / F17: SSR and hydration ---------------------------------------------

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export interface TimeStaticOptions {
  value?: string;
  locale?: string;
  timeZone?: string;
  id?: string;
  name?: string;
  defaultToNow?: boolean;
  showNowIndicator?: boolean;
}
/** Deterministic server markup: only the input, never the popup or the current time. */
export function renderTimeStatic(o: TimeStaticOptions): string {
  const id = o.id ?? 'war-time';
  const label = o.value
    ? /^\d{2}:\d{2}$/.test(o.value)
      ? new TimeFormatterCache().label(
          Number(o.value.slice(0, 2)) * 60 + Number(o.value.slice(3)),
          o.locale ?? 'en-US',
        )
      : o.value
    : '';
  return `<input id="${escape(id)}" type="text" role="combobox" aria-expanded="false" data-locale="${escape(o.locale ?? 'en-US')}"${o.timeZone ? ` data-time-zone="${escape(o.timeZone)}"` : ''} value="${escape(label)}">${o.name ? `<input type="hidden" name="${escape(o.name)}" value="${escape(o.value ?? '')}">` : ''}`;
}
/** What the client may show before hydration finishes: nothing that depends on the clock. */
export function timeHydrationSafeNow(
  hydrated: boolean,
  o: TimeStaticOptions,
  now: () => number,
): { value: string | undefined; indicator: boolean } {
  return {
    value:
      hydrated && o.defaultToNow
        ? new Date(now()).toISOString().slice(11, 16)
        : o.value,
    indicator: hydrated && o.showNowIndicator === true,
  };
}

export type TimeHydrateStrategy = 'eager' | 'visible' | 'interaction' | 'idle';
export class TimeHydrationScheduler {
  hydrated = false;
  chunkLoads = 0;
  constructor(
    private readonly strategy: TimeHydrateStrategy,
    private readonly onHydrated: () => void = () => undefined,
  ) {
    if (strategy === 'eager') this.run();
  }
  private run(): void {
    if (this.hydrated) return;
    this.chunkLoads += 1;
    this.hydrated = true;
    this.onHydrated();
  }
  signal(kind: 'visible' | 'interaction' | 'idle'): void {
    if (this.strategy === kind) this.run();
    else if (kind === 'interaction') this.run();
  }
}

// ---- F19: shared resources ----------------------------------------------------

export class TimeSharedResources {
  listeners = 0;
  overlayHosts = 0;
  private instances = new Set<object>();
  constructor(private readonly sharedOverlay = true) {}
  attach(instance: object): void {
    if (this.instances.has(instance)) return;
    this.instances.add(instance);
    if (this.instances.size === 1) this.listeners += 3;
    if (!this.sharedOverlay || this.instances.size === 1)
      this.overlayHosts += 1;
  }
  destroy(instance: object): void {
    if (!this.instances.delete(instance)) return;
    if (this.instances.size === 0) this.listeners -= 3;
    if (!this.sharedOverlay || this.instances.size === 0)
      this.overlayHosts -= 1;
  }
  get count(): number {
    return this.instances.size;
  }
}

// ---- F20: diagnostics ---------------------------------------------------------

export interface TimePerfDiagnostic {
  code: string;
  message: string;
  docs: string;
}
export class TimePerfDiagnostics {
  readonly seen = new Set<string>();
  readonly emitted: TimePerfDiagnostic[] = [];
  constructor(
    private readonly mode: 'warn' | 'off' = 'warn',
    private readonly dev = true,
    private readonly onDiagnostic: (d: TimePerfDiagnostic) => void = () =>
      undefined,
  ) {}
  inspect(o: {
    step?: number;
    virtualize?: boolean | 'auto';
    isTimeDisabled?: unknown;
    disabledRanges?: unknown;
    lazyPopup?: boolean;
    inputSyncMode?: string;
  }): void {
    if (this.mode === 'off' || !this.dev) return;
    const add = (code: string, message: string) => {
      if (this.seen.has(code)) return;
      this.seen.add(code);
      const d = {
        code,
        message,
        docs: `https://ui.warlockcode.com/time-picker/performance#${code}`,
      };
      this.emitted.push(d);
      this.onDiagnostic(d);
    };
    if ((o.step ?? 15) < 5 && o.virtualize === false)
      add(
        'no-virtualize',
        'A step under 5 minutes renders many slots; enable virtualize.',
      );
    if (
      typeof o.isTimeDisabled === 'function' &&
      o.disabledRanges === undefined
    )
      add(
        'callback-disabled',
        'isTimeDisabled runs per row; prefer disabledRanges.',
      );
    if (o.lazyPopup === false)
      add(
        'eager-popup',
        'lazyPopup is off; the popup is rendered before it is needed.',
      );
  }
}

// ---- F21: benchmarks ----------------------------------------------------------

export interface TimePickerBenchResult {
  schema: 'war-time-picker-bench/1';
  device: string;
  scenarios: {
    name: string;
    iterations: number;
    medianMs: number;
    p95Ms: number;
  }[];
}
export function runTimePickerBenchmark(
  scenarios: Readonly<Record<string, () => void>>,
  selected: readonly string[],
  iterations: number,
  now: () => number = () => performance.now(),
  device = 'reference',
): TimePickerBenchResult {
  return {
    schema: 'war-time-picker-bench/1',
    device,
    scenarios: selected.map((name) => {
      const samples: number[] = [];
      for (let i = 0; i < iterations; i++) {
        const t = now();
        scenarios[name]?.();
        samples.push(now() - t);
      }
      samples.sort((a, b) => a - b);
      return {
        name,
        iterations,
        medianMs: samples[Math.floor(samples.length / 2)] ?? 0,
        p95Ms:
          samples[
            Math.min(samples.length - 1, Math.floor(samples.length * 0.95))
          ] ?? 0,
      };
    }),
  };
}
