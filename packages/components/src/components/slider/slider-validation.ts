import { handleEnqueueAnnouncement } from './slider-announce.js';
import { applyRawChange } from './slider-change.js';
import { syncHostAttrs } from './slider-theming.js';
import { isValueMissingState, getActiveErrorMessages, getActiveWarningMessages, isInteractionLockedState } from './slider-validation-getters.js';
import { getEffectivePresets } from './slider-option-getters.js';
import type { WarSliderPreset, WarSliderValidationResult } from './slider-model.js';
import type { WarSliderInvalidDetail, WarSliderPresetDetail, WarSliderWarningConfirmDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { updateInteractionStats } from './slider-persistence.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes setCustomValidity for the slider. */
export function setCustomValidity(host: SliderHost, message: string): void {
  host.customValidityMessage = message || '';
  syncValidity(host);
  syncHostAttrs(host);
  host.requestUpdate();
}

/** Executes syncValidity for the slider. */
export function syncValidity(host: SliderHost): void {
  if (!host.internals) return;
  if (host.disabled || host.readOnly) {
    setInternalsValidity(host.internals, {});
    return;
  }
  const anchor = host.shadowRoot?.querySelector<HTMLElement>('.thumb') ?? undefined;
  if (isValueMissingState(host)) {
    setInternalsValidity(
      host.internals,
      { valueMissing: true },
      host.error.trim() || host.getMessage('sliderRequired'),
      anchor,
    );
    return;
  }
  const customMsg =
    host.error.trim() ||
    host.customValidityMessage.trim() ||
    host.validationErrorList[0] ||
    (host.invalid ? host.getMessage('sliderInvalidInput') : '');
  if (customMsg) {
    setInternalsValidity(host.internals, { customError: true }, customMsg, anchor);
    return;
  }
  setInternalsValidity(host.internals, {});
}

/** Executes checkValidity for the slider. */
export function isValidityValid(host: SliderHost): boolean {
  syncValidity(host);
  const valid =
    !host.invalid &&
    getActiveErrorMessages(host).length === 0 &&
    (isInternalsValid(host.internals) ?? true);
  if (!valid) {
    emitInvalidEvent(host);
  }
  return valid;
}

/** Executes reportValidity for the slider. */
export function handleReportValidity(host: SliderHost): boolean {
  host.isValidationShown = true;
  syncValidity(host);
  syncHostAttrs(host);
  host.requestUpdate();
  const valid = host.checkValidity();
  if (!valid && host.isConnected) {
    const msg = getActiveErrorMessages(host)[0] || host.getMessage('sliderInvalidInput');
    handleEnqueueAnnouncement(host, 'error', msg);
    handleInternalsReport(host.internals);
  }
  return valid;
}

/** Executes validate for the slider. */
export async function computeValidation(host: SliderHost, options?: { show?: boolean; silent?: boolean }): Promise<boolean> {
  const token = ++host.validationToken;
  const show = options?.show ?? true;
  const silent = options?.silent ?? false;
  if (show) {
    host.isValidationShown = true;
  }

  const errors: string[] = [];
  const warnings: string[] = [];
  const validators = host.validators ?? [];

  if (validators.length > 0) {
    host.isValidating = true;
    host.requestUpdate();
  }

  const currentExternal = host.getValue();
  const currentRaw = host.internalRaw;

  try {
    const results = await computeValidatorResults(host, validators, currentExternal, currentRaw);

    // Discard stale async validation results if a newer run started.
    if (token !== host.validationToken) {
      return getActiveErrorMessages(host).length === 0 && !host.invalid;
    }

    parseValidatorResults(host, results, errors, warnings);
  } finally {
    if (token === host.validationToken) {
      host.isValidating = false;
    }
  }

  if (token !== host.validationToken) {
    return getActiveErrorMessages(host).length === 0 && !host.invalid;
  }

  applyValidationResults(host, errors, warnings);

  const allErrors = getActiveErrorMessages(host);
  const valid = !host.invalid && allErrors.length === 0;
  emitValidationFailure(host, valid, silent, allErrors);
  return valid;
}

/** Runs every validator against the current value and returns their results. */
function computeValidatorResults(host: SliderHost, validators: readonly ((value: number | string | Date, rawValue: number, element: HTMLElement) => unknown)[], currentExternal: string | number | Date, currentRaw: number) {
  return Promise.all(
      validators.map(async (fn) => {
        try {
          return await fn(currentExternal, currentRaw, host);
        } catch (err) {
          const msg =
            err instanceof Error && err.message
              ? err.message
              : host.getMessage('sliderInvalidInput');
          return { valid: false, message: msg, severity: 'error' as const };
        }
      }),
    );
}

/** Sorts validator results into error and warning messages. */
function parseValidatorResults(host: SliderHost, results: unknown[], errors: string[], warnings: string[]) {
  for (const res of results) {
      if (res === true || res === null || res === undefined || res === '') {
        continue;
      }
      if (res === false) {
        errors.push(host.getMessage('sliderInvalidInput'));
      } else if (typeof res === 'string') {
        errors.push(res);
      } else if (typeof res === 'object') {
        const obj = res as Partial<WarSliderValidationResult>;
        if (obj.valid === false) {
          const msg = obj.message || host.getMessage('sliderInvalidInput');
          if (obj.severity === 'warning') {
            warnings.push(msg);
          } else {
            errors.push(msg);
          }
        }
      }
    }
}

/** Stores the validation errors and warnings and syncs the dependent state. */
function applyValidationResults(host: SliderHost, errors: string[], warnings: string[]) {
  host.validationErrorList = errors;
  host.validationWarningList = warnings;
  syncValidity(host);
  syncHostAttrs(host);
  host.requestUpdate();
}

/** Emits the invalid event and announces the first error when validation failed. */
function emitValidationFailure(host: SliderHost, valid: boolean, silent: boolean, allErrors: string[]) {
  if (!valid) {
    emitInvalidEvent(host);
    if (!silent && host.isConnected && allErrors[0]) {
      handleEnqueueAnnouncement(host, 'error', allErrors[0]);
    }
  }
}

/** Executes dispatchInvalidEvent for the slider. */
export function emitInvalidEvent(host: SliderHost): void {
  const errors = getActiveErrorMessages(host);
  host.dispatchEvent(
    new CustomEvent<WarSliderInvalidDetail>('war-slider-invalid', {
      detail: {
        value: host.getValue(),
        rawValue: host.internalRaw,
        errors,
        message: errors[0] || host.getMessage('sliderInvalidInput'),
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Resolves a preset target (index, label or object) to the preset and its index. */
function resolvePresetTarget(
  list: WarSliderPreset[],
  target: number | string | WarSliderPreset,
): { preset: WarSliderPreset | undefined; index: number } {
  let preset: WarSliderPreset | undefined;
  let index = -1;

  if (typeof target === 'number') {
    preset = list[target];
    index = target;
  } else if (typeof target === 'string') {
    index = list.findIndex((p) => p.label === target);
    preset = index >= 0 ? list[index] : undefined;
  } else if (target && typeof target === 'object') {
    preset = target;
    index = list.indexOf(target);
  }
  return { preset, index };
}

/** Executes applyPreset for the slider. */
export function applyPreset(host: SliderHost, target: number | string | WarSliderPreset): boolean {
  if (isInteractionLockedState(host)) return false;
  const list = getEffectivePresets(host);
  const { preset, index } = resolvePresetTarget(list, target);

  if (!preset || preset.disabled) return false;
  const parsed = host.parseExternalInput(preset.value);
  if (!parsed) return false;

  host.isTouched = true;
  const prevExternal = host.getValue();
  const prevRaw = host.internalRaw;
  const moved = applyRawChange(host, parsed.raw, {
    programmatic: false,
    source: 'user',
    cause: 'preset',
    emitInput: true,
    emitChange: true,
    feedback: true,
  });

  if (!moved && Math.abs(parsed.raw - prevRaw) < 1e-6) {
    updateInteractionStats(host, 'preset', host.getValue(), host.internalRaw, prevExternal, 0);
  }

  host.dispatchEvent(
    new CustomEvent<WarSliderPresetDetail>('war-slider-preset-select', {
      detail: {
        preset,
        index,
        value: host.getValue(),
        rawValue: host.internalRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  return true;
}

/** Executes confirmWarning for the slider. */
export function handleConfirmWarning(host: SliderHost): void {
  const warnings = getActiveWarningMessages(host);
  if (warnings.length === 0) return;
  host.isWarningConfirmed = true;
  syncHostAttrs(host);
  host.requestUpdate();
  host.dispatchEvent(
    new CustomEvent<WarSliderWarningConfirmDetail>(
      'war-slider-warning-confirm',
      {
        detail: {
          value: host.getValue(),
          rawValue: host.internalRaw,
          message: warnings[0]!,
        },
        bubbles: true,
        composed: true,
      },
    ),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 'status', host.getMessage('sliderWarningConfirmed'));
  }
}

/** Executes checkWarnTransition for the slider. */
export function handleWarnTransition(host: SliderHost): void {
  const warnings = getActiveWarningMessages(host);
  const active = warnings.length > 0 && !host.isWarningConfirmed;
  if (active && !host.isLastWarnActive && host.isConnected && warnings[0]) {
    handleEnqueueAnnouncement(host, 'error', warnings[0]);
  }
  host.isLastWarnActive = active;
}
