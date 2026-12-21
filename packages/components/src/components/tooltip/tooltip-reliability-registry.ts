import { registerMessages } from '../../base/messages.js';
import { en as tooltipReliabilityEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-reliability';
import type { TooltipFeatures } from './tooltip-features.js';
import { Messages } from '@warlockcode/warui-core';
import { TooltipReliability } from './tooltip-reliability.js';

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


const isProductionBuild = (): boolean =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.NODE_ENV === 'production';


export const env = { production: isProductionBuild() };

export const instances = new Set<TooltipReliability>();

export const stats = { observersCreated: 0, startupMs: 0, started: 0 };

export const visibility = new Map<Document, () => void>();

const hubs = new Set<ObserverHub>();

let sharedHubs = new WeakMap<object, Map<string, ObserverHub>>();

export const loaded = new Map<string, TooltipFeatures>();

export const pending = new Map<string, Promise<TooltipFeatures>>();

const createDefaultLoaders = (): Map<string, () => Promise<TooltipFeatures>> =>
  new Map([
    ['extremes', () => import('./tooltip-features.js')],
    ['diagnostics', () => import('./tooltip-features.js')],
  ]);

export let loaders = createDefaultLoaders();

export const messages = new Messages();


/** Switches the production profile: no test hooks and no diagnostics panel. */
export function setTooltipReliability(options: {
  production?: boolean;
}): void {
  if (options.production !== undefined) env.production = options.production;
}


/** Replaces the loader of a lazy feature (`extremes`, `diagnostics`), e.g. in tests. */
export function setTooltipFeature(
  name: string,
  loader: () => Promise<TooltipFeatures>,
): void {
  loaders.set(name, loader);
  loaded.delete(name);
  pending.delete(name);
}


/** Clears every shared registry; call it in `afterEach`. */
export function applyTooltipReliabilityReset(): void {
  for (const [doc, listener] of visibility)
    doc.removeEventListener('visibilitychange', listener);
  visibility.clear();
  for (const hub of hubs) hub.disconnect();
  hubs.clear();
  sharedHubs = new WeakMap();
  instances.clear();
  loaded.clear();
  pending.clear();
  loaders = createDefaultLoaders();
  env.production = isProductionBuild();
  stats.observersCreated = stats.startupMs = stats.started = 0;
}


/** Cost counters shared by every tooltip on the page. */
export function getTooltipMetrics(): WarTooltipMetrics {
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


export type Entry = {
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
/** Returns the observer hub of a window and kind, shared per window when `shared` is set. */
export function getHub(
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
/** Parses a value into a whole number of at least 1, or the fallback. */
export const parsePositiveInteger = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : fallback;


export const LOG_LIMIT = 50;

export const MAX_FAILURES = 3;
