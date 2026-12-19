// --- Area 05: Forms, validation, presets, warnings, linked constraints, persistence, stats ---

export type WarSliderSubmitAs = 'string' | 'number' | 'percentage' | 'json';


export type WarSliderValidateOn =
  | 'blur'
  | 'change'
  | 'input'
  | 'submit'
  | 'always';


export type WarSliderCommitOn = 'change' | 'release' | 'immediate';


export type WarSliderValidationSeverity = 'error' | 'warning';


export interface WarSliderValidationResult {
  valid: boolean;
  message?: string;
  severity?: WarSliderValidationSeverity;
}


export interface WarSliderPreset {
  label: string;
  value: number | string | Date;
  description?: string;
  disabled?: boolean;
}


export interface WarSliderWarnRange {
  min?: number;
  max?: number;
}


export type WarSliderPersistStorage = 'local' | 'session' | 'none';


export interface WarSliderStats {
  interactions: number;
  changes: number;
  drags: number;
  keyPresses: number;
  wheelSteps: number;
  buttonClicks: number;
  presetSelections: number;
  resets: number;
  minValue: number | null;
  maxValue: number | null;
  lastValue: number | null;
  lastInteractionAt: number | null;
}


/** Attribute converter for `warn`: boolean presence, `'false'`, or numeric threshold. */
export const warnConverter = {
  fromAttribute(value: string | null): boolean | number {
    if (value === null) return false;
    const trimmed = value.trim().toLowerCase();
    if (trimmed === '' || trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : true;
  },
  toAttribute(value: unknown): string | null {
    if (value === true) return '';
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    return null;
  },
};


export interface WarnEvaluation {
  active: boolean;
  message: string;
}


/** Evaluates a custom warn callback, treating errors as inactive. */
function evaluateWarnCallback(warn: (value: number | string | Date, rawValue: number) => boolean | string | null | undefined, externalValue: number | string | Date, rawValue: number, defaultMessage: string): WarnEvaluation {
  try {
    const result = warn(externalValue, rawValue);
    if (typeof result === 'string' && result.trim().length > 0) {
      return { active: true, message: result.trim() };
    }
    if (result === true) {
      return { active: true, message: defaultMessage };
    }
  } catch {
    return { active: false, message: '' };
  }
  return { active: false, message: '' };
}


/** Evaluates a `warn` prop against the current slider value. */
export function evaluateWarnCondition(
  warn:
    | boolean
    | number
    | WarSliderWarnRange
    | ((
        value: number | string | Date,
        rawValue: number,
      ) => boolean | string | null | undefined)
    | null
    | undefined,
  externalValue: number | string | Date,
  rawValue: number,
  defaultMessage: string,
): WarnEvaluation {
  if (warn === null || warn === undefined || warn === false) {
    return { active: false, message: '' };
  }
  if (warn === true) {
    return { active: true, message: defaultMessage };
  }
  if (typeof warn === 'number') {
    if (Number.isFinite(warn) && rawValue >= warn) {
      return { active: true, message: defaultMessage };
    }
    return { active: false, message: '' };
  }
  if (typeof warn === 'function') return evaluateWarnCallback(warn, externalValue, rawValue, defaultMessage);
  if (typeof warn === 'object') {
    const belowMin =
      typeof warn.min === 'number' &&
      Number.isFinite(warn.min) &&
      rawValue < warn.min;
    const aboveMax =
      typeof warn.max === 'number' &&
      Number.isFinite(warn.max) &&
      rawValue > warn.max;
    if (belowMin || aboveMax) {
      return { active: true, message: defaultMessage };
    }
  }
  return { active: false, message: '' };
}


export interface LinkedPeerSpec {
  value: number;
  min: number;
  max: number;
  step: number;
  precision: number;
  locked: boolean;
}


export interface LinkedRebalanceResult {
  /** Adjusted value for the active slider (may be clamped if peers cannot absorb the full change). */
  activeValue: number;
  /** New values for peers in the same order as input. */
  peerValues: number[];
  /** True if the active slider was constrained by peer bounds or locks. */
  constrained: boolean;
}
