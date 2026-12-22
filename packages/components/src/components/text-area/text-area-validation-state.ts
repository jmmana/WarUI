import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import {
  normalizeCountMode,
  countText,
  countWords,
  countLines,
  normalizeWarnThreshold,
} from './text-area-helpers.js';
import { getLocale } from './text-area-i18n-messages.js';
import {
  createValidationDraft,
  readValidationLimits,
  collectExternalErrors,
  collectLengthErrors,
  collectLineLimitErrors,
  collectPatternErrors,
  collectBlocklistAndAsyncErrors,
  type ValidationLimits,
} from './text-area-validation-rules.js';
import {
  collectWarnings,
  collectFindHighlights,
  selectVisibleErrors,
} from './text-area-validation-warnings.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Computes how close the value is to its limit. @exception default-path */
export function computeLimitState(
  host: WarTextAreaHost,
  limits: ValidationLimits,
  overSoftLimit: boolean,
): Pick<
  ValidationSnapshot,
  'nearLimit' | 'atHardLimit' | 'overSoftLimit' | 'remainingToLimit' | 'activeLimit'
> {
  const { softLim, hardLim, charCount } = limits;
  const threshold = normalizeWarnThreshold(host.warnThreshold);
  const activeLimit = softLim ?? hardLim;
  const remainingToLimit =
    activeLimit !== undefined ? activeLimit - charCount : undefined;
  const atHardLimit = hardLim !== undefined && charCount >= hardLim;
  const nearLimit =
    activeLimit !== undefined &&
    activeLimit > 0 &&
    charCount >= Math.ceil(activeLimit * threshold) &&
    charCount <= activeLimit &&
    !overSoftLimit;
  return { nearLimit, atHardLimit, overSoftLimit, remainingToLimit, activeLimit };
}

/** Compute validation state for the text area. @exception default-path */
export function computeValidationState( host: WarTextAreaHost, ): ValidationSnapshot {
  const locale = getLocale(host);
  const mode = normalizeCountMode(host.countMode);
  const charCount = countText(host.value, mode, locale);
  const wordCount = host.showWords ? countWords(host.value, locale) : 0;
  const lineCount = host.showLines || host.maxLines !== undefined
      ? countLines(host.value)
      : 0;
  const limits = readValidationLimits(host, mode, locale, charCount);
  const draft = createValidationDraft();
  collectExternalErrors(host, draft);
  collectLengthErrors(host, draft, limits);
  collectLineLimitErrors(host, draft, limits);
  collectPatternErrors(host, draft);
  collectBlocklistAndAsyncErrors(host, draft, locale);
  const overSoftLimit = collectWarnings(host, draft, limits);
  collectFindHighlights(host, draft);
  return {
    charCount,
    wordCount,
    lineCount,
    ruleErrors: draft.ruleErrors,
    visibleErrors: selectVisibleErrors(host, draft),
    warnings: draft.warnings,
    highlights: draft.highlights,
    valueMissing: draft.isValueMissing,
    tooShort: draft.isTooShort,
    tooLong: draft.isTooLong,
    patternMismatch: draft.isPatternMismatch,
    customError: draft.isCustomError,
    valid: draft.ruleErrors.length === 0,
    ...computeLimitState(host, limits, overSoftLimit),
  };
}
