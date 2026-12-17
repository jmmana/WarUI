import type {
  WarSliderPreset,
  WarSliderValidationResult,
} from './slider-model.js';
import type {
  WarSliderInvalidDetail,
  WarSliderPresetDetail,
  WarSliderWarningConfirmDetail,
} from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { updateInteractionStats } from './slider-persistence.js';
import type { ValueKind } from './slider-constants.js';

/** Executes setCustomValidity for the slider. */
export function setCustomValidity(host: SliderHost, message: string): void {
  host.customValidityMessage = message || '';
  host.syncValidity();
  host.syncHostAttrs();
  host.requestUpdate();
}

/** Executes syncValidity for the slider. */
export function syncValidity(host: SliderHost): void {
  if (!host.internals) return;
  if (host.disabled || host.readOnly) {
    host.internals.setValidity({});
    return;
  }
  const anchor =
    host.shadowRoot?.querySelector<HTMLElement>('.thumb') ?? undefined;
  if (host.isValueMissing) {
    host.internals.setValidity(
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
    host.internals.setValidity({ customError: true }, customMsg, anchor);
    return;
  }
  host.internals.setValidity({});
}

/** Executes checkValidity for the slider. */
export function isValidityValid(host: SliderHost): boolean {
  host.syncValidity();
  const valid =
    !host.invalid &&
    host.activeErrorMessages.length === 0 &&
    (host.internals ? host.internals.checkValidity() : true);
  if (!valid) {
    emitInvalidEvent(host);
  }
  return valid;
}

/** Executes reportValidity for the slider. */
export function handleReportValidity(host: SliderHost): boolean {
  host.isValidationShown = true;
  host.syncValidity();
  host.syncHostAttrs();
  host.requestUpdate();
  const valid = host.checkValidity();
  if (!valid && host.isConnected) {
    const msg =
      host.activeErrorMessages[0] || host.getMessage('sliderInvalidInput');
    host.handleAnnouncementEnqueue('error', msg);
    host.internals?.reportValidity?.();
  }
  return valid;
}

/** Executes validate for the slider. */
export async function computeValidation(
  host: SliderHost,
  options?: { show?: boolean; silent?: boolean },
): Promise<boolean> {
  const {
    validators,
    currentExternal,
    currentRaw,
    token,
    errors,
    warnings,
    silent,
  }: {
    validators: readonly ((
      value: number | string | Date,
      rawValue: number,
      element: HTMLElement,
    ) => unknown)[];
    currentExternal: string | number | Date;
    currentRaw: number;
    token: number;
    errors: string[];
    warnings: string[];
    silent: boolean;
  } = computeValidationPart2(host, options);

  try {
    const results = await Promise.all(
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

    // Discard stale async validation results if a newer run started.
    if (token !== host.validationToken) {
      return host.activeErrorMessages.length === 0 && !host.invalid;
    }

    computeValidationPart1(results, errors, host, warnings);
  } finally {
    if (token === host.validationToken) {
      host.isValidating = false;
    }
  }

  if (token !== host.validationToken) {
    return host.activeErrorMessages.length === 0 && !host.invalid;
  }

  const valid = computeValidationPart3(host, errors, warnings, silent);
  return valid;
}

/** Runs part 3 of computeValidation, split out to keep each function short. */
function computeValidationPart3(
  host: SliderHost,
  errors: string[],
  warnings: string[],
  silent: boolean,
) {
  host.validationErrorList = errors;
  host.validationWarningList = warnings;
  host.syncValidity();
  host.syncHostAttrs();
  host.requestUpdate();

  const allErrors = host.activeErrorMessages;
  const valid = !host.invalid && allErrors.length === 0;
  if (!valid) {
    emitInvalidEvent(host);
    if (!silent && host.isConnected && allErrors[0]) {
      host.handleAnnouncementEnqueue('error', allErrors[0]);
    }
  }
  return valid;
}

/** Runs part 2 of computeValidation, split out to keep each function short. */
function computeValidationPart2(
  host: SliderHost,
  options: { show?: boolean; silent?: boolean } | undefined,
) {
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
  return {
    validators,
    currentExternal,
    currentRaw,
    token,
    errors,
    warnings,
    silent,
  };
}

/** Runs part 1 of computeValidation, split out to keep each function short. */
function computeValidationPart1(
  results: unknown[],
  errors: string[],
  host: SliderHost,
  warnings: string[],
) {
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

/** Executes dispatchInvalidEvent for the slider. */
export function emitInvalidEvent(host: SliderHost): void {
  const errors = host.activeErrorMessages;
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

/** Executes applyPreset for the slider. */
export function applyPreset(
  host: SliderHost,
  target: number | string | WarSliderPreset,
): boolean {
  if (host.isInteractionLocked) return false;
  const list = host.effectivePresets;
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

  if (!preset || preset.disabled) return false;
  const parsed = host.parseExternalInput(preset.value);
  if (!parsed) return false;

  applyPresetPart1(host, parsed, preset, index);
  return true;
}

/** Runs part 1 of applyPreset, split out to keep each function short. */
function applyPresetPart1(
  host: SliderHost,
  parsed: { raw: number; kind: ValueKind },
  preset: WarSliderPreset,
  index: number,
) {
  host.isTouched = true;
  const prevExternal = host.getValue();
  const prevRaw = host.internalRaw;
  const moved = host.applyRawChange(parsed.raw, {
    programmatic: false,
    source: 'user',
    cause: 'preset',
    emitInput: true,
    emitChange: true,
    feedback: true,
  });

  if (!moved && Math.abs(parsed.raw - prevRaw) < 1e-6) {
    updateInteractionStats(
      host,
      'preset',
      host.getValue(),
      host.internalRaw,
      prevExternal,
      0,
    );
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
}

/** Executes confirmWarning for the slider. */
export function handleConfirmWarning(host: SliderHost): void {
  const warnings = host.activeWarningMessages;
  if (warnings.length === 0) return;
  host.isWarningConfirmed = true;
  host.syncHostAttrs();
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
    host.handleAnnouncementEnqueue(
      'status',
      host.getMessage('sliderWarningConfirmed'),
    );
  }
}

/** Executes checkWarnTransition for the slider. */
export function handleWarnTransition(host: SliderHost): void {
  const warnings = host.activeWarningMessages;
  const active = warnings.length > 0 && !host.isWarningConfirmed;
  if (active && !host.isLastWarnActive && host.isConnected && warnings[0]) {
    host.handleAnnouncementEnqueue('error', warnings[0]);
  }
  host.isLastWarnActive = active;
}
