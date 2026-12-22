import {
  normalizeHistoryLimit,
  normalizeHistoryProgrammatic,
  type WarTextAreaHistoryEntry,
  getReconciledMentionTokens,
} from './text-area-editing-helpers.js';
import { getClampedSelectionIndex } from './text-area-helpers.js';
import type {
  WarTextAreaInputDetail,
  WarTextAreaHistoryDetail,
} from './text-area-event-types.js';
import { getNow } from './text-area-host-utilities.js';
import {
  resolveEffectiveBoxConfig,
  syncAutoGrow,
} from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import { applySelectionToElement } from './text-area-selection.js';
import { syncFormValue, syncHostFlags } from './text-area-form-integration.js';
import { handleScheduleAsyncValidation } from './text-area-validation-events.js';
import { updateFindMatches } from './text-area-find-replace.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Reverts to the previous edit in the undo history stack. */
export function handleUndo(host: WarTextAreaHost): boolean {
  if (host.disabled || host.readOnly || !host.canUndo) return false;
  host.historyIndex -= 1;
  const entry = host.historyEntries[host.historyIndex];
  if (!entry) return false;
  applyHistoryEntry(host, entry, 'undo');
  return true;
}

/** Reapplies a previously undone edit from the history stack. */
export function handleRedo(host: WarTextAreaHost): boolean {
  if (host.disabled || host.readOnly || !host.canRedo) return false;
  host.historyIndex += 1;
  const entry = host.historyEntries[host.historyIndex];
  if (!entry) return false;
  applyHistoryEntry(host, entry, 'redo');
  return true;
}

/** Trim history to limit for the text area. @exception default-path */
export function handleTrimHistoryToLimit(host: WarTextAreaHost): void {
  const limit = normalizeHistoryLimit(host.historyLimit);
  if (limit === 0) {
    const current = host.historyEntries[host.historyIndex] ?? {
      value: host.value,
      selectionStart: 0,
      selectionEnd: 0,
      timestamp: getNow(host),
      groupKind: 'discrete' as const,
    };
    host.historyEntries = [current];
    host.historyIndex = 0;
    return;
  }
  const maxEntries = limit + 1;
  if (host.historyEntries.length > maxEntries) {
    const drop = host.historyEntries.length - maxEntries;
    host.historyEntries = host.historyEntries.slice(drop);
    host.historyIndex = Math.max(0, host.historyIndex - drop);
  }
}

/** Record history step for the text area. */
export function handleRecordHistoryStep(
  host: WarTextAreaHost,
  value: string,
  selectionStart: number,
  selectionEnd: number,
  groupKind: 'insert' | 'delete' | 'discrete',
): void {
  const limit = normalizeHistoryLimit(host.historyLimit);
  const now = getNow(host);
  if (limit === 0) {
    applySingleHistoryEntry(host, value, selectionStart, selectionEnd, now);
    return;
  }

  if (host.historyIndex < host.historyEntries.length - 1) {
    host.historyEntries = host.historyEntries.slice(0, host.historyIndex + 1);
  }

  const prev = host.historyEntries[host.historyIndex];
  if (prev && prev.value === value) {
    host.historyEntries[host.historyIndex] = {
      ...prev,
      selectionStart,
      selectionEnd,
    };
    return;
  }

  const coalesce = isHistoryStepCoalesced(
    value,
    prev,
    groupKind,
    now,
    selectionEnd,
  );

  applyHistoryStep(
    coalesce,
    host,
    value,
    selectionStart,
    selectionEnd,
    now,
    groupKind,
  );
}

/** Replaces the history with one entry for the current value. */
function applySingleHistoryEntry(
  host: WarTextAreaHost,
  value: string,
  selectionStart: number,
  selectionEnd: number,
  now: number,
) {
  host.historyEntries = [
    {
      value,
      selectionStart,
      selectionEnd,
      timestamp: now,
      groupKind: 'discrete',
    },
  ];
  host.historyIndex = 0;
}

