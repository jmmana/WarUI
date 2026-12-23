import type { CopyButtonHost } from './copy-button-host.js';
import {
  type WarCopyClock,
  SYSTEM_CLOCK,
  type WarCopyPerfMetrics,
  type WarCopyDataSummary,
  type WarCopyErrorBoundaryState,
  type WarCopyDataState,
  validateCopyInput,
  type WarCopyEventLogEntry,
  type WarCopyUpdatePatch,
} from './copy-reliability.js';
import { applyFocusRestore } from './copy-host-events.js';
import { applyFeedbackClear } from './copy-feedback-state.js';

/** Releases the timers and listeners of the button. */
export function handleDestroy(host: CopyButtonHost): void {
  applyFocusRestore(host);
  getActiveClock(host).clearTimeout(host.announceTimer!);
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
  host.announceTimer = undefined;
  host.nameTipTimer = undefined;
  host.stopWatching?.();
  host.stopAdorning?.();
  host.stopResizeWatch?.();
  host.stopIntersectionWatch?.();
  host.stopWatching =
    host.stopAdorning =
    host.stopResizeWatch =
    host.stopIntersectionWatch =
      undefined;
  host.resources.disposeAll();
  applyFeedbackClear(host);
  host.controller?.abort();
  host.controller = undefined;
  host.queuedPatch = undefined;
  host.lazyManager.reset();
  host.eventHistory.clear();
}
/** Computes activeClock for WarCopyButton. */
export function getActiveClock(host: CopyButtonHost): WarCopyClock {
  return host.clock ?? SYSTEM_CLOCK;
}
/** Computes perf for WarCopyButton. */
export function getPerf(host: CopyButtonHost): WarCopyPerfMetrics {
  return host.perfTracker.snapshot(host.renderBudget);
}
/** Computes dataSummary for WarCopyButton. */
export function getDataSummary(
  host: CopyButtonHost,
): WarCopyDataSummary | undefined {
  return host.lastDataSummary;
}
/** Computes errorState for WarCopyButton. */
export function getErrorState(host: CopyButtonHost): WarCopyErrorBoundaryState {
  return { ...host.boundaryError };
}
/** Computes dataState for WarCopyButton. */
export function getDataState(host: CopyButtonHost): WarCopyDataState {
  if (host.loading || host.working) return 'loading';
  if (host.invalid) return 'invalid';
  const check = validateCopyInput(host.value);
  if (!check.valid) return 'invalid';
  if (host.partial) return 'partial';
  const hasAltSource = Boolean(
    host.for ||
    host.getValue ||
    host.url ||
    host.currentUrl ||
    host.copySelection ||
    host.html ||
    host.image ||
    (host.values && host.values.length > 0) ||
    (host.rows && host.rows.length > 0),
  );
  if (check.empty && !hasAltSource) return 'empty';
  return 'ready';
}
/** Computes activeResources for WarCopyButton. */
export function getActiveResources(host: CopyButtonHost): number {
  return host.resources.count;
}
/** Computes eventLog for WarCopyButton. */
export function getEventLog(
  host: CopyButtonHost,
): readonly WarCopyEventLogEntry[] {
  return host.testHooks ? host.eventHistory.list() : [];
}
/** Empties the diagnostics event log. */
export function applyEventLogClear(host: CopyButtonHost): void {
  host.eventHistory.clear();
}
/** Executes applyUpdate for WarCopyButton. */
export function applyUpdate(
  host: CopyButtonHost,
  patch: WarCopyUpdatePatch,
): void {
  if (host.paused) {
    host.queuedPatch = { ...host.queuedPatch, ...patch };
    return;
  }
  host.perfTracker.recordBatch();
  if (patch.value !== undefined) host.value = patch.value;
  if (patch.label !== undefined) host.label = patch.label;
  if (patch.hint !== undefined) host.hint = patch.hint;
  if (patch.values !== undefined) host.values = patch.values;
  if (patch.rows !== undefined) host.rows = patch.rows;
  if (patch.loading !== undefined) host.loading = patch.loading;
  if (patch.invalid !== undefined) host.invalid = patch.invalid;
  if (patch.partial !== undefined) host.partial = patch.partial;
}
/** Pauses the timers of the button. */
export function applyPause(host: CopyButtonHost): void {
  host.paused = true;
  getActiveClock(host).clearTimeout(host.feedbackTimer!);
  host.feedbackTimer = undefined;
}
/** Resumes the timers of the button. */
export function applyResume(host: CopyButtonHost): void {
  host.paused = false;
  if (host.queuedPatch) {
    const pending = host.queuedPatch;
    host.queuedPatch = undefined;
    host.applyUpdate(pending);
  }
}
