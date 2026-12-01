/**
 * WarCalendar per-breakpoint option overrides and breakpoint source
 * (CALE-A01-F10 and CALE-A01-F11, issue #241).
 *
 * Framework-free controller. It measures a width, maps it to a breakpoint
 * name, layers the options and emits the result. It does not render anything;
 * a calendar (or any host) applies `optionsresolved` to itself.
 *
 * Precedence (lowest to highest):
 *
 *   1. `defaults`            the option defaults of the consumer
 *   2. base options          `options` and non-pinned `setOptions()` calls
 *   3. breakpoint override   `responsive[<active breakpoint>]` (exact match)
 *   4. pinned runtime        `setOptions(options, { pinned: true })`
 *
 * Plain nested objects are deep-merged. Arrays, functions, DOM nodes and
 * primitives replace the lower layer. Unknown keys in an override log a
 * warning and are ignored; rendering continues.
 *
 * Breakpoints are minimum widths in CSS pixels. The active breakpoint is the
 * one with the largest minimum width that is <= the measured width (the
 * smallest one when the width is lower than every minimum).
 *
 * | option             | default       | notes                                          |
 * | ------------------ | ------------- | ---------------------------------------------- |
 * | breakpoints        | xs 0, sm 480, | minimum widths in CSS px                       |
 * |                    | md 768,       |                                                |
 * |                    | lg 1024,      |                                                |
 * |                    | xl 1280       |                                                |
 * | breakpointSource   | 'container'   | 'container' or 'viewport'                      |
 * | initialBreakpoint  | smallest      | used when no width can be measured (no window) |
 * | viewportWidth      | innerWidth    | hook for the viewport width (undefined = none) |
 *
 * Loop guard: if applying options changes the measured width and flips the
 * breakpoint, the controller re-evaluates at most 2 more times per trigger,
 * keeps the last applied breakpoint and logs a warning.
 */

export type BreakpointSource = 'container' | 'viewport';

/** Breakpoint name to minimum width in CSS pixels. */
export type BreakpointMap = Readonly<Record<string, number>>;

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends readonly unknown[]
      ? T[K]
      : T[K] extends object
        ? DeepPartial<T[K]>
        : T[K];
};

export type ResponsiveMap<O> = Readonly<Record<string, DeepPartial<O>>>;

export interface OptionsResolvedDetail<O> {
  readonly breakpoint: string;
  readonly options: Readonly<O>;
  /** Top-level option keys whose value differs from the previous resolution. */
  readonly changed: readonly string[];
}

export interface WarCalendarResponsiveEventMap<O> {
  optionsresolved: OptionsResolvedDetail<O>;
  breakpointchange: { from: string; to: string };
}

export interface WarCalendarResponsiveConfig<O extends object> {
  /** Complete option defaults. Their keys define the known option names. */
  defaults: O;
  /** Base options (layer 2). */
  options?: DeepPartial<O>;
  /** Per-breakpoint overrides (layer 3). */
  responsive?: ResponsiveMap<O>;
  breakpoints?: BreakpointMap;
  breakpointSource?: BreakpointSource;
  initialBreakpoint?: string;
  viewportWidth?: () => number | undefined;
}

export const defaultBreakpoints: BreakpointMap = Object.freeze({
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
});

const MAX_REEVALUATIONS = 2;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => isEqual(item, b[i]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => key in b && isEqual(a[key], b[key]))
    );
  }
  return false;
}

function changedKeys(a: object, b: object): string[] {
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...keys].filter((key) => !isEqual(left[key], right[key]));
}

/**
 * Returns a new object: `source` layered over `target`. Plain objects are
 * merged recursively; everything else replaces. `undefined` values are skipped.
 * Neither input is mutated.
 */
export function mergeOptions<T extends object>(
  target: T,
  source: object | undefined,
): T {
  const out: Record<string, unknown> = { ...target };
  if (!source) return out as T;
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined) continue;
    out[key] = isPlainObject(value)
      ? mergeOptions(isPlainObject(out[key]) ? out[key] : {}, value)
      : value;
  }
  return out as T;
}

/** defaults, then base, then breakpoint override, then pinned runtime options. */
export function resolveLayeredOptions<O extends object>(layers: {
  defaults: O;
  base?: DeepPartial<O>;
  override?: DeepPartial<O>;
  pinned?: DeepPartial<O>;
}): O {
  return mergeOptions(
    mergeOptions(mergeOptions(layers.defaults, layers.base), layers.override),
    layers.pinned,
  );
}

