import {
  type WarTextAreaLargeDataSummary,
  getLargeTextSummary,
  normalizeSamplingMode,
  getSharedObserverStats,
  type WarTextAreaDiagnosticsReport,
  WAR_TEXT_AREA_REFERENCE_STATES,
  normalizeResizeMode,
} from './text-area-reliability-helpers.js';
import { nothing, type TemplateResult } from 'lit';
import {
  type WarTextAreaDebugState,
  normalizeLanguageItems,
} from './text-area-patterns-helpers.js';
import { safeString, countWords, countLines } from './text-area-helpers.js';
import * as Diagnostics from './features/diagnostics.js';
import { getNow } from './text-area-host-utilities.js';
import { getLocale } from './text-area-i18n-messages.js';
import { computeActiveStates } from './text-area-form-integration.js';
import { computeValidationState } from './text-area-validation-state.js';
import { getActiveSelectionRange } from './text-area-selection.js';
import { resolveActiveLanguageCode } from './text-area-patterns-language.js';
import { textAreaInstances } from './text-area-instances.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Returns active large-data summarisation, sampling, or windowing status. @exception default-path */
export function getLargeDataSummary(
  host: WarTextAreaHost,
): WarTextAreaLargeDataSummary {
  const anchorOffset = host.selectionStart ?? host.savedSelection?.start ?? 0;
  return getLargeTextSummary(host.value, {
    maxPoints: host.maxPoints,
    sampling: normalizeSamplingMode(host.sampling),
    windowing: host.windowing,
    anchorOffset,
  });
}

/** Returns active resource counts for memory/leak verification. */
export function getResourceStats(host: WarTextAreaHost): {
  listeners: number;
  timers: number;
  observers: number;
  cachedFormatters: number;
  activeInstances: number;
} {
  const shared = getSharedObserverStats(host.ownerDocument);
  const timers =
    (host.asyncTimer !== undefined ? 1 : 0) +
    (host.autosaveTimer !== undefined ? 1 : 0) +
    (host.saveTimeInterval !== undefined ? 1 : 0) +
    (host.copyResetTimer !== undefined ? 1 : 0) +
    (host.announceTimer !== undefined ? 1 : 0) +
    (host.tooltipShowTimer !== undefined ? 1 : 0) +
    (host.tooltipHideTimer !== undefined ? 1 : 0) +
    (host.incrementalAnimTimer !== undefined ? 1 : 0) +
    (host.layoutSyncFrameId !== undefined ? 1 : 0);
  const observers =
    (host.resizeObserver ? 1 : 0) +
    (host.themeMutationObserver ? 1 : 0) +
    (host.unobserveSharedResize ? 1 : 0) +
    (host.unobserveSharedIntersection ? 1 : 0);
  const listeners = host.isConnected ? 3 : 0;
  return {
    listeners,
    timers,
    observers,
    cachedFormatters: shared.cachedFormatterCount,
    activeInstances: textAreaInstances.size,
  };
}

/** Returns a local-only diagnostics report with timings, warnings, and replay seed. */
export function handleDiagnostics(
  host: WarTextAreaHost,
): WarTextAreaDiagnosticsReport {
  const perf = host.perf;
  const dataSummary = host.getLargeDataSummary();
  const warnings: string[] = [];
  if (perf.overBudgetCount > 0) {
    warnings.push(
      `Exceeded ${perf.renderBudgetMs}ms frame budget ${perf.overBudgetCount} time(s) (max ${perf.maxRenderMs}ms).`,
    );
  }
  if (dataSummary.summarized) {
    warnings.push(
      `Large data reduction active (${dataSummary.method}): ${dataSummary.hiddenChars} chars hidden.`,
    );
  }
  if (host.boundaryErrorState.hasError) {
    warnings.push(
      `Boundary error in ${host.boundaryErrorState.source}: ${host.boundaryErrorState.message}`,
    );
  }
  if (host.hasWarnedMissingLabel) {
    warnings.push('Missing accessible label.');
  }
  return {
    perf,
    warnings,
    activeStates: computeActiveStates(host),
    referenceStateCount: WAR_TEXT_AREA_REFERENCE_STATES.length,
    resources: host.getResourceStats(),
    errorState: host.errorState,
    dataSummary,
    eventLog: host.eventLog,
    seed: {
      value: host.value,
      locale: host.locale,
      fixedLocale: host.fixedLocale,
      pattern: host.pattern,
      timestamp: getNow(host),
    },
  };
}

/** Test id attr for the text area. @exception default-path */
export function getTestIdAttr(
  host: WarTextAreaHost,
  suffix: string,
): string | typeof nothing {
  if (!host.testHooks) return nothing;
  const base = host.getAttribute('data-testid')?.trim();
  return base ? `${base}-${suffix}` : nothing;
}

/** Returns a full debug/testing snapshot of the current control state. */
export function getState(host: WarTextAreaHost): WarTextAreaDebugState {
  const validation = computeValidationState(host);
  const range = getActiveSelectionRange(host);
  const langItems = normalizeLanguageItems(host.languages);
  const activeLang =
    langItems.length > 0
      ? resolveActiveLanguageCode(host, langItems)
      : undefined;
  const summary = host.getLargeDataSummary();
  return {
    value: host.value,
    defaultValue: safeString(host.defaultValue) ?? '',
    selectionStart: range.start,
    selectionEnd: range.end,
    selectedText: host.value.slice(range.start, range.end),
    charCount: validation.charCount,
    wordCount: countWords(host.value, getLocale(host)),
    lineCount: countLines(host.value),
    focused: host.focused,
    disabled: host.isEffectivelyDisabled,
    readOnly: host.readOnly,
    valid: validation.valid,
    validating: host.isValidating,
    dirty: host.dirty,
    pristine: host.pristine,
    touched: host.touched,
    errors: validation.ruleErrors,
    warnings: validation.warnings,
    pattern: host.pattern,
    loading: host.loading,
    invalid: host.invalid || Boolean(host.invalidDataReasonState),
    hasError: host.boundaryErrorState.hasError,
    paused: host.paused,
    eventCount: host.eventLogEntries.length,
    containerTier:
      normalizeResizeMode(host.resizeMode) === 'compact'
        ? 'compact'
        : host.containerTierState,
    summarized: summary.summarized,
    ...(activeLang ? { activeLanguage: activeLang } : {}),
    ...(host.pattern === 'inline' ? { editing: host.editing } : {}),
  };
}

/** Render debug panel for the text area. */
export function renderDebugPanel(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  return (
    host.feature<typeof Diagnostics>('diagnostics')?.renderDebugPanel(host) ??
    nothing
  );
}

/** Render diagnostics panel for the text area. */
export function renderDiagnosticsPanel(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  return (
    host
      .feature<typeof Diagnostics>('diagnostics')
      ?.renderDiagnosticsPanel(host) ?? nothing
  );
}
