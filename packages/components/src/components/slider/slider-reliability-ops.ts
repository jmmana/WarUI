import { handleEnqueueAnnouncement } from './slider-announce.js';
import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { formatExternalValue } from './slider-value.js';
import { getEffectiveReducedMotion } from './slider-modes.js';
import { nothing } from 'lit';
import type { WarSliderEventLogEntry, WarSliderIncrementalPatch, WarSliderSamplingMethod } from './slider-reliability.js';
import type { WarSliderErrorDetail, WarSliderPauseDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { syncReconcileFromRaw } from './slider-change.js';
import { getCurrentTime } from './slider-clock.js';

/** Computes the effectiveAnimate value for the slider. */
export function getEffectiveAnimate(host: SliderHost): boolean {
  return host.animateChanges !== false && !getEffectiveReducedMotion(host);
}

/** Computes the effectiveTestHooks value for the slider. */
export function getEffectiveTestHooks(host: SliderHost): boolean {
  return (host.constructor as unknown as { testHooksEnabled: boolean }).testHooksEnabled && host.testHooks !== false;
}

/** Computes the effectiveSamplingMethod value for the slider. */
export function getEffectiveSamplingMethod(host: SliderHost): WarSliderSamplingMethod {
  if (
    host.sampling === 'uniform' ||
    host.sampling === 'aggregate' ||
    host.sampling === 'min-max' ||
    host.sampling === 'none'
  ) {
    return host.sampling;
  }
  return 'auto';
}

/** Executes tid for the slider. */
export function getTestId(host: SliderHost, partName: string): string | typeof nothing {
  if (!getEffectiveTestHooks(host)) return nothing;
  const hostTid = host.getAttribute('data-testid')?.trim();
  return hostTid ? `${hostTid}-${partName}` : `war-slider-${partName}`;
}

/** Computes the eventLog value for the slider. */
export function getEventLog(host: SliderHost): readonly WarSliderEventLogEntry[] {
  if (!getEffectiveTestHooks(host)) return [];
  return host.eventLogEntries.slice();
}

/** Executes clearEventLog for the slider. */
export function handleClearEventLog(host: SliderHost): void {
  host.eventLogEntries = [];
  host.diagnosticsNonce += 1;
}

/** Executes recordDiagnosticWarning for the slider. */
export function updateDiagnosticWarning(host: SliderHost, warning: string): void {
  if (!warning) return;
  host.diagnosticWarnings.push(warning);
  if (host.diagnosticWarnings.length > 50) {
    host.diagnosticWarnings.shift();
  }
}

/** Executes captureBoundaryError for the slider. */
export function handleCaptureBoundaryError(host: SliderHost, source: 'renderer' | 'adapter' | 'formatter' | 'handler', err: unknown,): void {
  const message =
    err instanceof Error && err.message
      ? err.message
      : host.getMessage('sliderErrorBoundary');
  const attempts = (host.boundaryErrorState?.attempts ?? 0) + 1;
  host.boundaryErrorState = {
    source,
    message,
    attempts,
    timestamp: getCurrentTime(host),
    recovered: false,
  };
  host.lastFailedSource = source;
  host.errorState = true;
  updateDiagnosticWarning(host, `[${source}] ${message}`);
  syncHostAttrs(host);
  host.dispatchEvent(
    new CustomEvent<WarSliderErrorDetail>('war-slider-error', {
      detail: {
        source,
        message,
        error: err,
        value: host.getValue(),
        rawValue: host.internalRaw,
        attempts,
        recoverable: true,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 'error', message);
  }
}

/** Executes clearBoundaryError for the slider. */
export function handleClearBoundaryError(host: SliderHost): void {
  if (host.boundaryErrorState) {
    host.boundaryErrorState = null;
  }
  host.errorState = false;
  host.lastFailedSource = null;
  syncHostAttrs(host);
}

/** Applies the range, step, histogram, marks and stops of a patch; true when anything changed. */
function applyStructuralPatch(host: SliderHost, normalizedPatch: WarSliderIncrementalPatch): boolean {
  let isChanged = false;
  if (normalizedPatch.min !== undefined && normalizedPatch.min !== host.min) {
    host.min = normalizedPatch.min;
    isChanged = true;
  }
  if (normalizedPatch.max !== undefined && normalizedPatch.max !== host.max) {
    host.max = normalizedPatch.max;
    isChanged = true;
  }
  if (normalizedPatch.step !== undefined && normalizedPatch.step !== host.step) {
    host.step = normalizedPatch.step;
    isChanged = true;
  }
  if (normalizedPatch.histogram !== undefined && normalizedPatch.histogram !== host.histogram) {
    host.histogram = normalizedPatch.histogram;
    isChanged = true;
  }
  if (normalizedPatch.marks !== undefined && normalizedPatch.marks !== host.marks) {
    host.marks = normalizedPatch.marks;
    isChanged = true;
  }
  if (normalizedPatch.stops !== undefined && normalizedPatch.stops !== host.stops) {
    host.stops = normalizedPatch.stops;
    isChanged = true;
  }
  return isChanged;
}

/** Executes applyIncrementalUpdate for the slider. */
export function applyIncrementalUpdate(host: SliderHost, patch: WarSliderIncrementalPatch | number | string | Date,): boolean {
  const normalizedPatch: WarSliderIncrementalPatch =
    typeof patch === 'object' && patch !== null && !(patch instanceof Date)
      ? patch
      : { value: patch };

  const isHidden =
    typeof document !== 'undefined' && document.hidden === true;
  if (host.paused || isHidden) {
    host.pendingIncrementalPatch = {
      ...host.pendingIncrementalPatch,
      ...normalizedPatch,
    };
    return false;
  }

  let isChanged = applyStructuralPatch(host, normalizedPatch);
  if (normalizedPatch.value !== undefined) {
    const parsed = host.parseExternalInput(normalizedPatch.value);
    if (parsed !== null && parsed.raw !== host.internalRaw) {
      host.hasExplicitValue = true;
      host.valueKind = parsed.kind;
      syncReconcileFromRaw(host, parsed.raw, false);
      host.value = formatExternalValue(host, host.internalRaw);
      host.lastGoodRawValue = host.internalRaw;
      host.lastGoodExternalValue = host.getValue();
      syncFormValue(host);
      syncValidity(host);
      syncHostAttrs(host);
      isChanged = true;
    }
  }
  if (!isChanged) {
    host.skippedNoopUpdates += 1;
    return false;
  }
  host.incrementalUpdateCount += 1;
  host.requestUpdate();
  return true;
}

/** Executes pause for the slider. */
export function setPausedState(host: SliderHost, paused = true): boolean {
  const next = Boolean(paused);
  const prev = host.paused;
  host.paused = next;
  syncHostAttrs(host);
  if (prev !== next) {
    host.dispatchEvent(
      new CustomEvent<WarSliderPauseDetail>('war-slider-pause-change', {
        detail: {
          paused: next,
          pendingCount:
            (host.pendingIncrementalPatch ? 1 : 0) +
            (host.pendingStreamRaw !== null ? 1 : 0),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }
  if (!next) {
    if (host.pendingIncrementalPatch) {
      const patch = host.pendingIncrementalPatch;
      host.pendingIncrementalPatch = null;
      host.applyIncrementalUpdate(patch);
    }
    if (host.pendingStreamRaw !== null) {
      host.flushStreamUpdates();
    }
  }
  return host.paused;
}

/** Executes resume for the slider. */
export function handleResume(host: SliderHost): boolean {
  return host.pause(false);
}