/** Maps a width to a breakpoint name. Throws for an empty breakpoint map. */
export function resolveBreakpoint(
  width: number,
  breakpoints: BreakpointMap,
): string {
  const sorted = Object.entries(breakpoints).sort((a, b) => a[1] - b[1]);
  const first = sorted[0];
  if (!first) throw new RangeError('WarCalendar: breakpoints must not be empty.');
  let name = first[0];
  for (const [candidate, min] of sorted) {
    if (min <= width) name = candidate;
  }
  return name;
}

function sanitize(
  defaults: unknown,
  override: Record<string, unknown>,
  path: string,
  report: (path: string) => void,
): Record<string, unknown> {
  const known = isPlainObject(defaults) ? defaults : {};
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(override)) {
    const at = path ? `${path}.${key}` : key;
    if (!Object.prototype.hasOwnProperty.call(known, key)) {
      report(at);
      continue;
    }
    const base = known[key];
    out[key] =
      isPlainObject(value) && isPlainObject(base)
        ? sanitize(base, value, at, report)
        : value;
  }
  return out;
}

export class WarCalendarResponsive<O extends object> {
  static readonly maxReevaluations = MAX_REEVALUATIONS;

  readonly el: HTMLElement;

  private readonly defaults: O;
  private readonly breakpoints: BreakpointMap;
  private readonly initial: string;
  private readonly viewportWidth: () => number | undefined;
  private base: DeepPartial<O>;
  private pinned: DeepPartial<O> = {};
  private map: Record<string, DeepPartial<O>> = {};
  private source: BreakpointSource;
  private current: string;
  private resolved: O;
  private started = false;
  private evaluating = false;
  private detach: (() => void) | undefined;
  private readonly listeners: {
    [K in keyof WarCalendarResponsiveEventMap<O>]: Set<
      (detail: WarCalendarResponsiveEventMap<O>[K]) => void
    >;
  } = { optionsresolved: new Set(), breakpointchange: new Set() };

  constructor(el: HTMLElement, config: WarCalendarResponsiveConfig<O>) {
    this.el = el;
    this.defaults = config.defaults;
    this.breakpoints = config.breakpoints ?? defaultBreakpoints;
    const smallest = resolveBreakpoint(-Infinity, this.breakpoints);
    this.initial =
      config.initialBreakpoint !== undefined &&
      config.initialBreakpoint in this.breakpoints
        ? config.initialBreakpoint
        : smallest;
    this.current = this.initial;
    this.source = config.breakpointSource ?? 'container';
    this.viewportWidth =
      config.viewportWidth ??
      (() => (typeof window === 'undefined' ? undefined : window.innerWidth));
    this.base = config.options ?? {};
    this.map = this.normalize(config.responsive ?? {});
    this.resolved = this.resolve();
  }

  /** The active breakpoint name. */
  get breakpoint(): string {
    return this.current;
  }

  get breakpointSource(): BreakpointSource {
    return this.source;
  }

  get responsive(): ResponsiveMap<O> {
    return this.map;
  }

  /** The options after layering defaults, base, override and pinned options. */
  get resolvedOptions(): Readonly<O> {
    return Object.freeze({ ...this.resolved });
  }

  /** Measures, resolves and emits for the first time, then keeps observing. */
  start(): void {
    if (this.started) return;
    this.started = true;
    this.attach();
    this.evaluate(true);
  }

  destroy(): void {
    this.detach?.();
    this.detach = undefined;
    this.started = false;
  }

  /** Re-measures now. Use after a change that the observers cannot see. */
  update(): void {
    if (this.started) this.evaluate(false);
  }

  /**
   * Merges options into the base layer, or into the pinned layer with
   * `{ pinned: true }`. Pinned options win over breakpoint overrides.
   */
  setOptions(
    options: DeepPartial<O>,
    settings: { pinned?: boolean } = {},
  ): void {
    if (settings.pinned) {
      this.pinned = mergeOptions(this.pinned, options);
    } else {
      this.base = mergeOptions(this.base, options);
    }
    this.refresh();
  }

  /** Removes top-level keys from the pinned layer. */
  unpin(...keys: (Extract<keyof O, string>)[]): void {
    const next: Record<string, unknown> = { ...this.pinned };
    for (const key of keys) delete next[key];
    this.pinned = next as DeepPartial<O>;
    this.refresh();
  }

