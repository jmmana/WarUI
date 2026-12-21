import { TimeFormatterCache } from './time-perf-caches.js';

// ---- F16 / F17: SSR and hydration ---------------------------------------------

/** Escapes the characters that are unsafe inside an HTML attribute. */
const formatEscapedHtml = (s: string) =>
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
  return `<input id="${formatEscapedHtml(id)}" type="text" role="combobox" aria-expanded="false" data-locale="${formatEscapedHtml(o.locale ?? 'en-US')}"${o.timeZone ? ` data-time-zone="${formatEscapedHtml(o.timeZone)}"` : ''} value="${formatEscapedHtml(label)}">${o.name ? `<input type="hidden" name="${formatEscapedHtml(o.name)}" value="${formatEscapedHtml(o.value ?? '')}">` : ''}`;
}

/** What the client may show before hydration finishes: nothing that depends on the clock. */
export function getTimeHydrationSafeNow(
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
    if (strategy === 'eager') this.loadHydration();
  }
  private loadHydration(): void {
    if (this.hydrated) return;
    this.chunkLoads += 1;
    this.hydrated = true;
    this.onHydrated();
  }
  signal(kind: 'visible' | 'interaction' | 'idle'): void {
    if (this.strategy === kind) this.loadHydration();
    else if (kind === 'interaction') this.loadHydration();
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

/** Times each selected scenario and returns the benchmark report. */
export function measureTimePickerBenchmark(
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
