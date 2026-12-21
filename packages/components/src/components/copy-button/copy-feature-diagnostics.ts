import type { CopyButtonHost } from './copy-button-host.js';
import {
  type WarCopyLazyFeatureResult,
  defaultLazyFeatureLoader,
  type WarCopyFeatureState,
  type WarCopyStateSnapshot,
  type WarCopyDiagnosticsReport,
  getSharedCopyObserverStats,
  COPY_BUTTON_REFERENCE_STATES,
  sharedCopyObservers,
} from './copy-reliability.js';
import type { WarCopyResult } from './copy-button-types.js';
import { getActiveClock } from './copy-diagnostics-control.js';
import { setState } from './copy-feedback-state.js';

/** Executes loadFeature for WarCopyButton. */
export async function loadFeature(
  host: CopyButtonHost,
  feature: string,
): Promise<WarCopyLazyFeatureResult> {
  const loader = host.lazyFeatureLoader ?? defaultLazyFeatureLoader;
  return host.lazyManager.load(feature, loader, (detail) => {
    if (detail.state === 'loading') {
      host.lazyPlaceholder = `Loading ${feature}...`;
      host.say(host.lazyPlaceholder);
    } else if (detail.state === 'loaded') {
      host.lazyPlaceholder = '';
    } else if (detail.state === 'fallback') {
      host.lazyPlaceholder = `${feature} unavailable (using basic mode)`;
      host.say(host.lazyPlaceholder);
    }
    emitRecordedEvent(host, 'copy-button-lazy-load', detail);
  });
}
/** Executes getFeatureState for WarCopyButton. */
export function getFeatureState(
  host: CopyButtonHost,
  feature: string,
): WarCopyFeatureState {
  return host.lazyManager.getState(feature);
}
/** Records an error in the diagnostics. */
export function handleCapturedError(
  host: CopyButtonHost,
  source: string,
  error: unknown,
): void {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'Unexpected copy error';
  host.boundaryError = {
    hasError: true,
    source,
    message,
    error,
    lastGoodValue: host.boundaryError.lastGoodValue || host.value,
    retryCount: host.boundaryError.retryCount,
    timestamp: getActiveClock(host).now(),
  };
  host.error = 'source';
  host.tip = message;
  setState(host, 'error', false);
  host.say(message);
  emitRecordedEvent(host, 'copy-button-error', {
    source,
    message,
    error,
    lastGoodValue: host.boundaryError.lastGoodValue,
    retryCount: host.boundaryError.retryCount,
  });
}
/** Retries the last failed copy and returns the result. */
export function applyRetry(host: CopyButtonHost): Promise<WarCopyResult> {
  host.boundaryError = {
    ...host.boundaryError,
    hasError: false,
    retryCount: host.boundaryError.retryCount + 1,
  };
  host.error = undefined;
  host.reset();
  return host.copy();
}
/** Executes getState for WarCopyButton. */
export function getState(host: CopyButtonHost): WarCopyStateSnapshot {
  return {
    state: host.current,
    dataState: host.dataState,
    valueLength: typeof host.value === 'string' ? host.value.length : 0,
    count: host.count,
    disabled: host.disabled,
    softDisabled: host.softDisabled,
    loading: host.loading || host.working,
    invalid: host.invalid || host.dataState === 'invalid',
    empty: host.isEmpty || host.dataState === 'empty',
    paused: host.paused,
    compact: host.compactLayout || host.resizeMode === 'compact',
    error: host.error,
    errorState: host.errorState,
    perf: host.perf,
    dataSummary: host.lastDataSummary,
    featureStates: host.lazyManager.getAllStates(),
    activeResources: host.resources.count,
  };
}
/** Executes diagnostics for WarCopyButton. */
export function getDiagnostics(
  host: CopyButtonHost,
  options: { seed?: number } = {},
): WarCopyDiagnosticsReport {
  const seed = options.seed ?? (host.lastSeed || 1);
  host.lastSeed = seed;
  const perf = host.perf;
  const warnings: string[] = [];
  if (!perf.withinBudget) {
    warnings.push(
      `Last render (${perf.lastRenderMs}ms) exceeded budget (${perf.budgetMs}ms).`,
    );
  }
  if (host.boundaryError.hasError) {
    warnings.push(
      `Error boundary active (${host.boundaryError.source}): ${host.boundaryError.message}`,
    );
  }
  if (host.dataState === 'invalid') {
    warnings.push('Copy input is in an invalid data state.');
  }
  const report: WarCopyDiagnosticsReport = {
    localOnly: true,
    generatedAt: getActiveClock(host).now(),
    seed,
    state: host.getState(),
    perf,
    observers: getSharedCopyObserverStats(),
    warnings,
    recentEvents: host.eventLog,
    referenceStateCount: COPY_BUTTON_REFERENCE_STATES.length,
  };
  if (host.diagnosticsEnabled) {
    emitRecordedEvent(host, 'copy-button-diagnostics', report);
  }
  return report;
}
/** Executes replaySeed for WarCopyButton. */
export function getReplaySeed(
  host: CopyButtonHost,
  seed: number,
): WarCopyDiagnosticsReport {
  const ref = COPY_BUTTON_REFERENCE_STATES.find((s) => s.seed === seed);
  if (ref) {
    for (const [attr, val] of Object.entries(ref.attributes)) {
      if (val === true) host.setAttribute(attr, '');
      else if (val === false) host.removeAttribute(attr);
      else host.setAttribute(attr, val);
    }
  }
  return host.diagnostics({ seed });
}
/** Records an event in the log and emits it. */
export function emitRecordedEvent(
  host: CopyButtonHost,
  name: string,
  detail: unknown,
  options?: EventInit,
): boolean {
  if (host.testHooks) {
    host.eventHistory.record(`war-${name}`, getActiveClock(host).now(), detail);
  }
  return host.emit(name, detail, options);
}
/** Executes syncObservers for WarCopyButton. */
export function syncObservers(host: CopyButtonHost): void {
  applyStopResizeWatch(host);

  if (host.lazyParts) {
    host.partsVisible = false;
    const onVisible = (visible: boolean): void => {
      if (visible && !host.partsVisible) host.partsVisible = true;
    };
    if (host.sharedObservers) {
      const unsub = sharedCopyObservers.observeIntersection(host, onVisible);
      host.stopIntersectionWatch = host.resources.track(unsub);
    } else if (typeof IntersectionObserver !== 'undefined') {
      const obs = new IntersectionObserver((entries) => {
        onVisible(Boolean(entries[0]?.isIntersecting));
      });
      obs.observe(host);
      host.stopIntersectionWatch = host.resources.track(() => obs.disconnect());
    } else {
      host.partsVisible = true;
    }
  } else {
    host.partsVisible = true;
  }
}

/** Applies stop resize watch for syncObservers. */
function applyStopResizeWatch(host: CopyButtonHost) {
  host.stopResizeWatch?.();
  host.stopIntersectionWatch?.();
  host.stopResizeWatch = host.stopIntersectionWatch = undefined;

  if (host.resizeMode !== 'none') {
    const handleSize = ({
      width, height,
    }: {
      width: number;
      height: number;
    }): void => {
      if (width === 0 && height === 0) return; // hidden container: do no work
      if (width === host.lastObservedSize.width &&
        height === host.lastObservedSize.height)
        return;
      host.lastObservedSize = { width, height };
      const compact = host.resizeMode === 'compact' ||
        (host.resizeMode === 'auto' && width > 0 && width < host.minSize);
      host.compactLayout = compact;
      emitRecordedEvent(host, 'copy-button-resize', { width, height, compact });
    };
    if (host.sharedObservers) {
      const unsub = sharedCopyObservers.observeResize(host, handleSize);
      host.stopResizeWatch = host.resources.track(unsub);
    } else if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (rect) handleSize({ width: rect.width, height: rect.height });
      });
      obs.observe(host);
      host.stopResizeWatch = host.resources.track(() => obs.disconnect());
    }
  }
}