  setResponsive(responsive: ResponsiveMap<O>): void {
    this.map = this.normalize(responsive);
    this.refresh();
  }

  /** Switches the measurement source and re-evaluates immediately. */
  setBreakpointSource(source: BreakpointSource): void {
    if (source === this.source) return;
    this.source = source;
    if (!this.started) return;
    this.detach?.();
    this.attach();
    this.evaluate(false);
  }

  on<K extends keyof WarCalendarResponsiveEventMap<O>>(
    type: K,
    listener: (detail: WarCalendarResponsiveEventMap<O>[K]) => void,
  ): () => void {
    this.listeners[type].add(listener);
    return () => {
      this.listeners[type].delete(listener);
    };
  }

  private emit<K extends keyof WarCalendarResponsiveEventMap<O>>(
    type: K,
    detail: WarCalendarResponsiveEventMap<O>[K],
  ): void {
    const set = this.listeners[type] as Set<
      (detail: WarCalendarResponsiveEventMap<O>[K]) => void
    >;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private normalize(input: ResponsiveMap<O>): Record<string, DeepPartial<O>> {
    const out: Record<string, DeepPartial<O>> = {};
    for (const [name, override] of Object.entries(input)) {
      if (!(name in this.breakpoints)) {
        console.warn(
          `WarCalendar: responsive map has unknown breakpoint "${name}"; it will never apply.`,
        );
      }
      if (!isPlainObject(override)) {
        console.warn(
          `WarCalendar: responsive["${name}"] must be an object; ignored.`,
        );
        continue;
      }
      out[name] = sanitize(this.defaults, override, '', (path) =>
        console.warn(
          `WarCalendar: responsive["${name}"] has unknown option "${path}"; ignored.`,
        ),
      ) as DeepPartial<O>;
    }
    return out;
  }

  private resolve(): O {
    return resolveLayeredOptions({
      defaults: this.defaults,
      base: this.base,
      override: this.map[this.current],
      pinned: this.pinned,
    });
  }

  private measure(): number | undefined {
    if (this.source === 'viewport') return this.viewportWidth();
    if (!this.el.isConnected) return undefined;
    return this.el.getBoundingClientRect().width;
  }

  private breakpointFor(width: number | undefined): string {
    return width === undefined || Number.isNaN(width)
      ? this.initial
      : resolveBreakpoint(width, this.breakpoints);
  }

  private attach(): void {
    if (this.source === 'viewport') {
      if (typeof window === 'undefined') return;
      const onResize = () => this.update();
      window.addEventListener('resize', onResize);
      this.detach = () => window.removeEventListener('resize', onResize);
    } else if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => this.update());
      observer.observe(this.el);
      this.detach = () => observer.disconnect();
    } else {
      this.detach = undefined;
    }
  }

  private evaluate(first: boolean): void {
    if (this.evaluating) return;
    this.evaluating = true;
    try {
      let next = this.breakpointFor(this.measure());
      let pending = first || next !== this.current;
      let passes = 0;
      while (pending) {
        const from = this.current;
        this.current = next;
        passes += 1;
        this.commit(from, first && passes === 1);
        next = this.breakpointFor(this.measure());
        pending = next !== this.current;
        if (pending && passes > MAX_REEVALUATIONS) {
          console.warn(
            `WarCalendar: breakpoint oscillation detected; kept "${this.current}" after ${MAX_REEVALUATIONS} re-evaluations.`,
          );
          break;
        }
      }
    } finally {
      this.evaluating = false;
    }
  }

  private commit(from: string, silent: boolean): void {
    const next = this.resolve();
    const changed = changedKeys(this.resolved, next);
    this.resolved = next;
    if (!silent && from !== this.current) {
      this.emit('breakpointchange', { from, to: this.current });
    }
    this.emit('optionsresolved', {
      breakpoint: this.current,
      options: this.resolvedOptions,
      changed,
    });
  }

  private refresh(): void {
    if (!this.started) {
      this.resolved = this.resolve();
      return;
    }
    const next = this.resolve();
    const changed = changedKeys(this.resolved, next);
    this.resolved = next;
    if (changed.length > 0) {
      this.emit('optionsresolved', {
        breakpoint: this.current,
        options: this.resolvedOptions,
        changed,
      });
    }
    this.evaluate(false);
  }
}