import type {
  WarTextAreaRetryDetail,
  WarTextAreaErrorDetail,
} from './text-area-feature-event-types.js';
import {
  WAR_TEXT_AREA_REFERENCE_STATES,
  type WarTextAreaDiagnosticSeed,
  formatBoundaryError,
  type WarTextAreaLargeDataSummary,
} from './text-area-reliability-helpers.js';
import { html, nothing, type TemplateResult } from 'lit';
import { getTestIdAttr } from './text-area-diagnostics.js';
import { getNow } from './text-area-host-utilities.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Clears the active error boundary state. */
export function handleClearError(host: WarTextAreaHost): void {
  host.boundaryErrorState = {
    ...host.boundaryErrorState,
    hasError: false,
    source: '',
    message: '',
  };
}

/** Attempts recovery from the current error boundary failure and re-renders. */
export async function handleRetry(host: WarTextAreaHost): Promise<boolean> {
  const prevSource = host.boundaryErrorState.source || 'component';
  const nextRetry = host.boundaryErrorState.retryCount + 1;
  host.boundaryErrorState = {
    ...host.boundaryErrorState,
    hasError: false,
    message: '',
    retryCount: nextRetry,
  };
  host.lastPreviewRenderKey = '';
  host.syntaxCache = undefined;
  host.requestUpdate();
  await host.updateComplete;
  const recovered = !host.boundaryErrorState.hasError;
  if (recovered) {
    host.announce(getMessage(host, 'textAreaBoundaryRecovered'));
  }
  host.emit<WarTextAreaRetryDetail>('text-area-retry', {
    source: prevSource,
    retryCount: nextRetry,
    recovered,
  });
  return recovered;
}

/** Applies one of `referenceStates` by ID for visual/a11y testing. */
export function applyReferenceState(
  host: WarTextAreaHost,
  id: string,
): boolean {
  const spec = WAR_TEXT_AREA_REFERENCE_STATES.find((s) => s.id === id);
  if (!spec) return false;
  host.disabled = false;
  host.readOnly = false;
  host.loading = false;
  host.partial = false;
  host.invalid = false;
  host.error = '';
  host.warn = '';
  host.success = '';
  host.emptyMessage = '';
  host.invalidMessage = '';
  host.disabledReason = '';
  host.forcedColors = false;
  host.theme = 'auto';
  host.resizeMode = 'auto';
  host.removeAttribute('dir');
  host.removeAttribute('lang');
  for (const [attr, val] of Object.entries(spec.attributes)) {
    if (val === true) host.setAttribute(attr, '');
    else if (val === false) host.removeAttribute(attr);
    else host.setAttribute(attr, val);
  }
  if (spec.value !== undefined) {
    host.setValue(spec.value);
  }
  return true;
}

/** Replays a captured diagnostic seed locally for deterministic debugging. */
export function handleReplaySeed(
  host: WarTextAreaHost,
  seed: WarTextAreaDiagnosticSeed,
): boolean {
  if (!seed || typeof seed !== 'object') return false;
  if (seed.stateId) {
    host.applyReferenceState(seed.stateId);
  }
  host.locale = seed.locale ?? '';
  host.fixedLocale = seed.fixedLocale ?? '';
  host.pattern = seed.pattern ?? '';
  host.setValue(seed.value ?? '');
  return true;
}

/** Capture boundary error for the text area. */
export function handleCaptureBoundaryError(
  host: WarTextAreaHost,
  source: string,
  err: unknown,
): void {
  const message = formatBoundaryError(err);
  host.boundaryErrorState = {
    hasError: true,
    source,
    message,
    recoverable: true,
    timestamp: getNow(host),
    lastGoodValue: host.lastGoodValue,
    retryCount: host.boundaryErrorState.retryCount,
  };
  host.announce(getMessage(host, 'textAreaBoundaryErrorTitle', { source }));
  host.emit<WarTextAreaErrorDetail>('text-area-error', {
    source,
    message,
    recoverable: true,
    retryCount: host.boundaryErrorState.retryCount,
    lastGoodValue: host.lastGoodValue,
  });
}

/** Render reliability states for the text area. */
export function renderReliabilityStates(
  host: WarTextAreaHost,
  dataSummary: WarTextAreaLargeDataSummary,
): TemplateResult<1> {
  const isInvalid = host.invalid || Boolean(host.invalidDataReasonState);
  const invalidMsg =
    host.invalidMessage.trim() ||
    host.invalidDataReasonState ||
    getMessage(host, 'textAreaInvalidDataGuidance');
  const partialMsg =
    host.partialMessage.trim() || getMessage(host, 'textAreaPartialState');
  return html`${
    host.loading
      ? html`<div
          part="loading-state"
          data-testid=${getTestIdAttr(host, 'loading')}
          class="loading-state"
          role="status"
          aria-live="polite"
        >
          <span class="busy-spinner" aria-hidden="true"></span>
          <span>${getMessage(host, 'textAreaLoadingState')}</span>
        </div>`
      : nothing
  }${
    host.partial
      ? html`<div
          part="partial-state"
          class="partial-state"
          role="status"
          aria-live="polite"
        >
          <span>${partialMsg}</span>
        </div>`
      : nothing
  }${
    isInvalid
      ? html`<div part="invalid-state" class="invalid-state" role="alert">
          <span>${invalidMsg}</span>
        </div>`
      : nothing
  }${
    dataSummary.summarized
      ? html`<div
          part="data-summary"
          class="data-summary"
          role="status"
          aria-live="polite"
        >
          <span>
            ${getMessage(host, 'textAreaDataSummarized', {
              shown: host.formatNumber(dataSummary.shownChars),
              total: host.formatNumber(dataSummary.totalChars),
              hidden: host.formatNumber(dataSummary.hiddenChars),
              method: dataSummary.method,
            })}
          </span>
        </div>`
      : nothing
  }`;
}
