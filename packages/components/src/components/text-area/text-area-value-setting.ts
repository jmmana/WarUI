import { safeString } from './text-area-helpers.js';
import type {
  WarTextAreaResetDetail,
  WarTextAreaChangeDetail,
  WarTextAreaInputDetail,
  WarTextAreaClearDetail,
} from './text-area-event-types.js';
import { getReconciledMentionTokens } from './text-area-editing-helpers.js';
import { getReconciledAnnotations } from './text-area-collaboration-helpers.js';
import { getNow } from './text-area-host-utilities.js';
import {
  resolveEffectiveBoxConfig,
  syncAutoGrow,
} from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import {
  emitWarChange,
  handleCancelAsyncValidation,
  handleScheduleAsyncValidation,
} from './text-area-validation-events.js';
import { focusTextarea } from './text-area-selection.js';
import { syncFormValue, syncHostFlags } from './text-area-form-integration.js';
import { applyProgrammaticHistoryRule } from './text-area-history.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { updateFindMatches } from './text-area-find-replace.js';
import { emitMentionsIfChanged } from './text-area-mentions.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Restores `value` to `defaultValue`, clears `touched` and `reported`, */
export function handleReset(host: WarTextAreaHost): void {
  const next = safeString(host.defaultValue) ?? '';
  const previous = host.value;
  const changed = next !== previous;

  const resetAllowed = host.emit<WarTextAreaResetDetail>(
    'text-area-reset',
    {
      value: next,
      previousValue: previous,
    },
    { cancelable: true },
  );
  if (!resetAllowed) return;

  applyResetState(host, next);
  host.pendingInternalValue = next;
  host.value = next;
  host.committedValue = next;
  applyResetHistory(host, next);

  const textarea = host.textareaElement;
  if (textarea) textarea.value = next;
  syncFormValue(host);
  syncHostFlags(host);
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  emitMentionsIfChanged(host);

  if (changed) {
    const detail: WarTextAreaChangeDetail = {
      value: next,
      previousValue: previous,
      programmatic: true,
      source: 'reset',
    };
    host.emit<WarTextAreaChangeDetail>('text-area-change', detail);
    emitWarChange(host, detail);
  }

  host.announce(getMessage(host, 'textAreaReset'));
}

/** Clears the transient state, mentions and pattern data on reset. */
function applyResetState(host: WarTextAreaHost, next: string) {
  handleCancelAsyncValidation(host);
  host.touched = false;
  host.reported = false;
  host.transientNotice = '';
  host.lastLimitState = 'ok';
  host.lastAnnouncedError = '';
  host.lastAnnouncedWarning = '';
  host.mentionTokens = [];
  host.activeMention = undefined;
  host.mentionResults = [];
  host.isMentionOpen = false;
  host.activePlaceholders = [];
  host.activePlaceholderIndex = -1;
  host.pendingTypographyRevert = undefined;
  host.emailGuardError = '';
  host.rating = 0;
  host.selectedTags = [];
  host.previewMode = 'write';
  host.internalTranslations = {};
  host.lastSmsKey = '';
  host.lastNoteKey = '';
  host.lastReviewKey = '';
  if (host.pattern === 'inline') {
    host.editing = false;
    host.inlineOriginalValue = next;
  }
}

/** Restarts the history with the reset value. */
function applyResetHistory(host: WarTextAreaHost, next: string) {
  host.historyEntries = [
    {
      value: next,
      selectionStart: 0,
      selectionEnd: 0,
      timestamp: getNow(host),
      groupKind: 'discrete',
    },
  ];
  host.historyIndex = 0;
}

/** Handles a programmatic value in controlled mode: asks the owner through a cancelable input event. */
function requestControlledValue(host: WarTextAreaHost, valid: string, previous: string): void {
  const allowed = host.emit<WarTextAreaInputDetail>(
    'text-area-input',
    {
      value: valid,
      previousValue: previous,
      programmatic: true,
      source: 'programmatic',
    },
    { cancelable: true },
  );
  if (allowed && valid !== previous) {
    emitWarChange(host, {
      value: valid,
      previousValue: previous,
      programmatic: true,
      source: 'programmatic',
    });
  }
}

/** Commits an accepted programmatic value: resets transient state, history, tokens, find, form and layout. */
function commitProgrammaticValue(host: WarTextAreaHost, valid: string, previous: string): void {
  host.transientNotice = '';
  host.pendingTypographyRevert = undefined;
  host.activePlaceholders = [];
  host.activePlaceholderIndex = -1;
  host.committedValue = valid;
  applyProgrammaticHistoryRule(host, valid);
  host.mentionTokens = getReconciledMentionTokens(host.mentionTokens, valid);
  host.annotations = getReconciledAnnotations(host.annotations, previous, valid);
  if (host.findOpen && host.findQuery) {
    updateFindMatches(host, false);
  }

  const textarea = host.textareaElement;
  if (textarea) textarea.value = valid;
  syncFormValue(host);
  syncHostFlags(host);
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  if (host.asyncValidator) handleScheduleAsyncValidation(host, valid);
  emitMentionsIfChanged(host);
}

/** Sets the value programmatically. Non-string inputs are ignored safely. */
export function setValue(host: WarTextAreaHost, nextValue: string): void {
  const valid = safeString(nextValue);
  if (valid === undefined) return;
  const previous = host.value;

  if (host.controlled) {
    requestControlledValue(host, valid, previous);
    return;
  }

  host.pendingInternalValue = valid;
  host.value = valid;
  const allowed = host.emit<WarTextAreaInputDetail>(
    'text-area-input',
    {
      value: valid,
      previousValue: previous,
      programmatic: true,
      source: 'programmatic',
    },
    { cancelable: true },
  );

  if (!allowed) {
    host.pendingInternalValue = previous;
    host.value = previous;
    const textarea = host.textareaElement;
    if (textarea) textarea.value = previous;
    syncFormValue(host);
    syncHostFlags(host);
    return;
  }

  commitProgrammaticValue(host, valid, previous);

  if (valid !== previous) {
    const detail: WarTextAreaChangeDetail = {
      value: valid,
      previousValue: previous,
      programmatic: true,
      source: 'programmatic',
    };
    host.emit<WarTextAreaChangeDetail>('text-area-change', detail);
    emitWarChange(host, detail);
  }
}

/** Clears the current text value when editable and non-empty. */
export function handleClear(host: WarTextAreaHost): boolean {
  if (host.disabled || host.readOnly || host.value.length === 0) return false;
  const previousValue = host.value;
  const allowed = host.emit<WarTextAreaClearDetail>(
    'text-area-clear',
    { previousValue },
    { cancelable: true },
  );
  if (!allowed) return false;
  applyEditedValue(host, '', 0, 0, 'clear', { groupKind: 'discrete' });
  host.announce(getMessage(host, 'textAreaCleared'));
  focusTextarea(host, undefined, false);
  return true;
}
