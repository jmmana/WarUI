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
import {
  applyBlocklistStep,
  applyHardLimitStep,
  applyLineLimitStep,
  type EditedValue,
  type EditedValueOptions,
  type EditedValueResult,
} from './text-area-value-enforcement.js';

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

/** Pushes an accepted edit to the textarea, form value, validation, find bar, autosave and mentions. */
function applyAcceptedHostSync(
  host: WarTextAreaHost,
  edit: EditedValue,
): void {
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

  applyAcceptedHostSync(host, edit);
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

/** Runs the line limit, blocklist and hard limit steps on an edit. */
function applyEnforcement(
  host: WarTextAreaHost,
  edit: EditedValue,
  mode: ReturnType<typeof normalizeCountMode>,
  locale: string,
): void {
  applyLineLimitStep(host, edit, mode, locale);
  applyBlocklistStep(host, edit, locale);
  applyHardLimitStep(host, edit, mode, locale);
}

/** Keeps the caret inside the edited text. */
function applyCaretClamp(edit: EditedValue): void {
  edit.caretStart = getClampedSelectionIndex(
    edit.caretStart,
    edit.proposed.length,
  );
  edit.caretEnd = getClampedSelectionIndex(edit.caretEnd, edit.proposed.length);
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

  if (!options.skipEnforce) applyEnforcement(host, edit, mode, locale);
  applyCaretClamp(edit);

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
