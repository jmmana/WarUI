import { clamp } from '../../base/variants.js';
import { observeEmptyStateSize, observeEmptyStateVisibility, type WarEmptyStateEventName, type WarEmptyStatePerf } from './reliability.js';
import type { EmptyStateHost } from './empty-state-host.js';
import type { WarEmptyState } from './war-empty-state.js';

/** Executes diagnostics for WarEmptyState. */
export function diagnostics(host: EmptyStateHost) {
  if (!host.testHooks && host.renderBudget === undefined) return undefined;
  return { perf: host.perf, state: host.getState(), events: host.eventLog };
}

/** Computes perf for WarEmptyState. */
export function perf(host: EmptyStateHost): WarEmptyStatePerf | undefined {
  return host.renderBudget === undefined || !host.latestPerf
    ? undefined
    : { ...host.latestPerf };
}

/** Computes eventLog for WarEmptyState. */
export function eventLog(host: EmptyStateHost): readonly WarEmptyStateEventName[] {
  return host.testHooks ? host.recordedEvents.slice() : [];
}

/** Executes getState for WarEmptyState. */
export function getState(host: EmptyStateHost) {
  if (!host.testHooks) return undefined;
  return {
    visible: host.canRender,
    state: host.dataState ?? (host.canRender ? 'empty' : 'hidden'),
    type: host.type,
    loading: host.dataState === 'loading',
    skeleton: host.showSkeleton,
    dismissed: host.dismissed,
    undoActive: host.undoActive,
    remaining: host.remaining,
    mediaOpen: host.mediaOpen,
    compact: host.compact,
    artReady: host.readyArt,
    paused: host.paused,
    error: host.errorState,
  };
}

/** Executes recordEvent for WarEmptyState. */
export function recordEvent(host: EmptyStateHost, event: WarEmptyStateEventName): void {
  if (!host.testHooks) return;
  if (host.recordedEvents.length === 32) host.recordedEvents.shift();
  host.recordedEvents.push(event);
}

/** Executes connectVisibility for WarEmptyState. */
export function connectVisibility(host: EmptyStateHost): void {
  host.stopVisibility?.();
  host.stopVisibility = undefined;
  host.readyArt = true;
  if (!host.lazyParts || !host.isConnected) return;
  host.stopVisibility = observeEmptyStateVisibility(host, (entry) => {
    if (!entry.isIntersecting) return;
    host.readyArt = true;
    host.stopVisibility?.();
    host.stopVisibility = undefined;
  });
  host.readyArt = !host.stopVisibility;
}

/** Executes connectResize for WarEmptyState. */
export function connectResize(host: EmptyStateHost): void {
  host.stopResize?.();
  host.stopResize = undefined;
  host.compact = false;
  if (host.resizeMode !== 'compact' || !host.isConnected) return;
  const threshold = clamp(host.minSize ?? 320, 1, 2000, 320);
  host.stopResize = observeEmptyStateSize(host, (entry) => {
    if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
      host.compact = entry.contentRect.width < threshold;
    }
  });
}
