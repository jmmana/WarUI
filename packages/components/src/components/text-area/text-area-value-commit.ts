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

/** The edited text, caret and notice while the enforcement steps rewrite them. */
type EditedValue = {
  proposed: string;
  caretStart: number;
  caretEnd: number;
  notice: string;
};

/** The optional settings of an edit. */
type EditedValueOptions = {
  groupKind?: 'insert' | 'delete' | 'discrete';
  notice?: string;
  skipEnforce?: boolean;
};

/** The outcome of an edit: whether it was applied, the final value and the caret. */
type EditedValueResult = {
  applied: boolean;
  value: string;
  caretStart: number;
  caretEnd: number;
};

/** Truncates the text to the line count and line length limits when they block. */
function applyLineLimitStep(
  host: WarTextAreaHost,
  edit: EditedValue,
  mode: ReturnType<typeof normalizeCountMode>,
  locale: string,
): void {
  const maxLinesLim = getPositiveLimit(host.maxLines);
  const maxLineLenLim = getPositiveLimit(host.maxLineLength);
  if (
    normalizeLineLimitMode(host.lineLimitMode) === 'block' &&
    (maxLinesLim !== undefined || maxLineLenLim !== undefined)
  ) {
    const enforced = enforceLineLimitsOnText(
      edit.proposed,
      maxLinesLim,
      maxLineLenLim,
      mode,
      locale,
    );
    if (enforced.linesTruncated && maxLinesLim !== undefined) {
      edit.proposed = enforced.text;
      edit.notice = getMessage(host, 'textAreaMaxLines', { max: maxLinesLim });
    } else if (enforced.lineLengthTruncated && maxLineLenLim !== undefined) {
      edit.proposed = enforced.text;
      edit.notice = getMessage(host, 'textAreaMaxLineLength', {
        max: maxLineLenLim,
      });
    }
  }
}

/** Removes blocklisted terms from the text and moves the caret accordingly. */
function applyBlocklistStep(
  host: WarTextAreaHost,
  edit: EditedValue,
  locale: string,
): void {
  const blockTerms = normalizeBlocklist(host.blocklist);
  if (host.sanitizeBlocklist && blockTerms.length > 0) {
    const matches = findBlocklistMatches(edit.proposed, blockTerms, locale);
    if (matches.length > 0) {
      edit.proposed = sanitizeBlocklistMatches(edit.proposed, matches);
      let removedBeforeStart = 0;
      let removedBeforeEnd = 0;
      for (const m of matches) {
        if (m.end <= edit.caretStart) removedBeforeStart += m.end - m.start;
        else if (m.start < edit.caretStart)
          removedBeforeStart += edit.caretStart - m.start;
        if (m.end <= edit.caretEnd) removedBeforeEnd += m.end - m.start;
        else if (m.start < edit.caretEnd) removedBeforeEnd += edit.caretEnd - m.start;
      }
      edit.caretStart = Math.max(0, edit.caretStart - removedBeforeStart);
      edit.caretEnd = Math.max(edit.caretStart, edit.caretEnd - removedBeforeEnd);
      edit.notice = getMessage(host, 'textAreaBlocklistRemoved', {
        count: matches.length,
      });
    }
  }
}

/** Truncates the text to the hard limit and announces it. */
function applyHardLimitStep(
  host: WarTextAreaHost,
  edit: EditedValue,
  mode: ReturnType<typeof normalizeCountMode>,
  locale: string,
): void {
  const effectiveHardLimit =
    normalizeNonNegativeLimit(host.hardLimit) ??
    normalizeNonNegativeLimit(resolveEffectiveBoxConfig(host).maxLength);
  if (
    effectiveHardLimit !== undefined &&
    countText(edit.proposed, mode, locale) > effectiveHardLimit
  ) {
    edit.proposed = sliceTextByUnits(
      edit.proposed,
      effectiveHardLimit,
      mode,
      locale,
    ).sliced;
    edit.caretStart = getClampedSelectionIndex(edit.caretStart, edit.proposed.length);
    edit.caretEnd = getClampedSelectionIndex(edit.caretEnd, edit.proposed.length);
    host.announce(
      getMessage(host, 'textAreaLimitReached', { max: effectiveHardLimit }),
    );
  }
}

