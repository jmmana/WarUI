import { handleEnqueueAnnouncement } from './slider-announce.js';
import { applyRawChange } from './slider-change.js';
import { syncToLinked } from './slider-feedback.js';
import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { getNormalizedStops, getBounds } from './slider-option-getters.js';
import { getEffectiveType } from './slider-locale-props.js';
import { getEffectivePrecision, getEffectiveStep } from './slider-scale-getters.js';
import { parseTypedValue, snapAndClamp } from './slider-model.js';
import { type ValueKind, formatTimeString } from './slider-constants.js';
import type { SliderHost } from './slider-host.js';
import { updateInteractionStats } from './slider-persistence.js';

/** Executes parseExternalInput for the slider. */
export function parseExternalInput(host: SliderHost, input: number | string | Date | null | undefined,): { raw: number; kind: ValueKind } | null {
  const stops = getNormalizedStops(host);
  if (stops.length > 0) {
    if (input === null || input === undefined || input === '') return null;
    const byKey = stops.findIndex(
      (s) => s.key === input || String(s.key) === String(input),
    );
    if (byKey !== -1) return { raw: byKey, kind: 'stop' };
    const byLabel = stops.findIndex((s) => s.label === String(input));
    if (byLabel !== -1) return { raw: byLabel, kind: 'stop' };
    const asNum = Number(input);
    if (Number.isFinite(asNum)) return { raw: asNum, kind: 'stop' };
    return null;
  }

  const parsed = parseTypedValue(input, getEffectiveType(host));
  if (parsed === null) return null;

  let kind: ValueKind = 'number';
  if (getEffectiveType(host) === 'date') {
    if (input instanceof Date) kind = 'date-object';
    else if (typeof input === 'string' && !/^-?\d+(\.\d+)?$/.test(input.trim()))
      kind = 'date-iso';
  } else if (getEffectiveType(host) === 'time') {
    if (typeof input === 'string' && input.includes(':'))
      kind = 'time-string';
  }
  return { raw: parsed, kind };
}

/** Executes toExternalValue for the slider. */
export function formatExternalValue(host: SliderHost, raw: number): number | string | Date {
  const stops = getNormalizedStops(host);
  if (stops.length > 0) {
    const idx = Math.min(stops.length - 1, Math.max(0, Math.round(raw)));
    return stops[idx]?.key ?? idx;
  }
  if (getEffectiveType(host) === 'date') {
    if (host.valueKind === 'date-object') return new Date(raw);
    if (host.valueKind === 'date-iso') {
      return new Date(raw).toISOString().slice(0, 10);
    }
  }
  if (getEffectiveType(host) === 'time' && host.valueKind === 'time-string') {
    return formatTimeString(raw);
  }
  return raw;
}

/** Executes resolveDefaultRaw for the slider. */
export function resolveDefaultRaw(host: SliderHost): number {
  const { min, max } = getBounds(host);
  const step = getEffectiveStep(host);
  const precision = getEffectivePrecision(host);
  const parsed = host.parseExternalInput(host.defaultValue);
  if (parsed !== null) {
    return snapAndClamp(parsed.raw, min, max, step, precision).value;
  }
  if (host.zoom) {
    const z = min <= 100 && max >= 100 ? 100 : min;
    return snapAndClamp(z, min, max, step, precision).value;
  }
  if (host.speed) {
    const def = host.effectiveSpeedConfig.defaultSpeed;
    return snapAndClamp(def, min, max, step, precision).value;
  }
  if (host.neutralStart) {
    return snapAndClamp((min + max) / 2, min, max, step, precision).value;
  }
  return snapAndClamp(min, min, max, step, precision).value;
}

/** Executes getValue for the slider. */
export function getValue(host: SliderHost): number | string | Date {
  return formatExternalValue(host, host.internalRaw);
}

/** Executes getRawValue for the slider. */
export function getRawValue(host: SliderHost): number {
  return host.internalRaw;
}

/** Executes getDefaultValue for the slider. */
export function getDefaultValue(host: SliderHost): number | string | Date {
  return formatExternalValue(host, resolveDefaultRaw(host));
}

/** Executes setValue for the slider. */
export function setValue(host: SliderHost, next: number | string | Date, options?: { silent?: boolean },): boolean {
  const parsed = host.parseExternalInput(next);
  if (parsed === null) return false;
  host.valueKind = parsed.kind;
  return applyRawChange(host, parsed.raw, {
    programmatic: true,
    source: 'programmatic',
    cause: 'programmatic',
    emitInput: !options?.silent,
    emitChange: !options?.silent,
  });
}

/** Executes stepUp for the slider. */
export function applyStepUp(host: SliderHost, steps = 1): boolean {
  if (!Number.isFinite(steps) || steps === 0) return false;
  return applyRawChange(host, 
    host.internalRaw + steps * getEffectiveStep(host),
    {
      programmatic: true,
      source: 'programmatic',
      cause: 'programmatic',
      emitInput: true,
      emitChange: true,
    },
  );
}

/** Executes stepDown for the slider. */
export function applyStepDown(host: SliderHost, steps = 1): boolean {
  if (!Number.isFinite(steps) || steps === 0) return false;
  return applyRawChange(host, 
    host.internalRaw - steps * getEffectiveStep(host),
    {
      programmatic: true,
      source: 'programmatic',
      cause: 'programmatic',
      emitInput: true,
      emitChange: true,
    },
  );
}

/** Executes reset for the slider. */
export function applyReset(host: SliderHost): boolean {
  const defaultRaw = resolveDefaultRaw(host);
  const prevExternal = host.getValue();
  const prevRaw = host.internalRaw;
  const changed = defaultRaw !== host.internalRaw;
  host.cancelDebounce();
  host.isDirty = false;
  host.isTouched = false;
  host.hasExplicitValue = false;
  host.isValidationShown = false;
  host.validationErrorList = [];
  host.validationWarningList = [];
  host.isWarningConfirmed = false;
  host.submitStatus = 'idle';
  host.submitMessage = '';
  host.linkMessage = '';
  host.clearPersistedValue();

  if (!host.controlled) {
    host.internalRaw = defaultRaw;
    host.value =
      host.defaultValue !== null &&
      host.defaultValue !== undefined &&
      host.defaultValue !== ''
        ? formatExternalValue(host, defaultRaw)
        : null;
    syncFormValue(host);
    syncValidity(host);
    syncHostAttrs(host);
    syncToLinked(host);
    host.requestUpdate();
  }

  emitResetChange(host, changed, defaultRaw, prevExternal, prevRaw);
  return changed;
}

/** Emits the reset change event and announcement, or only syncs attributes when nothing changed. */
function emitResetChange(host: SliderHost, changed: boolean, defaultRaw: number, prevExternal: string | number | Date, prevRaw: number) {
  if (changed) {
    const nextExternal = formatExternalValue(host, defaultRaw);
    updateInteractionStats(host, 'reset', nextExternal, defaultRaw, prevExternal, defaultRaw - prevRaw);
    emitSliderEvent(host, 'war-slider-change', {
      value: nextExternal,
      rawValue: defaultRaw,
      previousValue: prevExternal,
      programmatic: true,
      source: 'reset',
      cause: 'reset',
    });
    if (host.isConnected) {
      handleEnqueueAnnouncement(host, 
        'status',
        host.getMessage('sliderReset', { value: host.getFormattedValue(true) }),
      );
    }
  } else {
    syncHostAttrs(host);
  }
}
