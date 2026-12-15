import { css } from 'lit';
import { Messages } from '@warlockcode/warui-core';
import {
  nearestTooltipPoint,
  type WarTooltipChartPoint,
} from './tooltip-integration.js';
import type { TooltipFeatures } from './tooltip-features.js';
import type { WarTooltip } from './war-tooltip.js';
import { en as tooltipReliabilityEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-reliability';
import { registerMessages } from '../../base/messages.js';

registerMessages('tooltip-reliability', 'en', tooltipReliabilityEnglish);

/** Injectable time source: tests drive timers and frames by hand. */
export interface WarTooltipClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
  frame?(callback: () => void): unknown;
  cancelFrame?(handle: unknown): void;
}

export type WarTooltipFailureSource =
  'renderer' | 'template' | 'formatter' | 'loader' | 'handler';

export interface WarTooltipFailure {
  source: WarTooltipFailureSource;
  message: string;
  count: number;
  tripped: boolean;
}

export interface WarTooltipSummary {
  total: number;
  shown: number;
  hidden: number;
  invalid: number;
  method: 'none' | 'head' | 'stride' | 'extremes';
}

export interface WarTooltipDiagnostics {
  enabled: boolean;
  renders: number;
  updates: number;
  batches: number;
  coalesced: number;
  perf: {
    enabled: boolean;
    budget: number;
    lastMs: number;
    worstMs: number;
    overBudget: number;
  };
  resize: { observed: number; skipped: number; hiddenSkips: number };
  timings: { label: string; ms: number }[];
  warnings: string[];
  resources: { watchers: number; timers: number; frames: number };
}

export interface WarTooltipLogEntry {
  type: string;
  at: number;
  sequence: number;
}

export type WarTooltipDataState =
  'ready' | 'loading' | 'empty' | 'invalid' | 'partial';

export interface WarTooltipMetrics {
  instances: number;
  materialised: number;
  observersCreated: number;
  startupMs: number;
  perInstanceMs: number;
}

const productionBuild = (): boolean =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.NODE_ENV === 'production';

const env = { production: productionBuild() };
const instances = new Set<TooltipReliability>();
const stats = { observersCreated: 0, startupMs: 0, started: 0 };
const visibility = new Map<Document, () => void>();
const hubs = new Set<ObserverHub>();
let sharedHubs = new WeakMap<object, Map<string, ObserverHub>>();
const loaded = new Map<string, TooltipFeatures>();
const pending = new Map<string, Promise<TooltipFeatures>>();
const defaultLoaders = (): Map<string, () => Promise<TooltipFeatures>> =>
  new Map([
    ['extremes', () => import('./tooltip-features.js')],
    ['diagnostics', () => import('./tooltip-features.js')],
  ]);
let loaders = defaultLoaders();
const messages = new Messages();

/** Switches the production profile: no test hooks and no diagnostics panel. */
export function configureTooltipReliability(options: {
  production?: boolean;
}): void {
  if (options.production !== undefined) env.production = options.production;
}

/** Replaces the loader of a lazy feature (`extremes`, `diagnostics`), e.g. in tests. */
export function registerTooltipFeature(
  name: string,
  loader: () => Promise<TooltipFeatures>,
): void {
  loaders.set(name, loader);
  loaded.delete(name);
  pending.delete(name);
}

/** Clears every shared registry; call it in `afterEach`. */
export function resetTooltipReliability(): void {
  for (const [doc, listener] of visibility)
    doc.removeEventListener('visibilitychange', listener);
  visibility.clear();
  for (const hub of hubs) hub.disconnect();
  hubs.clear();
  sharedHubs = new WeakMap();
  instances.clear();
  loaded.clear();
  pending.clear();
  loaders = defaultLoaders();
  env.production = productionBuild();
  stats.observersCreated = stats.startupMs = stats.started = 0;
}

/** Cost counters shared by every tooltip on the page. */
export function tooltipMetrics(): WarTooltipMetrics {
  let materialised = 0;
  for (const item of instances) if (item.materialised) materialised++;
  return {
    instances: instances.size,
    materialised,
    observersCreated: stats.observersCreated,
    startupMs: stats.startupMs,
    perInstanceMs: stats.started ? stats.startupMs / stats.started : 0,
  };
}

type Entry = {
  target: Element;
  contentRect?: { width: number; height: number };
  isIntersecting?: boolean;
};
type Observation = {
  observe(element: Element): void;
  unobserve(element: Element): void;
  disconnect(): void;
};

