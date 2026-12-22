import { type WarTooltipFailureSource, type WarTooltipFailure, type WarTooltipLogEntry, type WarTooltipClock } from './tooltip-reliability-registry.js';
import type { WarTooltip } from './war-tooltip.js';
import type { TooltipReliability } from './tooltip-reliability.js';

/** The private constructor members that moved functions need from the reliability state. */
export interface ReliabilityProtected {
  host: WarTooltip;
  translate: (key: string, values?: Record<string, string | number>) => string;
  text: () => string;
}

/** The reliability state as moved functions see it: public members plus the private ones they need. */
export type ReliabilityHost = Pick<TooltipReliability, keyof TooltipReliability> & ReliabilityProtected;


/** Holds the private state of one TooltipReliability instance. */
export class TooltipReliabilityInternals {
  renders = 0;
  updates = 0;
  batches = 0;
  calls = 0;
  flushed = 0;
  renderStart = 0;
  connectedAt: number | undefined;
  lastMs = 0;
  worstMs = 0;
  overBudget = 0;
  timings: { label: string; ms: number }[] = [];
  jobs = new Map<string, () => void>();
  frame: unknown;
  patch: Record<string, unknown> = {};
  timers = new Set<unknown>();
  watchers = new Set<() => void>();
  failures = new Map<WarTooltipFailureSource, WarTooltipFailure>();
  good = new Map<WarTooltipFailureSource, string>();
  featureState = new Map<string, 'loading' | 'ready' | 'failed'>();
  needed = new Set<string>();
  log: WarTooltipLogEntry[] = [];
  sequence = 0;
  materialised = false;
  lastText: string | undefined;
  resizeTarget: Element | undefined;
  size = { width: -1, height: -1 };
  compact = false;
  resizes = 0;
  resizeSkipped = 0;
  hiddenSkips = 0;
  hookIds = new WeakSet<Element>();
  panel?: { element: HTMLElement; update(report: never): void };
  connected = false;
  ownClock?: WarTooltipClock | null;
  merged?: Required<WarTooltipClock>;
  stopLazy?: () => void;
  stopResize?: () => void;
  requestedLocale = '';
}

const INTERNALS = new WeakMap<object, TooltipReliabilityInternals>();

/** Returns the private state record of an element, creating it on first use. @exception default-path */
export function getReliabilityInternals(host: object): TooltipReliabilityInternals {
  let record = INTERNALS.get(host);
  if (!record) {
    record = new TooltipReliabilityInternals();
    INTERNALS.set(host, record);
  }
  return record;
}

/** Narrows the reliability state to the view moved functions use. @exception default-path */
export function getReliabilityHost(instance: object): ReliabilityHost {
  return instance as unknown as ReliabilityHost;
}
