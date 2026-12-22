import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import {
  normalizeNonNegativeLimit,
  getPositiveLimit,
  normalizeLineLimitMode,
  normalizeCountMode,
  checkLineLimits,
  testPatternAttribute,
  evaluateValidatorList,
  normalizeBlocklist,
  findBlocklistMatches,
} from './text-area-helpers.js';
import { isBuiltinPattern } from './text-area-patterns-helpers.js';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** The limits and counts one validation pass checks the value against. */
export interface ValidationLimits {
  mode: ReturnType<typeof normalizeCountMode>;
  locale: string;
  charCount: number;
  softLim: number | undefined;
  hardLim: number | undefined;
  minLen: number | undefined;
  maxLinesLim: number | undefined;
  maxLineLenLim: number | undefined;
  lineMode: ReturnType<typeof normalizeLineLimitMode>;
}

/** The flags and messages one validation pass collects. */
export interface ValidationDraft {
  ruleErrors: string[];
  warnings: string[];
  highlights: ValidationSnapshot['highlights'];
  isValueMissing: boolean;
  isTooShort: boolean;
  isTooLong: boolean;
  isPatternMismatch: boolean;
  isCustomError: boolean;
}

/** Creates an empty draft for one validation pass. @exception default-path */
export function createValidationDraft(): ValidationDraft {
  return {
    ruleErrors: [],
    warnings: [],
    highlights: [],
    isValueMissing: false,
    isTooShort: false,
    isTooLong: false,
    isPatternMismatch: false,
    isCustomError: false,
  };
}

/** Reads the configured limits, falling back to the effective box max length for the hard limit. @exception default-path */
export function readValidationLimits(
  host: WarTextAreaHost,
  mode: ValidationLimits['mode'],
  locale: string,
  charCount: number,
): ValidationLimits {
  const box = resolveEffectiveBoxConfig(host);
  return {
    mode,
    locale,
    charCount,
    softLim: normalizeNonNegativeLimit(host.softLimit),
    hardLim:
      normalizeNonNegativeLimit(host.hardLimit) ??
      normalizeNonNegativeLimit(box.maxLength),
    minLen: normalizeNonNegativeLimit(host.minLength),
    maxLinesLim: getPositiveLimit(host.maxLines),
    maxLineLenLim: getPositiveLimit(host.maxLineLength),
    lineMode: normalizeLineLimitMode(host.lineLimitMode),
  };
}

/** Collects the external error and the email guard error. @exception default-path */
export function collectExternalErrors(host: WarTextAreaHost, draft: ValidationDraft): void {
  const externalError = host.error.trim();
  if (externalError) {
    draft.ruleErrors.push(externalError);
    draft.isCustomError = true;
  }
  if (host.emailGuardError) {
    draft.ruleErrors.push(host.emailGuardError);
    draft.isCustomError = true;
  }
}

/** Collects the required, minimum length and hard limit errors. @exception default-path */
export function collectLengthErrors(
  host: WarTextAreaHost,
  draft: ValidationDraft,
  limits: ValidationLimits,
): void {
  const { minLen, hardLim, charCount } = limits;
  if (host.required && host.value.trim().length === 0) {
    draft.isValueMissing = true;
    draft.ruleErrors.push(getMessage(host, 'textAreaRequired'));
  } else if (
    minLen !== undefined &&
    minLen > 0 && host.value.length > 0 &&
    (host.value.trim().length === 0 || charCount < minLen)
  ) {
    draft.isTooShort = true;
    const effectiveCount = host.value.trim().length === 0 ? 0 : charCount;
    draft.ruleErrors.push(
      getMessage(host, 'textAreaMinLength', { min: minLen, count: effectiveCount }),
    );
  }
  if (hardLim !== undefined && charCount > hardLim) {
    draft.isTooLong = true;
    draft.ruleErrors.push(getMessage(host, 'textAreaLimitReached', { max: hardLim }));
  }
}

/** Collects the maximum lines and maximum line length errors when the limit mode is `flag`. @exception default-path */
export function collectLineLimitErrors(
  host: WarTextAreaHost,
  draft: ValidationDraft,
  limits: ValidationLimits,
): void {
  const { maxLinesLim, maxLineLenLim, lineMode } = limits;
  if (maxLinesLim === undefined && maxLineLenLim === undefined) return;
  const lineCheck = checkLineLimits(
    host.value,
    maxLinesLim,
    maxLineLenLim,
    limits.mode,
    limits.locale,
  );
  if (lineCheck.exceededLines && maxLinesLim !== undefined) {
    const msg = getMessage(host, 'textAreaMaxLinesExceeded', {
      max: maxLinesLim,
      count: lineCheck.lineCount,
    });
    if (lineMode === 'flag') {
      draft.isCustomError = true;
      draft.ruleErrors.push(msg);
    }
  }
  if (lineCheck.firstOverlongLine !== undefined && maxLineLenLim !== undefined) {
    const msg = getMessage(host, 'textAreaMaxLineLengthExceeded', {
      line: lineCheck.firstOverlongLine,
      max: maxLineLenLim,
    });
    if (lineMode === 'flag') {
      draft.isCustomError = true;
      draft.ruleErrors.push(msg);
    }
  }
}

/** Collects the pattern mismatch error and the custom validator errors. @exception default-path */
export function collectPatternErrors(host: WarTextAreaHost, draft: ValidationDraft): void {
  if (
    host.pattern &&
    !isBuiltinPattern(host.pattern) && host.value.length > 0 &&
    !testPatternAttribute(host.value, host.pattern)
  ) {
    draft.isPatternMismatch = true;
    draft.ruleErrors.push(
      host.patternMessage.trim() || getMessage(host, 'textAreaPatternMismatch'),
    );
  }
  if (!Array.isArray(host.validators) || host.validators.length === 0) return;
  try {
    const evaluated = evaluateValidatorList(
      host.value,
      host.validators,
      getMessage(host, 'textAreaPatternMismatch'),
    );
    if (evaluated.messages.length > 0) {
      draft.isCustomError = true;
      draft.ruleErrors.push(...evaluated.messages);
    }
    for (const range of evaluated.highlights) {
      draft.highlights.push({ ...range, kind: 'error' });
    }
  } catch (err) {
    handleCaptureBoundaryError(host, 'validators', err);
  }
}

/** Collects the blocklist errors and the async validation error. @exception default-path */
export function collectBlocklistAndAsyncErrors(
  host: WarTextAreaHost,
  draft: ValidationDraft,
  locale: string,
): void {
  const blockTerms = normalizeBlocklist(host.blocklist);
  if (blockTerms.length > 0 && !host.sanitizeBlocklist) {
    const matches = findBlocklistMatches(host.value, blockTerms, locale);
    if (matches.length > 0) {
      draft.isCustomError = true;
      draft.ruleErrors.push(
        host.blocklistMessage.trim() ||
          getMessage(host, 'textAreaBlocklistFlagged', { count: matches.length }),
      );
      for (const match of matches) {
        draft.highlights.push({ start: match.start, end: match.end, kind: 'blocklist' });
      }
    }
  }
  if (host.asyncResult && !host.asyncResult.valid) {
    draft.isCustomError = true;
    draft.ruleErrors.push(
      host.asyncResult.message?.trim() || getMessage(host, 'textAreaPatternMismatch'),
    );
    for (const range of host.asyncResult.highlights ?? []) {
      draft.highlights.push({ ...range, kind: 'error' });
    }
  }
}