/** One observer serving many elements, created on first use. */
class ObserverHub {
  #observer?: Observation;
  #callbacks = new Map<Element, Set<(entry: Entry) => void>>();

  constructor(
    private readonly view: Window & typeof globalThis,
    private readonly kind: 'resize' | 'intersect',
  ) {
    hubs.add(this);
  }

  watch(element: Element, callback: (entry: Entry) => void) {
    if (!this.#observer) {
      const Observer =
        this.kind === 'resize'
          ? this.view.ResizeObserver
          : this.view.IntersectionObserver;
      if (!Observer) return undefined;
      stats.observersCreated++;
      const run = (entries: Entry[]) => {
        for (const entry of entries)
          for (const call of [...(this.#callbacks.get(entry.target) ?? [])])
            call(entry);
      };
      this.#observer = new (
        Observer as unknown as new (
          callback: (entries: Entry[]) => void,
        ) => Observation
      )(run);
    }
    let set = this.#callbacks.get(element);
    if (!set) {
      set = new Set();
      this.#callbacks.set(element, set);
      this.#observer.observe(element);
    }
    set.add(callback);
    return () => {
      const own = this.#callbacks.get(element);
      if (!own?.delete(callback)) return;
      if (!own.size) {
        this.#callbacks.delete(element);
        this.#observer?.unobserve(element);
      }
      if (!this.#callbacks.size) this.disconnect();
    };
  }

  disconnect(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    this.#callbacks.clear();
  }
}

function hubFor(
  view: Window & typeof globalThis,
  kind: 'resize' | 'intersect',
  shared: boolean,
): ObserverHub {
  if (!shared) return new ObserverHub(view, kind);
  let byKind = sharedHubs.get(view);
  if (!byKind) sharedHubs.set(view, (byKind = new Map<string, ObserverHub>()));
  let hub = byKind.get(kind);
  if (!hub) byKind.set(kind, (hub = new ObserverHub(view, kind)));
  return hub;
}

const isPoint = (point: unknown): point is WarTooltipChartPoint => {
  const p = point as WarTooltipChartPoint | null;
  return (
    !!p &&
    typeof p === 'object' &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x >= 0 &&
    p.x <= 1 &&
    p.y >= 0 &&
    p.y <= 1
  );
};

function stride(
  points: readonly WarTooltipChartPoint[],
  max: number,
): WarTooltipChartPoint[] {
  if (max <= 1) return points.slice(0, max);
  const step = (points.length - 1) / (max - 1);
  return Array.from(
    { length: max },
    (_, index) => points[Math.round(index * step)]!,
  );
}

/** Nearest point in an x-sorted list, scanning only the neighbourhood of x. */
function windowedNearest(
  sorted: readonly WarTooltipChartPoint[],
  x: number,
  y: number,
  bounds: Pick<DOMRect, 'width' | 'height'>,
): WarTooltipChartPoint | undefined {
  const fraction = x / bounds.width;
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (sorted[mid]!.x < fraction) low = mid + 1;
    else high = mid;
  }
  let best: WarTooltipChartPoint | undefined;
  let distance = Infinity;
  const test = (index: number): boolean => {
    const point = sorted[index];
    if (!point) return false;
    if (Math.abs(point.x * bounds.width - x) >= distance) return false;
    const next = Math.hypot(
      point.x * bounds.width - x,
      point.y * bounds.height - y,
    );
    if (next < distance) {
      best = point;
      distance = next;
    }
    return true;
  };
  for (let left = low - 1, right = low; left >= 0 || right < sorted.length;) {
    const a = left >= 0 && test(left);
    const b = right < sorted.length && test(right);
    left = a ? left - 1 : -1;
    right = b ? right + 1 : sorted.length;
  }
  return best;
}

const positive = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : fallback;

const logLimit = 50;
const maxFailures = 3;

/** Per-instance reliability state: batching, large data, failures, hooks and diagnostics. */
export class TooltipReliability {
  paused = false;
  #renders = 0;
  #updates = 0;
  #batches = 0;
  #calls = 0;
  #flushed = 0;
  #renderStart = 0;
  #connectedAt: number | undefined;
  #lastMs = 0;
  #worstMs = 0;
  #overBudget = 0;
  #timings: { label: string; ms: number }[] = [];
  #jobs = new Map<string, () => void>();
  #frame: unknown;
  #patch: Record<string, unknown> = {};
  #timers = new Set<unknown>();
  #watchers = new Set<() => void>();
  #failures = new Map<WarTooltipFailureSource, WarTooltipFailure>();
  #good = new Map<WarTooltipFailureSource, string>();
  #featureState = new Map<string, 'loading' | 'ready' | 'failed'>();
  #needed = new Set<string>();
  #log: WarTooltipLogEntry[] = [];
  #sequence = 0;
  #points?: {
    raw: unknown;
    length: number;
    max: number;
    method: string;
    ready: boolean;
    windowing: boolean;
    shown: WarTooltipChartPoint[];
    sorted: WarTooltipChartPoint[];
    summary: WarTooltipSummary;
  };
  #materialised = false;
  #lastText: string | undefined;
  #resizeTarget: Element | undefined;
  #size = { width: -1, height: -1 };
  #compact = false;
  #resizes = 0;
  #resizeSkipped = 0;
  #hiddenSkips = 0;
  #hookIds = new WeakSet<Element>();
  #panel?: { element: HTMLElement; update(report: never): void };
  #connected = false;
  #ownClock?: WarTooltipClock | null;
  #merged?: Required<WarTooltipClock>;

  constructor(
    private readonly host: WarTooltip,
    private readonly translate: (
      key: string,
      values?: Record<string, string | number>,
    ) => string,
    private readonly text: () => string,
  ) {}

  // ---- clock, batching, performance ---------------------------------

  get clock(): Required<WarTooltipClock> {
    const own = this.host.clock;
    if (this.#merged && own === this.#ownClock) return this.#merged;
    const view = this.host.ownerDocument.defaultView;
    this.#ownClock = own;
    return (this.#merged = {
      now: own ? () => own.now() : () => Date.now(),
      setTimeout: own
        ? (callback, delay) => own.setTimeout(callback, delay)
        : (callback, delay) => setTimeout(callback, delay),
      clearTimeout: own
        ? (handle) => own.clearTimeout(handle)
        : (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
      frame: own?.frame
        ? (callback) => own.frame!(callback)
        : (callback) =>
            view?.requestAnimationFrame
              ? view.requestAnimationFrame(callback)
              : setTimeout(callback, 16),
      cancelFrame: own?.cancelFrame
        ? (handle) => own.cancelFrame!(handle)
        : (handle) =>
            view?.cancelAnimationFrame
              ? view.cancelAnimationFrame(handle as number)
              : clearTimeout(handle as ReturnType<typeof setTimeout>),
    });
  }

  #timer(): number {
    return this.host.clock ? this.clock.now() : performance.now();
  }

  get #hidden(): boolean {
    return this.host.ownerDocument.hidden === true;
  }

