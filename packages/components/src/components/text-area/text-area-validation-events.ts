import type {
  WarTextAreaChangeDetail,
  WarTextAreaValidateDetail,
} from './text-area-event-types.js';
import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import { DEFAULT_DEBOUNCE_MS } from './text-area-helpers.js';
import type { WarTextAreaInvalidDetail } from './text-area-feature-event-types.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Emit war change for the text area. */
export function emitWarChange(
  host: WarTextAreaHost,
  detail: WarTextAreaChangeDetail,
): void {
  host.lastWarChangeValue = detail.value;
  host.emit<WarTextAreaChangeDetail>('change', detail);
}

/** Emit validation if changed for the text area. @exception default-path */
export function emitValidationIfChanged(
  host: WarTextAreaHost,
  snapshot: ValidationSnapshot,
): void {
  const key = JSON.stringify([
    snapshot.valid,
    snapshot.visibleErrors,
    snapshot.warnings,
    host.dirty,
    host.touched,
    host.isValidating,
  ]);
  if (key === host.lastValidateKey) return;
  host.lastValidateKey = key;
  host.emit<WarTextAreaValidateDetail>('text-area-validate', {
    valid: snapshot.valid,
    errors: snapshot.visibleErrors,
    warnings: snapshot.warnings,
    dirty: host.dirty,
    touched: host.touched,
    pristine: host.pristine,
    validating: host.isValidating,
  });
}

/** Announce validation changes for the text area. @exception default-path */
export function handleAnnounceValidationChanges(
  host: WarTextAreaHost,
  snapshot: ValidationSnapshot,
): void {
  if (!host.isConnected) return;

  const nextLimitState: 'ok' | 'near' | 'at' | 'over' = snapshot.overSoftLimit
    ? 'over'
    : snapshot.atHardLimit
      ? 'at'
      : snapshot.nearLimit
        ? 'near'
        : 'ok';

  if (
    nextLimitState !== host.lastLimitState &&
    snapshot.activeLimit !== undefined
  ) {
    handleLimitStateAnnouncement(host, nextLimitState, snapshot, snapshot.activeLimit);
  }

  const currentError = snapshot.visibleErrors[0] ?? '';
  if (currentError && currentError !== host.lastAnnouncedError) {
    host.lastAnnouncedError = currentError;
    host.announce(currentError);
  } else if (!currentError) {
    host.lastAnnouncedError = '';
  }

  const currentWarning = snapshot.warnings[0] ?? '';
  if (currentWarning && currentWarning !== host.lastAnnouncedWarning) {
    host.lastAnnouncedWarning = currentWarning;
    if (!currentError) host.announce(currentWarning);
  } else if (!currentWarning) {
    host.lastAnnouncedWarning = '';
  }
}

/** Announces the new limit state to assistive technology. */
function handleLimitStateAnnouncement(
  host: WarTextAreaHost,
  nextLimitState: 'ok' | 'near' | 'at' | 'over',
  snapshot: ValidationSnapshot,
  activeLimit: number,
): void {
  host.lastLimitState = nextLimitState;
  if (nextLimitState === 'over' && host.softLimit !== undefined) {
    host.announce(
      getMessage(host, 'textAreaSoftLimitExceeded', {
        over: snapshot.charCount - host.softLimit,
        count: snapshot.charCount,
        max: host.softLimit,
      })
    );
  } else if (nextLimitState === 'at') {
    host.announce(
      getMessage(host, 'textAreaLimitReached', { max: activeLimit })
    );
  } else if (nextLimitState === 'near' &&
    snapshot.remainingToLimit !== undefined) {
    host.announce(
      getMessage(host, 'textAreaLimitNear', {
        remaining: Math.max(0, snapshot.remainingToLimit),
        max: activeLimit,
      })
    );
  }
}

