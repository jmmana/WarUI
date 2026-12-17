import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import {
  normalizeCountMode,
  countText,
  countWords,
  countLines,
  normalizeNonNegativeLimit,
  normalizePositiveLimit,
  normalizeLineLimitMode,
  normalizeWarnThreshold,
  type WarTextAreaHighlightKind,
  checkLineLimits,
  testPatternAttribute,
  evaluateValidatorList,
  normalizeBlocklist,
  findBlocklistMatches,
  sliceTextByUnits,
  normalizeValidateOn,
} from './text-area-helpers.js';
import { isBuiltinPattern } from './text-area-patterns-helpers.js';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Compute validation state for the text area. */
export function computeValidationState(
  host: WarTextAreaHost,
): ValidationSnapshot {
  const locale = getLocale(host);
  const mode = normalizeCountMode(host.countMode);
  const charCount = countText(host.value, mode, locale);
  const wordCount = host.showWords ? countWords(host.value, locale) : 0;
  const lineCount =
    host.showLines || host.maxLines !== undefined ? countLines(host.value) : 0;

  const box = resolveEffectiveBoxConfig(host);
  const softLim = normalizeNonNegativeLimit(host.softLimit);
  const hardLim =
    normalizeNonNegativeLimit(host.hardLimit) ??
    normalizeNonNegativeLimit(box.maxLength);
  const minLen = normalizeNonNegativeLimit(host.minLength);
  const maxLinesLim = normalizePositiveLimit(host.maxLines);
  const maxLineLenLim = normalizePositiveLimit(host.maxLineLength);
  const lineMode = normalizeLineLimitMode(host.lineLimitMode);
  const threshold = normalizeWarnThreshold(host.warnThreshold);

  const ruleErrors: string[] = [];
  const warnings: string[] = [];
  const highlights: {
    start: number;
    end: number;
    kind: WarTextAreaHighlightKind;
  }[] = [];

  let isValueMissing = false;
  let isTooShort = false;
  let isTooLong = false;
  let isPatternMismatch = false;
  let isCustomError = false;

  const externalError = host.error.trim();
  if (externalError) {
    ruleErrors.push(externalError);
    isCustomError = true;
  }

  if (host.emailGuardError) {
    ruleErrors.push(host.emailGuardError);
    isCustomError = true;
  }

  if (host.required && host.value.trim().length === 0) {
    isValueMissing = true;
    ruleErrors.push(getMessage(host, 'textAreaRequired'));
  } else if (
    minLen !== undefined &&
    minLen > 0 &&
    host.value.length > 0 &&
    (host.value.trim().length === 0 || charCount < minLen)
  ) {
    isTooShort = true;
    const effectiveCount = host.value.trim().length === 0 ? 0 : charCount;
    ruleErrors.push(
      getMessage(host, 'textAreaMinLength', {
        min: minLen,
        count: effectiveCount,
      }),
    );
  }

  if (hardLim !== undefined && charCount > hardLim) {
    isTooLong = true;
    ruleErrors.push(getMessage(host, 'textAreaLimitReached', { max: hardLim }));
  }

  if (maxLinesLim !== undefined || maxLineLenLim !== undefined) {
    const lineCheck = checkLineLimits(
      host.value,
      maxLinesLim,
      maxLineLenLim,
      mode,
      locale,
    );
    if (lineCheck.exceededLines && maxLinesLim !== undefined) {
      const msg = getMessage(host, 'textAreaMaxLinesExceeded', {
        max: maxLinesLim,
        count: lineCheck.lineCount,
      });
      if (lineMode === 'flag') {
        isCustomError = true;
        ruleErrors.push(msg);
      }
    }
    if (
      lineCheck.firstOverlongLine !== undefined &&
      maxLineLenLim !== undefined
    ) {
      const msg = getMessage(host, 'textAreaMaxLineLengthExceeded', {
        line: lineCheck.firstOverlongLine,
        max: maxLineLenLim,
      });
      if (lineMode === 'flag') {
        isCustomError = true;
        ruleErrors.push(msg);
      }
    }
  }

  if (
    host.pattern &&
    !isBuiltinPattern(host.pattern) &&
    host.value.length > 0 &&
    !testPatternAttribute(host.value, host.pattern)
  ) {
    isPatternMismatch = true;
    ruleErrors.push(
      host.patternMessage.trim() || getMessage(host, 'textAreaPatternMismatch'),
    );
  }

  if (Array.isArray(host.validators) && host.validators.length > 0) {
    try {
      const evaluated = evaluateValidatorList(
        host.value,
        host.validators,
        getMessage(host, 'textAreaPatternMismatch'),
      );
      if (evaluated.messages.length > 0) {
        isCustomError = true;
        ruleErrors.push(...evaluated.messages);
      }
      for (const range of evaluated.highlights) {
        highlights.push({ ...range, kind: 'error' });
      }
    } catch (err) {
      handleCaptureBoundaryError(host, 'validators', err);
    }
  }

  const blockTerms = normalizeBlocklist(host.blocklist);
  if (blockTerms.length > 0 && !host.sanitizeBlocklist) {
    const matches = findBlocklistMatches(host.value, blockTerms, locale);
    if (matches.length > 0) {
      isCustomError = true;
      ruleErrors.push(
        host.blocklistMessage.trim() ||
          getMessage(host, 'textAreaBlocklistFlagged', {
            count: matches.length,
          }),
      );
      for (const match of matches) {
        highlights.push({
          start: match.start,
          end: match.end,
          kind: 'blocklist',
        });
      }
    }
  }

  if (host.asyncResult && !host.asyncResult.valid) {
    isCustomError = true;
    ruleErrors.push(
      host.asyncResult.message?.trim() ||
        getMessage(host, 'textAreaPatternMismatch'),
    );
    for (const range of host.asyncResult.highlights ?? []) {
      highlights.push({ ...range, kind: 'error' });
    }
  }

  // Warnings & soft checks (never block validity)
  if (host.warn.trim()) {
    warnings.push(host.warn.trim());
  }

  const overSoftLimit = softLim !== undefined && charCount > softLim;
  if (overSoftLimit && softLim !== undefined) {
    warnings.push(
      getMessage(host, 'textAreaSoftLimitExceeded', {
        over: charCount - softLim,
        count: charCount,
        max: softLim,
      }),
    );
    const { splitIndex } = sliceTextByUnits(host.value, softLim, mode, locale);
    if (splitIndex < host.value.length) {
      highlights.push({
        start: splitIndex,
        end: host.value.length,
        kind: 'overflow',
      });
    }
  }

  if (Array.isArray(host.warnRules) && host.warnRules.length > 0) {
    try {
      const evaluatedWarns = evaluateValidatorList(
        host.value,
        host.warnRules,
        '',
      );
      for (let i = 0; i < evaluatedWarns.messages.length; i += 1) {
        const msg = evaluatedWarns.messages[i]!;
        const sug = evaluatedWarns.suggestions[i];
        warnings.push(sug ? `${msg} ${sug}` : msg);
      }
    } catch (err) {
      handleCaptureBoundaryError(host, 'warnRules', err);
    }
  }

  if (host.transientNotice) {
    warnings.push(host.transientNotice);
  }

  if (host.findOpen && host.findQuery && host.findMatches.length > 0) {
    const capped = host.findMatches.slice(0, 200);
    for (let i = 0; i < capped.length; i += 1) {
      const match = capped[i]!;
      highlights.push({
        start: match.start,
        end: match.end,
        kind: i === host.findCurrentIndex ? 'find-current' : 'find',
      });
    }
  }

  const timing = normalizeValidateOn(host.validateOn);
  const shouldShowRuleErrors =
    timing === 'always' ||
    host.reported ||
    (timing === 'blur' && host.touched) ||
    (timing === 'input' && (host.dirty || host.touched));

  const visibleErrors: string[] = [];
  if (externalError) visibleErrors.push(externalError);
  if (host.asyncResult && !host.asyncResult.valid) {
    const asyncMsg =
      host.asyncResult.message?.trim() ||
      getMessage(host, 'textAreaPatternMismatch');
    if (!visibleErrors.includes(asyncMsg)) visibleErrors.push(asyncMsg);
  }
  if (shouldShowRuleErrors) {
    for (const err of ruleErrors) {
      if (!visibleErrors.includes(err)) visibleErrors.push(err);
    }
  }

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

  return {
    charCount,
    wordCount,
    lineCount,
    ruleErrors,
    visibleErrors,
    warnings,
    highlights,
    valueMissing: isValueMissing,
    tooShort: isTooShort,
    tooLong: isTooLong,
    patternMismatch: isPatternMismatch,
    customError: isCustomError,
    valid: ruleErrors.length === 0,
    nearLimit,
    atHardLimit,
    overSoftLimit,
    remainingToLimit,
    activeLimit,
  };
}