  /** Runs `job` once on the next frame; repeated calls with a key replace it. */
  schedule(key: string, job: () => void): void {
    this.#calls++;
    this.#jobs.set(key, job);
    this.#arm();
  }

  #arm(): void {
    if (this.#frame !== undefined || !this.#jobs.size) return;
    if (this.paused || this.#hidden || !this.#connected) return;
    this.#frame = this.clock.frame(() => {
      this.#frame = undefined;
      this.flush();
    });
  }

  flush(): void {
    if (this.paused || this.#hidden || !this.#jobs.size) return;
    const jobs = [...this.#jobs.values()];
    this.#jobs.clear();
    this.#batches++;
    this.#flushed += jobs.length;
    for (const job of jobs) {
      try {
        job();
      } catch (error) {
        this.fail('handler', error);
      }
    }
  }

  beginRender(): void {
    this.#renderStart = this.#timer();
  }

  endRender(): void {
    this.#renders++;
    const ms = this.#timer() - this.#renderStart;
    if (this.#connectedAt !== undefined) {
      stats.startupMs += this.#timer() - this.#connectedAt;
      stats.started++;
      this.#connectedAt = undefined;
    }
    if (!this.host.perf) return;
    this.#lastMs = ms;
    this.#worstMs = Math.max(this.#worstMs, ms);
    if (ms > positive(this.host.renderBudget, 16)) this.#overBudget++;
    this.#timings.push({ label: 'render', ms: Math.round(ms * 100) / 100 });
    if (this.#timings.length > logLimit) this.#timings.shift();
  }

  // ---- incremental updates --------------------------------------------

  /** Queues a patch of whitelisted properties; returns how many differ. */
  queue(patch: Record<string, unknown>): number {
    let changed = 0;
    for (const [key, value] of Object.entries(patch)) {
      const current =
        key in this.#patch
          ? this.#patch[key]
          : (this.host as unknown as Record<string, unknown>)[key];
      if (Object.is(current, value)) continue;
      this.#patch[key] = value;
      changed++;
    }
    if (changed) this.schedule('update', () => this.#apply());
    return changed;
  }

  #apply(): void {
    const patch = this.#patch;
    this.#patch = {};
    for (const [key, value] of Object.entries(patch)) {
      const target = this.host as unknown as Record<string, unknown>;
      if (!Object.is(target[key], value)) {
        target[key] = value;
        this.#updates++;
      }
    }
  }

  pause(): void {
    this.paused = true;
    if (this.#frame !== undefined) this.clock.cancelFrame(this.#frame);
    this.#frame = undefined;
    this.#clearTimers();
    this.setAttr(this.#content(), 'data-updated', null);
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.#arm();
  }

  visibilityChanged(): void {
    if (!this.#hidden) this.#arm();
  }

  get #reducedMotion(): boolean {
    return (
      this.host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      )?.matches === true
    );
  }

  #content(): Element | null {
    return this.host.renderRoot.querySelector('[data-content]');
  }

  /** Flashes the content part when its text really changed. */
  noteContent(text: string): void {
    const previous = this.#lastText;
    this.#lastText = text;
    if (previous === undefined || previous === text) return;
    const content = this.#content();
    if (!content || this.paused) return;
    if (
      !this.host.animateChanges ||
      this.#reducedMotion ||
      !this.host.getState().open
    ) {
      this.setAttr(content, 'data-updated', null);
      return;
    }
    this.setAttr(content, 'data-updated', '');
    const handle = this.clock.setTimeout(() => {
      this.#timers.delete(handle);
      this.setAttr(this.#content(), 'data-updated', null);
    }, 160);
    this.#timers.add(handle);
  }

  /** Writes an attribute only when its value would change. */
  setAttr(
    element: Element | null | undefined,
    name: string,
    value: string | null,
  ): void {
    if (!element) return;
    if (element.getAttribute(name) !== value) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
  }

  // ---- lifecycle ---------------------------------------------------------

  connected(): void {
    this.#connected = true;
    this.#connectedAt = this.#timer();
    instances.add(this);
    this.#materialised = !this.host.lazyParts;
    const doc = this.host.ownerDocument;
    if (!visibility.has(doc)) {
      const listener = () => {
        for (const item of instances)
          if (item.host.ownerDocument === doc) item.visibilityChanged();
      };
      visibility.set(doc, listener);
      doc.addEventListener('visibilitychange', listener);
    }
    if (!this.host.lazy) {
      this.#preload('extremes');
    }
  }

  #clearTimers(): void {
    for (const handle of this.#timers) this.clock.clearTimeout(handle);
    this.#timers.clear();
  }

  /** Puts focus back on the trigger when the focused tip is going away. */
  restoreFocus(): void {
    const doc = this.host.ownerDocument;
    const active = doc.activeElement;
    const target = this.host.getState().target;
    const inside =
      active !== null &&
      active !== target &&
      (this.host.contains(active) ||
        this.host.shadowRoot?.contains(active) === true);
    if (inside && target?.isConnected && !this.host.contains(target))
      target.focus({ preventScroll: true });
  }

  /** Releases every listener, timer, frame and observer owned by this instance. */
  release(): void {
    this.restoreFocus();
    this.#connected = false;
    instances.delete(this);
    const doc = this.host.ownerDocument;
    if (![...instances].some((item) => item.host.ownerDocument === doc)) {
      const listener = visibility.get(doc);
      if (listener) doc.removeEventListener('visibilitychange', listener);
      visibility.delete(doc);
    }
    if (this.#frame !== undefined) this.clock.cancelFrame(this.#frame);
    this.#frame = undefined;
    this.#jobs.clear();
    this.#patch = {};
    this.#clearTimers();
    for (const stop of this.#watchers) stop();
    this.#watchers.clear();
    this.#resizeTarget = undefined;
    this.#stopResize = this.#stopLazy = undefined;
    this.#size = { width: -1, height: -1 };
    this.#panel?.element.remove();
    this.#panel = undefined;
    this.#featureState.clear();
    this.#needed.clear();
    this.#connectedAt = undefined;
  }

  /** Drops caches so a destroyed tooltip holds no data. */
  dispose(): void {
    this.#points = undefined;
    this.#failures.clear();
    this.#good.clear();
    this.#log = [];
    this.#timings = [];
    this.#lastText = undefined;
    this.#materialised = false;
  }

  resources() {
    return {
      watchers: this.#watchers.size,
      timers: this.#timers.size,
      frames: this.#frame === undefined ? 0 : 1,
    };
  }

  #watch(
    kind: 'resize' | 'intersect',
    element: Element,
    callback: (entry: Entry) => void,
  ) {
    const view = this.host.ownerDocument.defaultView;
    if (!view) return undefined;
    const stop = hubFor(view, kind, this.host.sharedObservers).watch(
      element,
      callback,
    );
    if (!stop) return undefined;
    const wrapped = () => {
      this.#watchers.delete(wrapped);
      stop();
    };
    this.#watchers.add(wrapped);
    return wrapped;
  }

  // ---- lazy parts and resize -------------------------------------------

  get materialised(): boolean {
    return this.#materialised;
  }

  materialise(): void {
    if (this.#materialised) return;
    this.#materialised = true;
    this.host.requestUpdate();
  }

  #stopLazy?: () => void;

  #syncLazy(): void {
    if (this.#materialised || this.#stopLazy) return;
    if (this.host.getState().open) return this.materialise();
    this.#stopLazy = this.#watch('intersect', this.host, (entry) => {
      if (!entry.isIntersecting) return;
      this.#stopLazy?.();
      this.#stopLazy = undefined;
      this.materialise();
    });
    if (!this.#stopLazy) this.materialise();
  }

  #syncResize(): void {
    const mode = this.host.resizeMode;
    const target =
      mode === 'viewport'
        ? this.host.ownerDocument.documentElement
        : mode === 'container'
          ? this.host.parentElement
          : null;
    if (target === (this.#resizeTarget ?? null)) return;
    this.#stopResize?.();
    this.#stopResize = undefined;
    this.#resizeTarget = target ?? undefined;
    this.#size = { width: -1, height: -1 };
    if (!target) return;
    this.#stopResize = this.#watch('resize', target, (entry) => {
      const { width, height } = entry.contentRect ?? { width: 0, height: 0 };
      if (this.paused || this.#hidden || (width <= 0 && height <= 0)) {
        this.#hiddenSkips++;
        return;
      }
      if (width === this.#size.width && height === this.#size.height) {
        this.#resizeSkipped++;
        return;
      }
      this.#size = { width, height };
      this.#resizes++;
      this.schedule('resize', () => {
        const minimum = Number(this.host.minSize);
        this.#compact = minimum > 0 && width < minimum;
        this.#syncCompact();
        if (this.host.getState().open) this.host.refreshPosition();
      });
    });
  }

  #stopResize?: () => void;

  get compact(): boolean {
    return this.#compact;
  }

  #syncCompact(): void {
    this.setAttr(
      this.host.renderRoot.querySelector('[part~=tooltip]'),
      'data-compact',
      this.#compact ? '' : null,
    );
  }

  // ---- large data ----------------------------------------------------------

  /** Points actually used for lookups, after cleaning and sampling. */
  points(): readonly WarTooltipChartPoint[] {
    return this.#build().shown;
  }

  get summary(): WarTooltipSummary | null {
    return Array.isArray(this.host.chartPoints) && this.host.chartPoints.length
      ? this.#build().summary
      : null;
  }

  #build() {
    const raw: unknown = this.host.chartPoints;
    const list = Array.isArray(raw) ? (raw as readonly unknown[]) : [];
    const max = positive(this.host.maxPoints, 10000);
    const requested = ['head', 'stride', 'extremes'].includes(
      this.host.sampling,
    )
      ? this.host.sampling
      : 'stride';
    const features =
      requested === 'extremes' && list.length > max
        ? this.#feature('extremes', true)
        : undefined;
    const ready = !!features;
    const windowing = this.host.windowing === true;
    const cached = this.#points;
    if (
      cached &&
      cached.raw === raw &&
      cached.length === list.length &&
      cached.max === max &&
      cached.method === requested &&
      cached.ready === ready &&
      cached.windowing === windowing
    )
      return cached;
    const valid = list.filter(isPoint);
    let shown: WarTooltipChartPoint[] = valid;
    let method: WarTooltipSummary['method'] = 'none';
    if (valid.length > max) {
      method = requested === 'head' ? 'head' : 'stride';
      shown = requested === 'head' ? valid.slice(0, max) : stride(valid, max);
      if (requested === 'extremes' && features?.extremes) {
        method = 'extremes';
        shown = features.extremes(valid, max);
      }
    }
    const next = {
      raw,
      length: list.length,
      max,
      method: requested,
      ready,
      windowing,
      shown,
      sorted: windowing ? [...shown].sort((a, b) => a.x - b.x) : [],
      summary: {
        total: list.length,
        shown: shown.length,
        hidden: list.length - shown.length,
        invalid: list.length - valid.length,
        method,
      },
    };
    this.#points = next;
    return next;
  }

  nearest(x: number, y: number, bounds: Pick<DOMRect, 'width' | 'height'>) {
    const built = this.#build();
    return this.host.windowing
      ? windowedNearest(built.sorted, x, y, bounds)
      : nearestTooltipPoint(built.shown, x, y, bounds);
  }

  summaryText(): string {
    const summary = this.summary;
    return summary && summary.hidden > 0
      ? this.message('tooltipSummary', {
          shown: summary.shown,
          total: summary.total,
          hidden: summary.hidden,
          method: summary.method === 'none' ? 'filtering' : summary.method,
        })
      : '';
  }

  // ---- lazy features ------------------------------------------------------------

  #preload(name: string): void {
    this.#feature(name, false);
  }

  #feature(name: string, needed: boolean): TooltipFeatures | undefined {
    if (needed) this.#needed.add(name);
    const cached = loaded.get(name);
    if (cached) return cached;
    const state = this.#featureState.get(name);
    if (state === 'failed' || state === 'loading') return undefined;
    this.#featureState.set(name, 'loading');
    let promise = pending.get(name);
    if (!promise) {
      const loader = loaders.get(name);
      promise = loader
        ? loader()
        : Promise.reject(new Error(`No loader for ${name}`));
      pending.set(name, promise);
    }
    promise.then(
      (module) => {
        loaded.set(name, module);
        pending.delete(name);
        if (this.#connected) {
          this.#featureState.set(name, 'ready');
          this.host.requestUpdate();
        }
      },
      (error: unknown) => {
        pending.delete(name);
        if (!this.#connected) return;
        this.#featureState.set(name, 'failed');
        this.#timings.push({ label: `feature ${name} failed`, ms: 0 });
        this.host.requestUpdate();
        this.#emit('error', {
          source: 'feature',
          message: error instanceof Error ? error.message : String(error),
        });
      },
    );
    return undefined;
  }

  #emit(name: string, detail: unknown): void {
    this.host.dispatchEvent(
      new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
    );
  }

  get featureStatus(): string {
    for (const name of this.#needed)
      if (this.#featureState.get(name) === 'failed')
        return this.message('tooltipFeatureFailed');
    for (const name of this.#needed)
      if (this.#featureState.get(name) === 'loading')
        return this.message('tooltipFeatureLoading');
    return '';
  }

  // ---- failures -------------------------------------------------------------------

  /** Runs a custom callback; on failure reports it and keeps the last good result. */
  guard(
    source: WarTooltipFailureSource,
    run: () => string,
    fallback = '',
    keepLast = true,
  ): string {
    if (this.#failures.get(source)?.tripped)
      return keepLast ? (this.#good.get(source) ?? fallback) : fallback;
    try {
      const value = run();
      if (typeof value !== 'string')
        throw new TypeError('Result must be a string');
      this.#good.set(source, value);
      if (this.#failures.delete(source)) this.host.requestUpdate();
      return value;
    } catch (error) {
      this.fail(source, error);
      return keepLast ? (this.#good.get(source) ?? fallback) : fallback;
    }
  }

  fail(source: WarTooltipFailureSource, error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    const previous = this.#failures.get(source);
    const count = (previous?.count ?? 0) + 1;
    const tripped = count >= maxFailures;
    this.#failures.set(source, { source, message, count, tripped });
    if (previous?.message === message && previous.tripped === tripped) return;
    this.host.requestUpdate();
    this.#emit('error', { source, message, count, tripped });
  }

  get failure(): WarTooltipFailure | null {
    const first = this.#failures.values().next().value;
    return first ? { ...first } : null;
  }

  get hadFailures(): boolean {
    return (
      this.#failures.size > 0 ||
      [...this.#featureState.values()].includes('failed')
    );
  }

  /** Clears failures, trips and failed features so the next sync tries again. */
  reset(): void {
    this.#failures.clear();
    for (const [name, state] of this.#featureState)
      if (state === 'failed') this.#featureState.delete(name);
    this.#points = undefined;
    this.host.requestUpdate();
  }

  errorText(): string {
    return this.#failures.size && this.host.errorState !== 'silent'
      ? this.message('tooltipRenderFailed')
      : '';
  }

  // ---- data states ----------------------------------------------------------------------

  get dataState(): WarTooltipDataState {
    const host = this.host;
    if (host.loading) return 'loading';
    const value: unknown = host.value;
    const missing =
      value === null ||
      value === undefined ||
      (typeof value === 'number' && Number.isNaN(value));
    const min = host.valueMin;
    const max = host.valueMax;
    if (
      (host.pattern === 'chart' && !Array.isArray(host.chartPoints)) ||
      (!missing &&
        (typeof value !== 'number' ||
          !Number.isFinite(value) ||
          (typeof min === 'number' && value < min) ||
          (typeof max === 'number' && value > max)))
    )
      return 'invalid';
    const summary = this.summary;
    if (summary && summary.invalid > 0 && summary.shown > 0) return 'partial';
    return this.text() === '' ? 'empty' : 'ready';
  }

  /** True when a state message may open an otherwise empty tooltip. */
  hasStateContent(): boolean {
    const state = this.dataState;
    return (
      state === 'invalid' || (state === 'empty' && !!this.host.emptyMessage)
    );
  }

  /** Polite status text for non-ready states, the summary and lazy placeholders. */
  statusText(): string {
    const state = this.dataState;
    const parts = [
      this.featureStatus,
      state === 'invalid'
        ? this.host.invalid || this.message('tooltipInvalidData')
        : state === 'empty'
          ? this.host.emptyMessage
          : state === 'partial'
            ? this.message('tooltipPartialData')
            : '',
      this.summaryText(),
    ];
    return parts.filter(Boolean).join(' ');
  }

  // ---- locale ------------------------------------------------------------------------------

  locale(): string {
    return this.host.fixedLocale || this.host.locale || 'en';
  }

  message(key: string, values?: Record<string, string | number>): string {
    const fixed = this.host.fixedLocale;
    return fixed
      ? messages.format(key, fixed, values)
      : this.translate(key, values);
  }

  // ---- hooks and event log -----------------------------------------------------------------

  get hooks(): boolean {
    return this.host.testHooks !== false && !env.production;
  }

  record(name: string): void {
    if (!this.hooks) return;
    this.#log.push({
      type: `war-${name}`,
      at: this.clock.now(),
      sequence: ++this.#sequence,
    });
    if (this.#log.length > logLimit) this.#log.shift();
  }

  get eventLog(): WarTooltipLogEntry[] {
    return this.hooks ? this.#log.map((entry) => ({ ...entry })) : [];
  }

  #syncHooks(): void {
    const base = this.host.getAttribute('data-testid') || 'war-tooltip';
    const seen = new Set<string>();
    for (const element of this.host.renderRoot.querySelectorAll('[part]')) {
      const names = (element.getAttribute('part') ?? '')
        .split(/\s+/)
        .filter(Boolean);
      const name = names[names.length - 1];
      if (!name) continue;
      const id = `${base}-${name}`;
      if (this.hooks && !seen.has(id)) {
        seen.add(id);
        this.setAttr(element, 'data-testid', id);
        this.#hookIds.add(element);
      } else if (this.#hookIds.has(element)) {
        this.setAttr(element, 'data-testid', null);
        this.#hookIds.delete(element);
      }
    }
  }

  // ---- diagnostics ---------------------------------------------------------------------------------

  diagnostics(): WarTooltipDiagnostics {
    const enabled = !env.production;
    const warnings: string[] = [];
    const budget = positive(this.host.renderBudget, 16);
    if (this.#overBudget)
      warnings.push(
        `${this.#overBudget} render(s) exceeded the ${budget} ms budget`,
      );
    const failure = this.failure;
    if (failure) warnings.push(`${failure.source} failed: ${failure.message}`);
    for (const [name, state] of this.#featureState)
      if (state === 'failed') warnings.push(`feature ${name} failed to load`);
    const summary = this.summary;
    if (summary && summary.hidden > 0)
      warnings.push(
        `${summary.hidden} of ${summary.total} points summarised (${summary.method})`,
      );
    return {
      enabled,
      renders: this.#renders,
      updates: this.#updates,
      batches: this.#batches,
      coalesced: Math.max(0, this.#calls - this.#flushed),
      perf: {
        enabled: this.host.perf === true,
        budget,
        lastMs: this.#lastMs,
        worstMs: this.#worstMs,
        overBudget: this.#overBudget,
      },
      resize: {
        observed: this.#resizes,
        skipped: this.#resizeSkipped,
        hiddenSkips: this.#hiddenSkips,
      },
      timings: enabled ? this.#timings.map((entry) => ({ ...entry })) : [],
      warnings: enabled ? warnings : [],
      resources: this.resources(),
    };
  }

  clearLog(): void {
    this.#timings = [];
    this.#log = [];
    this.#overBudget = 0;
    this.#worstMs = 0;
    this.#syncPanel();
  }

  #syncPanel(): void {
    const wanted =
      this.host.diagnosticsPanel === true && !env.production && this.#connected;
    if (!wanted) {
      this.#panel?.element.remove();
      this.#panel = undefined;
      return;
    }
    const module = this.#feature('diagnostics', true);
    if (!module?.buildDiagnosticsPanel) return;
    if (!this.#panel) {
      this.#panel = module.buildDiagnosticsPanel(
        this.host.ownerDocument,
        {
          title: this.message('tooltipDiagnostics'),
          clear: this.message('tooltipDiagnosticsClear'),
          none: this.message('tooltipDiagnosticsNoWarnings'),
        },
        () => this.clearLog(),
      );
      (this.host.renderRoot as ParentNode).append(this.#panel.element);
    }
    const report = this.diagnostics();
    (this.#panel.update as (report: unknown) => void)({
      timings: report.timings,
      warnings: report.warnings,
    });
  }

  #requestedLocale = '';

  /** Called after every render. All writes are guarded to change only real differences. */
  synced(): void {
    const fixed = this.host.fixedLocale;
    if (fixed && fixed !== this.#requestedLocale) {
      this.#requestedLocale = fixed;
      void messages.load(fixed).then(
        () => this.#connected && this.host.requestUpdate(),
        () => undefined,
      );
    }
    this.#syncLazy();
    this.#syncResize();
    this.#syncCompact();
    this.#syncHooks();
    this.#syncPanel();
    const summary = this.summary;
    this.setAttr(
      this.host,
      'data-summarised',
      summary && summary.hidden > 0 ? '' : null,
    );
  }
}

/** Seeded generator so a failing order of reference states can be replayed. */
function mulberry(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WarTooltipReferenceState {
  id: string;
  label: string;
  props: Record<string, unknown>;
}

/** States a screenshot or accessibility suite should cover. */
export const tooltipReferenceStates: readonly WarTooltipReferenceState[] = [
  {
    id: 'default',
    label: 'Default',
    props: { content: 'Saves a copy you can restore later.' },
  },
  {
    id: 'titled',
    label: 'Title and shortcut',
    props: { content: 'Saves a copy.', title: 'Save', shortcut: 'Ctrl+S' },
  },
  {
    id: 'info',
    label: 'Information',
    props: { content: 'Autosave is on.', type: 'info' },
  },
  {
    id: 'error',
    label: 'Error type',
    props: { content: 'Saving failed.', type: 'error' },
  },
  { id: 'loading', label: 'Loading', props: { loading: true, skeleton: true } },
  {
    id: 'empty',
    label: 'Empty',
    props: { emptyMessage: 'No details yet. Choose another item.' },
  },
  {
    id: 'invalid',
    label: 'Invalid value',
    props: { value: Number.POSITIVE_INFINITY },
  },
  {
    id: 'dark',
    label: 'Dark',
    props: { content: 'Dark scheme.', theme: 'dark' },
  },
  {
    id: 'high-contrast',
    label: 'High contrast',
    props: { content: 'High contrast.', theme: 'high-contrast' },
  },
  {
    id: 'compact',
    label: 'Compact density',
    props: { content: 'Compact.', density: 'compact', size: 'small' },
  },
  {
    id: 'clamped',
    label: 'Clamped text',
    props: {
      content: 'A long explanation that needs more than one line to read.',
      maxLines: 1,
      showMore: true,
    },
  },
  {
    id: 'unstyled',
    label: 'Unstyled',
    props: { content: 'Behaviour only.', unstyled: true },
  },
];

/** The reference states in a repeatable order for a seed. Equal seeds give equal orders. */
export function tooltipReplay(seed: number): WarTooltipReferenceState[] {
  const random = mulberry(seed);
  const order = [...tooltipReferenceStates];
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other]!, order[index]!];
  }
  return order;
}

export const tooltipReliabilityStyles = css`
  [part~='tooltip'][data-compact] [part='image'],
  [part~='tooltip'][data-compact] [data-shortcut],
  [part~='tooltip'][data-compact] [part='icon'] {
    display: none;
  }
  [data-content][data-updated] {
    animation: war-tooltip-update var(--war-tooltip-update-duration, 160ms)
      ease-out;
  }
  @keyframes war-tooltip-update {
    from {
      opacity: 0.4;
    }
    to {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [data-content][data-updated] {
      animation: none;
    }
  }
  [part='diagnostics'] {
    font: 0.75rem/1.4 monospace;
    padding: 0.5rem;
    border: 1px dashed currentcolor;
  }
`;