/** Schedule async validation for the text area. */
export function handleScheduleAsyncValidation(
  host: WarTextAreaHost,
  targetValue: string,
): void {
  handleCancelAsyncValidation(host);
  const validator = host.asyncValidator;
  if (!validator) return;

  const reqId = ++host.asyncRequestId;
  const delay =
    getAsyncValidationDelay(host);

  host.asyncTimer = setTimeout(() => {
    host.asyncTimer = undefined;
    if (!host.isConnected || reqId !== host.asyncRequestId) return;
    const activeValidator = host.asyncValidator;
    if (!activeValidator) return;

    const controller = new AbortController();
    host.asyncController = controller;
    host.isValidating = true;
    host.announce(getMessage(host, 'textAreaValidating'));

    void Promise.resolve(activeValidator(targetValue, controller.signal))
      .then((outcome) => {
        if (
          !host.isConnected ||
          reqId !== host.asyncRequestId ||
          controller.signal.aborted
        ) {
          return;
        }
        applyAsyncValidationOutcome(outcome, host);
        host.isValidating = false;
      })
      .catch((err: unknown) => {
        if (
          !host.isConnected ||
          reqId !== host.asyncRequestId ||
          controller.signal.aborted
        ) {
          return;
        }
        if (err instanceof DOMException && err.name === 'AbortError') return;
        applyAsyncValidationFailure(host);
      });
  }, delay);
}

/** Resolves the debounce delay before the async validator runs. */
function getAsyncValidationDelay(host: WarTextAreaHost) {
  return typeof host.debounce === 'number' && Number.isFinite(host.debounce)
    ? Math.max(0, host.debounce)
    : DEFAULT_DEBOUNCE_MS;
}

/** Converts an async validator outcome into the stored validation result. */
function applyAsyncValidationOutcome(
  outcome: string | boolean | { valid: boolean; message?: string; suggestion?: string; highlights?: readonly { start: number; end: number; label?: string; }[]; } | null | undefined,
  host: WarTextAreaHost,
) {
  if (outcome === true || outcome === null || outcome === undefined) {
    host.asyncResult = { valid: true };
  } else if (outcome === false) {
    host.asyncResult = {
      valid: false,
      message: getMessage(host, 'textAreaPatternMismatch'),
    };
  } else if (typeof outcome === 'string') {
    host.asyncResult = outcome.trim()
      ? { valid: false, message: outcome }
      : { valid: true };
  } else {
    host.asyncResult = outcome;
  }
}

/** Stores the failed async validation result and ends the validating state. */
function applyAsyncValidationFailure(host: WarTextAreaHost) {
  host.asyncResult = {
    valid: false,
    message: getMessage(host, 'textAreaValidationFailed'),
  };
  host.isValidating = false;
}

/** Cancel async validation for the text area. @exception default-path */
export function handleCancelAsyncValidation(host: WarTextAreaHost): void {
  host.asyncRequestId += 1;
  if (host.asyncTimer !== undefined) {
    clearTimeout(host.asyncTimer);
    host.asyncTimer = undefined;
  }
  if (host.asyncController) {
    host.asyncController.abort();
    host.asyncController = undefined;
  }
  host.isValidating = false;
  host.asyncResult = undefined;
}

/** Emit invalid event for the text area. */
export function emitInvalidEvent(
  host: WarTextAreaHost,
  snapshot: ValidationSnapshot,
  source: WarTextAreaInvalidDetail['source'],
): boolean {
  const errors =
    snapshot.visibleErrors.length > 0
      ? snapshot.visibleErrors
      : snapshot.ruleErrors;
  return host.emit<WarTextAreaInvalidDetail>(
    'text-area-invalid',
    {
      valid: false,
      errors,
      warnings: snapshot.warnings,
      valueMissing: snapshot.valueMissing,
      tooShort: snapshot.tooShort,
      tooLong: snapshot.tooLong,
      patternMismatch: snapshot.patternMismatch,
      customError: snapshot.customError,
      source,
    },
    { cancelable: true },
  );
}
