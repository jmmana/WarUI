import { observeEmptyStateVisibility, type WarEmptyStateEventName, type WarEmptyStatePerf } from './reliability.js';
import type * as Resize from './features/resize.js';
import type { EmptyStateHost } from './empty-state-host.js';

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

/** Restarts the compact layout observer of the host. */
export function handleResizeConnect(host: EmptyStateHost): void {
  host.stopResize?.();
  host.stopResize = undefined;
  host.compact = false;
  host.feature<typeof Resize>('resize')?.handleCompactResize(host);
}
