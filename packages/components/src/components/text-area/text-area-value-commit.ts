import {
  type WarTextAreaEventSource,
  normalizeCountMode,
  getPositiveLimit,
  normalizeLineLimitMode,
  enforceLineLimitsOnText,
  normalizeBlocklist,
  findBlocklistMatches,
  sanitizeBlocklistMatches,
  normalizeNonNegativeLimit,
  countText,
  sliceTextByUnits,
  getClampedSelectionIndex,
} from './text-area-helpers.js';
import type { WarTextAreaInputDetail } from './text-area-event-types.js';
import { extractEmailBodyWithoutSignature } from './text-area-patterns-helpers.js';
import { getReconciledMentionTokens } from './text-area-editing-helpers.js';
import { getReconciledAnnotations } from './text-area-collaboration-helpers.js';
import {
  resolveEffectiveBoxConfig,
  syncAutoGrow,
} from './text-area-layout-sizing.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import {
  emitWarChange,
  handleScheduleAsyncValidation,
} from './text-area-validation-events.js';
import { applySelectionToElement } from './text-area-selection.js';
import { syncFormValue, syncHostFlags } from './text-area-form-integration.js';
import { handleRecordHistoryStep } from './text-area-history.js';
import { updateFindMatches } from './text-area-find-replace.js';
import { handleScheduleAutosave } from './text-area-drafts.js';
import { emitMentionsIfChanged } from './text-area-mentions.js';
import { syncActiveLanguageTranslation } from './text-area-patterns-language.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Commit edited value for the text area. */
export function applyEditedValue(
  host: WarTextAreaHost,
  rawNext: string,
  rawStart: number,
  rawEnd: number,
  source: WarTextAreaEventSource,
  options: {
    groupKind?: 'insert' | 'delete' | 'discrete';
    notice?: string;
    skipEnforce?: boolean;
  } = {},
): { applied: boolean; value: string; caretStart: number; caretEnd: number } {
  const locale = getLocale(host);
  const mode = normalizeCountMode(host.countMode);
  let proposed = rawNext;
  const previous = host.value;
  let caretStart = rawStart;
  let caretEnd = rawEnd;
  let notice = options.notice ?? '';

  if (!options.skipEnforce) {
    const maxLinesLim = getPositiveLimit(host.maxLines);
    const maxLineLenLim = getPositiveLimit(host.maxLineLength);
    if (
      normalizeLineLimitMode(host.lineLimitMode) === 'block' &&
      (maxLinesLim !== undefined || maxLineLenLim !== undefined)
    ) {
      const enforced = enforceLineLimitsOnText(
        proposed,
        maxLinesLim,
        maxLineLenLim,
        mode,
        locale,
      );
      if (enforced.linesTruncated && maxLinesLim !== undefined) {
        proposed = enforced.text;
        notice = getMessage(host, 'textAreaMaxLines', { max: maxLinesLim });
      } else if (enforced.lineLengthTruncated && maxLineLenLim !== undefined) {
        proposed = enforced.text;
        notice = getMessage(host, 'textAreaMaxLineLength', {
          max: maxLineLenLim,
        });
      }
    }

    const blockTerms = normalizeBlocklist(host.blocklist);
    if (host.sanitizeBlocklist && blockTerms.length > 0) {
      const matches = findBlocklistMatches(proposed, blockTerms, locale);
      if (matches.length > 0) {
        proposed = sanitizeBlocklistMatches(proposed, matches);
        let removedBeforeStart = 0;
        let removedBeforeEnd = 0;
        for (const m of matches) {
          if (m.end <= caretStart) removedBeforeStart += m.end - m.start;
          else if (m.start < caretStart)
            removedBeforeStart += caretStart - m.start;
          if (m.end <= caretEnd) removedBeforeEnd += m.end - m.start;
          else if (m.start < caretEnd) removedBeforeEnd += caretEnd - m.start;
        }
        caretStart = Math.max(0, caretStart - removedBeforeStart);
        caretEnd = Math.max(caretStart, caretEnd - removedBeforeEnd);
        notice = getMessage(host, 'textAreaBlocklistRemoved', {
          count: matches.length,
        });
      }
    }

    const effectiveHardLimit =
      normalizeNonNegativeLimit(host.hardLimit) ??
      normalizeNonNegativeLimit(resolveEffectiveBoxConfig(host).maxLength);
    if (
      effectiveHardLimit !== undefined &&
      countText(proposed, mode, locale) > effectiveHardLimit
    ) {
      proposed = sliceTextByUnits(
        proposed,
        effectiveHardLimit,
        mode,
        locale,
      ).sliced;
      caretStart = getClampedSelectionIndex(caretStart, proposed.length);
      caretEnd = getClampedSelectionIndex(caretEnd, proposed.length);
      host.announce(
        getMessage(host, 'textAreaLimitReached', { max: effectiveHardLimit }),
      );
    }
  }

  caretStart = getClampedSelectionIndex(caretStart, proposed.length);
  caretEnd = getClampedSelectionIndex(caretEnd, proposed.length);

  if (host.controlled) {
    const allowed = host.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: proposed,
        previousValue: previous,
        programmatic: source === 'programmatic',
        source,
      },
      { cancelable: true },
    );
    if (allowed && proposed !== previous) {
      emitWarChange(host, {
        value: proposed,
        previousValue: previous,
        programmatic: source === 'programmatic',
        source,
      });
    }

    const textarea = host.textareaElement;
    if (textarea) {
      if (host.value === proposed) {
        if (textarea.value !== proposed) textarea.value = proposed;
        host.savedSelection = { start: caretStart, end: caretEnd };
        applySelectionToElement(host, caretStart, caretEnd);
      } else {
        textarea.value = host.value;
        const cs = getClampedSelectionIndex(caretStart, host.value.length);
        const ce = getClampedSelectionIndex(caretEnd, host.value.length);
        host.savedSelection = { start: cs, end: ce };
        applySelectionToElement(host, cs, ce);
      }
    }
    if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
    return {
      applied: host.value === proposed,
      value: host.value,
      caretStart,
      caretEnd,
    };
  }

  host.pendingInternalValue = proposed;
  host.value = proposed;
  const allowed = host.emit<WarTextAreaInputDetail>(
    'text-area-input',
    {
      value: proposed,
      previousValue: previous,
      programmatic: source === 'programmatic',
      source,
    },
    { cancelable: true },
  );

  if (!allowed) {
    host.pendingInternalValue = previous;
    host.value = previous;
    const textarea = host.textareaElement;
    if (textarea && textarea.value !== previous) {
      textarea.value = previous;
    }
    const prevStart = getClampedSelectionIndex(
      host.selectionStart ?? previous.length,
      previous.length,
    );
    const prevEnd = getClampedSelectionIndex(
      host.selectionEnd ?? prevStart,
      previous.length,
    );
    host.savedSelection = { start: prevStart, end: prevEnd };
    applySelectionToElement(host, prevStart, prevEnd);
    syncFormValue(host);
    syncHostFlags(host);
    return {
      applied: false,
      value: previous,
      caretStart: prevStart,
      caretEnd: prevEnd,
    };
  }

  host.transientNotice = notice;
  if (host.emailGuardError) {
    const bodyOnly = extractEmailBodyWithoutSignature(proposed, host.signature);
    if (bodyOnly) host.emailGuardError = '';
  }
  syncActiveLanguageTranslation(host, proposed);
  host.selectionStart = caretStart;
  host.selectionEnd = caretEnd;
  handleRecordHistoryStep(
    host,
    proposed,
    caretStart,
    caretEnd,
    options.groupKind ?? 'discrete',
  );
  host.mentionTokens = getReconciledMentionTokens(host.mentionTokens, proposed);
  host.annotations = getReconciledAnnotations(host.annotations, previous, proposed);

  const textarea = host.textareaElement;
  if (textarea && textarea.value !== proposed) {
    textarea.value = proposed;
  }
  host.savedSelection = { start: caretStart, end: caretEnd };
  applySelectionToElement(host, caretStart, caretEnd);
  syncFormValue(host);
  syncHostFlags(host);
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  if (host.asyncValidator) handleScheduleAsyncValidation(host, proposed);
  if (host.findOpen && host.findQuery) {
    updateFindMatches(host, false);
  }
  handleScheduleAutosave(host);
  emitMentionsIfChanged(host);
  if (proposed !== previous) {
    emitWarChange(host, {
      value: proposed,
      previousValue: previous,
      programmatic: source === 'programmatic',
      source,
    });
  }

  return { applied: true, value: proposed, caretStart, caretEnd };
}