/** Says whether a one-character edit continues the previous history entry. */
function isHistoryStepCoalesced(
  value: string,
  prev: WarTextAreaHistoryEntry | undefined,
  groupKind: 'insert' | 'delete' | 'discrete',
  now: number,
  selectionEnd: number,
): boolean {
  const insertedLen = Math.abs(value.length - (prev?.value.length ?? 0));
  const prevEndedWithSpace = prev !== undefined &&
    prev.selectionEnd > 0 &&
    /\s/.test(prev.value.slice(prev.selectionEnd - 1, prev.selectionEnd));
  const coalesce = groupKind !== 'discrete' &&
    prev !== undefined &&
    prev.groupKind === groupKind &&
    now - prev.timestamp <= 600 &&
    insertedLen === 1 &&
    (groupKind === 'insert'
      ? !prevEndedWithSpace &&
      !/\s/.test(value.slice(Math.max(0, selectionEnd - 1), selectionEnd)) &&
      selectionEnd === prev.selectionEnd + 1
      : selectionEnd === prev.selectionStart - 1 ||
      selectionEnd === prev.selectionStart);
  return coalesce;
}

/** Merges the step into the last history entry or appends a new entry. */
function applyHistoryStep(
  coalesce: boolean,
  host: WarTextAreaHost,
  value: string,
  selectionStart: number,
  selectionEnd: number,
  now: number,
  groupKind: 'insert' | 'delete' | 'discrete',
): void {
  if (coalesce) {
    host.historyEntries[host.historyIndex] = {
      value,
      selectionStart,
      selectionEnd,
      timestamp: now,
      groupKind,
    };
  } else {
    host.historyEntries.push({
      value,
      selectionStart,
      selectionEnd,
      timestamp: now,
      groupKind,
    });
    host.historyIndex = host.historyEntries.length - 1;
    handleTrimHistoryToLimit(host);
  }
}

/** Apply programmatic history rule for the text area. */
export function applyProgrammaticHistoryRule(
  host: WarTextAreaHost,
  nextValue: string,
): void {
  const rule = normalizeHistoryProgrammatic(host.historyProgrammatic);
  if (rule === 'reset') {
    host.historyEntries = [
      {
        value: nextValue,
        selectionStart: nextValue.length,
        selectionEnd: nextValue.length,
        timestamp: getNow(host),
        groupKind: 'discrete',
      },
    ];
    host.historyIndex = 0;
    return;
  }
  if (rule === 'preserve') {
    if (host.historyEntries.length === 0) {
      host.historyEntries = [
        {
          value: nextValue,
          selectionStart: nextValue.length,
          selectionEnd: nextValue.length,
          timestamp: getNow(host),
          groupKind: 'discrete',
        },
      ];
      host.historyIndex = 0;
    } else {
      host.historyEntries[host.historyIndex] = {
        value: nextValue,
        selectionStart: nextValue.length,
        selectionEnd: nextValue.length,
        timestamp: getNow(host),
        groupKind: 'discrete',
      };
    }
    return;
  }
  handleRecordHistoryStep(
    host,
    nextValue,
    nextValue.length,
    nextValue.length,
    'discrete',
  );
}

/** Apply history entry for the text area. */
export function applyHistoryEntry(
  host: WarTextAreaHost,
  entry: WarTextAreaHistoryEntry,
  action: 'undo' | 'redo',
): void {
  const previous = host.value;
  host.pendingTypographyRevert = undefined;
  host.activePlaceholders = [];
  host.activePlaceholderIndex = -1;
  host.pendingInternalValue = entry.value;
  host.value = entry.value;
  host.transientNotice = '';
  host.mentionTokens = getReconciledMentionTokens(host.mentionTokens, entry.value);
  if (host.findOpen && host.findQuery) {
    updateFindMatches(host, false);
  }

  const textarea = host.textareaElement;
  if (textarea) textarea.value = entry.value;
  const s = getClampedSelectionIndex(entry.selectionStart, entry.value.length);
  const e = getClampedSelectionIndex(entry.selectionEnd, entry.value.length);
  host.savedSelection = { start: s, end: e };
  applySelectionToElement(host, s, e);
  host.selectionStart = s;
  host.selectionEnd = e;
  syncFormValue(host);
  syncHostFlags(host);
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  if (host.asyncValidator) handleScheduleAsyncValidation(host, entry.value);

  host.emit<WarTextAreaInputDetail>(
    'text-area-input',
    {
      value: entry.value,
      previousValue: previous,
      programmatic: false,
      source: action,
    },
    { cancelable: true },
  );
  host.emit<WarTextAreaHistoryDetail>('text-area-history', {
    action,
    value: entry.value,
    canUndo: host.canUndo,
    canRedo: host.canRedo,
  });
  host.announce(
    getMessage(host, action === 'undo' ? 'textAreaUndone' : 'textAreaRedone'),
  );
}
