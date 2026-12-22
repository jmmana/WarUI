import {
  evaluateValidatorList,
  sliceTextByUnits,
  normalizeValidateOn,
} from './text-area-helpers.js';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { ValidationDraft, ValidationLimits } from './text-area-validation-rules.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Collects the soft limit warning and returns whether the value is over the soft limit. @exception default-path */
export function collectSoftLimitWarning(
  host: WarTextAreaHost,
  draft: ValidationDraft,
  limits: ValidationLimits,
): boolean {
  const { softLim, charCount } = limits;
  const overSoftLimit = softLim !== undefined && charCount > softLim;
  if (!overSoftLimit || softLim === undefined) return overSoftLimit;
  draft.warnings.push(
    getMessage(host, 'textAreaSoftLimitExceeded', {
      over: charCount - softLim,
      count: charCount,
      max: softLim,
    }),
  );
  const { splitIndex } = sliceTextByUnits(host.value, softLim, limits.mode, limits.locale);
  if (splitIndex < host.value.length) {
    draft.highlights.push({ start: splitIndex, end: host.value.length, kind: 'overflow' });
  }
  return overSoftLimit;
}

/** Collects the warn text, the soft limit warning, the warn rules and the transient notice. @exception default-path */
export function collectWarnings(
  host: WarTextAreaHost,
  draft: ValidationDraft,
  limits: ValidationLimits,
): boolean {
  if (host.warn.trim()) {
    draft.warnings.push(host.warn.trim());
  }
  const overSoftLimit = collectSoftLimitWarning(host, draft, limits);
  if (Array.isArray(host.warnRules) && host.warnRules.length > 0) {
    try {
      const evaluatedWarns = evaluateValidatorList(host.value, host.warnRules, '');
      for (let i = 0; i < evaluatedWarns.messages.length; i += 1) {
        const msg = evaluatedWarns.messages[i]!;
        const sug = evaluatedWarns.suggestions[i];
        draft.warnings.push(sug ? `${msg} ${sug}` : msg);
      }
    } catch (err) {
      handleCaptureBoundaryError(host, 'warnRules', err);
    }
  }
  if (host.transientNotice) {
    draft.warnings.push(host.transientNotice);
  }
  return overSoftLimit;
}

/** Adds the highlights of the open find panel matches, capped at 200. @exception default-path */
export function collectFindHighlights(host: WarTextAreaHost, draft: ValidationDraft): void {
  if (!(host.findOpen && host.findQuery && host.findMatches.length > 0)) return;
  const capped = host.findMatches.slice(0, 200);
  for (let i = 0; i < capped.length; i += 1) {
    const match = capped[i]!;
    draft.highlights.push({
      start: match.start,
      end: match.end,
      kind: i === host.findCurrentIndex ? 'find-current' : 'find',
    });
  }
}

/** Picks the errors to show: the external and async errors, plus the rule errors once the validate timing allows. @exception default-path */
export function selectVisibleErrors(host: WarTextAreaHost, draft: ValidationDraft): string[] {
  const timing = normalizeValidateOn(host.validateOn);
  const shouldShowRuleErrors =
    timing === 'always' || host.reported ||
    (timing === 'blur' && host.touched) ||
    (timing === 'input' && (host.dirty || host.touched));
  const externalError = host.error.trim();
  const visibleErrors: string[] = [];
  if (externalError) visibleErrors.push(externalError);
  if (host.asyncResult && !host.asyncResult.valid) {
    const asyncMsg =
      host.asyncResult.message?.trim() || getMessage(host, 'textAreaPatternMismatch');
    if (!visibleErrors.includes(asyncMsg)) visibleErrors.push(asyncMsg);
  }
  if (shouldShowRuleErrors) {
    for (const err of draft.ruleErrors) {
      if (!visibleErrors.includes(err)) visibleErrors.push(err);
    }
  }
  return visibleErrors;
}