/** Applies an edit to a controlled field: it emits the request and keeps the host value. */
function applyControlledEdit(
  host: WarTextAreaHost,
  edit: EditedValue,
  previous: string,
  source: WarTextAreaEventSource,
): EditedValueResult {
  const allowed = host.emit<WarTextAreaInputDetail>(
    'text-area-input',
    {
      value: edit.proposed,
      previousValue: previous,
      programmatic: source === 'programmatic',
      source,
    },
    { cancelable: true },
  );
  if (allowed && edit.proposed !== previous) {
    emitWarChange(host, {
      value: edit.proposed,
      previousValue: previous,
      programmatic: source === 'programmatic',
      source,
    });
  }

  const textarea = host.textareaElement;
  if (textarea) {
    if (host.value === edit.proposed) {
      if (textarea.value !== edit.proposed) textarea.value = edit.proposed;
      host.savedSelection = { start: edit.caretStart, end: edit.caretEnd };
      applySelectionToElement(host, edit.caretStart, edit.caretEnd);
    } else {
      textarea.value = host.value;
      const cs = getClampedSelectionIndex(edit.caretStart, host.value.length);
      const ce = getClampedSelectionIndex(edit.caretEnd, host.value.length);
      host.savedSelection = { start: cs, end: ce };
      applySelectionToElement(host, cs, ce);
    }
  }
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  return {
    applied: host.value === edit.proposed,
    value: host.value,
    caretStart: edit.caretStart,
    caretEnd: edit.caretEnd,
  };
}

/** Restores the previous value and selection after the input event was cancelled. */
function applyRejectedEdit(
  host: WarTextAreaHost,
  previous: string,
): EditedValueResult {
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

/** Stores an accepted edit: history, mentions, annotations, form value and change event. */
function applyAcceptedEdit(
  host: WarTextAreaHost,
  edit: EditedValue,
  previous: string,
  source: WarTextAreaEventSource,
  groupKind: 'insert' | 'delete' | 'discrete',
): EditedValueResult {
  host.transientNotice = edit.notice;
  if (host.emailGuardError) {
    const bodyOnly = extractEmailBodyWithoutSignature(edit.proposed, host.signature);
    if (bodyOnly) host.emailGuardError = '';
  }
  syncActiveLanguageTranslation(host, edit.proposed);
  host.selectionStart = edit.caretStart;
  host.selectionEnd = edit.caretEnd;
  handleRecordHistoryStep(
    host,
    edit.proposed,
    edit.caretStart,
    edit.caretEnd,
    groupKind,
  );
  host.mentionTokens = getReconciledMentionTokens(host.mentionTokens, edit.proposed);
  host.annotations = getReconciledAnnotations(host.annotations, previous, edit.proposed);

  const textarea = host.textareaElement;
  if (textarea && textarea.value !== edit.proposed) {
    textarea.value = edit.proposed;
  }
  host.savedSelection = { start: edit.caretStart, end: edit.caretEnd };
  applySelectionToElement(host, edit.caretStart, edit.caretEnd);
  syncFormValue(host);
  syncHostFlags(host);
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  if (host.asyncValidator) handleScheduleAsyncValidation(host, edit.proposed);
  if (host.findOpen && host.findQuery) {
    updateFindMatches(host, false);
  }
  handleScheduleAutosave(host);
  emitMentionsIfChanged(host);
  if (edit.proposed !== previous) {
    emitWarChange(host, {
      value: edit.proposed,
      previousValue: previous,
      programmatic: source === 'programmatic',
      source,
    });
  }

  return {
    applied: true,
    value: edit.proposed,
    caretStart: edit.caretStart,
    caretEnd: edit.caretEnd,
  };
}

/** Commit edited value for the text area. */
export function applyEditedValue(
  host: WarTextAreaHost,
  rawNext: string,
  rawStart: number,
  rawEnd: number,
  source: WarTextAreaEventSource,
  options: EditedValueOptions = {},
): EditedValueResult {
  const locale = getLocale(host);
  const mode = normalizeCountMode(host.countMode);
  const previous = host.value;
  const edit: EditedValue = {
    proposed: rawNext,
    caretStart: rawStart,
    caretEnd: rawEnd,
    notice: options.notice ?? '',
  };

  if (!options.skipEnforce) {
    applyLineLimitStep(host, edit, mode, locale);
    applyBlocklistStep(host, edit, locale);
    applyHardLimitStep(host, edit, mode, locale);
  }

  edit.caretStart = getClampedSelectionIndex(
    edit.caretStart,
    edit.proposed.length,
  );
  edit.caretEnd = getClampedSelectionIndex(edit.caretEnd, edit.proposed.length);

  if (host.controlled) return applyControlledEdit(host, edit, previous, source);

  host.pendingInternalValue = edit.proposed;
  host.value = edit.proposed;
  const allowed = host.emit<WarTextAreaInputDetail>(
    'text-area-input',
    {
      value: edit.proposed,
      previousValue: previous,
      programmatic: source === 'programmatic',
      source,
    },
    { cancelable: true },
  );

  if (!allowed) return applyRejectedEdit(host, previous);
  return applyAcceptedEdit(
    host,
    edit,
    previous,
    source,
    options.groupKind ?? 'discrete',
  );
}
