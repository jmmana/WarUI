/**
 * Performance, testing and reliability helpers for `war-back-to-top`.
 * Everything here is strictly local: nothing is sent anywhere and no network
 * calls are made.
 */

import { createManualClock, createSharedObservers } from '../../base/reliability-kit.js';


/** A clock the button reads time and schedules timers from; swap it to make tests deterministic. */
export interface WarBackToTopClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** The real clock. Reads globals at call time so fake-timer libraries keep working. */
export const systemBackToTopClock: WarBackToTopClock = {
  now: () => globalThis.performance?.now?.() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** A manual clock for deterministic tests and demos: time moves only when `tick(ms)` is called. */
export function createBackToTopFakeClock(start = 0): WarBackToTopClock & {
  tick(ms: number): void;
  readonly pending: number;
} {
  return createManualClock(start);
}

/** Default frame budget in milliseconds: one 60 Hz frame. A ceiling, not a target. */
export const DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS = 16;

/** Maximum number of entries kept in the local event and warning rings. */
export const BACK_TO_TOP_EVENT_LOG_LIMIT = 50;

/** Fixed-capacity ring buffer for recent events and warnings. */
export class BackToTopRingLog<T> {
  private items: T[] = [];
  constructor(private readonly capacity: number) {}
  push(item: T): void {
    this.items.push(item);
    if (this.items.length > this.capacity)
      this.items.splice(0, this.items.length - this.capacity);
  }
  clear(): void {
    this.items = [];
  }
  get entries(): readonly T[] {
    return [...this.items];
  }
}

const sharedObservers = createSharedObservers();

/** Observes container size through a single shared `ResizeObserver` across all `war-back-to-top` instances. */
export const observeBackToTopSize = sharedObservers.observeSize;

/** Observes visibility through a single shared `IntersectionObserver`; reports visible at once when unavailable. */
export const observeBackToTopVisibility = sharedObservers.observeVisibility;

/** Statistics for the shared resize and visibility observers. */
export const sharedBackToTopObserverStats = sharedObservers.stats;

export { BACK_TO_TOP_SAMPLING_METHODS, BACK_TO_TOP_RESIZE_MODES, type WarBackToTopSampling, type WarBackToTopResizeMode, type WarBackToTopHealth, type WarBackToTopPerf, type WarBackToTopErrorState, type WarBackToTopErrorDetail, type WarBackToTopLogEntry, type WarBackToTopFeatureState, type WarBackToTopFeature, type WarBackToTopSnapshot, type WarBackToTopDiagnostics, type WarBackToTopCountSummary, type WarBackToTopWindowResult } from './back-to-top-health-types.js';
export { getSharedBackToTopNumberFormat as sharedBackToTopNumberFormat, summariseBackToTopCount, windowBackToTopSections, isInvalidBackToTopValue } from './back-to-top-counts.js';
export { WAR_BACK_TO_TOP_TEST_IDS, type WarBackToTopTestPart, warBackToTopTestHooks, BACK_TO_TOP_ENGINE_NOTES, type WarBackToTopReferenceState, WAR_BACK_TO_TOP_REFERENCE_STATES, getSeededBackToTopReferenceStates as seededBackToTopReferenceStates } from './back-to-top-reference-states.js';
