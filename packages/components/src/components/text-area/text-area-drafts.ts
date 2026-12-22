import type {
  WarTextAreaDraftSaveDetail,
  WarTextAreaDraftRestoreDetail,
  WarTextAreaDraftClearDetail,
} from './text-area-event-types.js';
import {
  type WarTextAreaDraftRecord,
  parseDraftRecord,
  normalizeAutosaveInterval,
  type WarTextAreaSaveState,
  formatSavedTimestamp,
} from './text-area-collaboration-helpers.js';
import { safeString } from './text-area-helpers.js';
import { getNow } from './text-area-host-utilities.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Saves the current text as a local draft immediately. */
export async function handleSaveDraft(host: WarTextAreaHost): Promise<boolean> {
  const key = getDraftStorageKey(host);
  const savedAt = getNow(host);
  if (!key && !host.draftStorage) {
    return false;
  }
  if (host.sensitive) {
    return false;
  }
  host.internalSaveState = 'saving';
  const payload = JSON.stringify({ value: host.value, updatedAt: savedAt });
  try {
    if (host.draftStorage) {
      await host.draftStorage.setItem(key || 'default', payload);
    } else {
      const storage = host.ownerDocument.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      storage.setItem(key, payload);
    }
    host.internalSavedAt = savedAt;
    host.internalSaveState = 'saved';
    syncSaveTimeTicker(host);
    host.emit<WarTextAreaDraftSaveDetail>('text-area-draft-save', {
      key: host.draftKey || key,
      value: host.value,
      savedAt,
      success: true,
    });
    return true;
  } catch (err) {
    const msg =
      err instanceof Error && err.message
        ? err.message
        : getMessage(host, 'textAreaDraftSaveFailed');
    host.internalSaveState = 'error';
    syncSaveTimeTicker(host);
    host.announce(getMessage(host, 'textAreaDraftSaveFailed'));
    host.emit<WarTextAreaDraftSaveDetail>('text-area-draft-save', {
      key: host.draftKey || key,
      value: host.value,
      savedAt,
      success: false,
      error: msg,
    });
    return false;
  }
}

/** Restores a stored or conflicting draft into the editor and announces once. */
export async function handleRestoreDraft(
  host: WarTextAreaHost,
): Promise<boolean> {
  if (host.draftConflictRecord) {
    const record = host.draftConflictRecord;
    host.draftConflictRecord = undefined;
    host.draftBannerState = 'restored';
    host.internalSavedAt = record.updatedAt;
    host.setValue(record.value);
    host.announce(getMessage(host, 'textAreaDraftRestored'));
    host.emit<WarTextAreaDraftRestoreDetail>('text-area-draft-restore', {
      key: host.draftKey || getDraftStorageKey(host),
      value: record.value,
      savedAt: record.updatedAt,
      conflict: true,
    });
    return true;
  }
  const record = await handleReadStoredDraft(host);
  if (!record) return false;
  host.draftBannerState = 'restored';
  host.internalSavedAt = record.updatedAt;
  host.setValue(record.value);
  host.announce(getMessage(host, 'textAreaDraftRestored'));
  host.emit<WarTextAreaDraftRestoreDetail>('text-area-draft-restore', {
    key: host.draftKey || getDraftStorageKey(host),
    value: record.value,
    savedAt: record.updatedAt,
    conflict: false,
  });
  return true;
}

/** Clears any stored draft from local/custom storage and dismisses the draft bar. */
export async function handleClearDraft(host: WarTextAreaHost): Promise<void> {
  const key = getDraftStorageKey(host);
  host.draftBannerState = 'none';
  host.draftConflictRecord = undefined;
  if (host.autosaveTimer !== undefined) {
    clearTimeout(host.autosaveTimer);
    host.autosaveTimer = undefined;
  }
  try {
    if (host.draftStorage) {
      await host.draftStorage.removeItem(key || 'default');
    } else if (key) {
      host.ownerDocument.defaultView?.localStorage?.removeItem(key);
    }
  } catch {
    // Ignore storage errors in private mode.
  }
  if (host.saveState === 'idle') {
    host.internalSaveState = 'idle';
    host.internalSavedAt = undefined;
    syncSaveTimeTicker(host);
  }
  host.announce(getMessage(host, 'textAreaDraftCleared'));
  host.emit<WarTextAreaDraftClearDetail>('text-area-draft-clear', {
    key: host.draftKey || key,
  });
}

/** Resolved draft storage key for the text area. */
export function getDraftStorageKey(host: WarTextAreaHost): string {
  const raw = host.draftKey.trim();
  if (raw) return `war-text-area:draft:${raw}`;
  if (host.draftStorage && host.name.trim()) {
    return `war-text-area:draft:${host.name.trim()}`;
  }
  return '';
}

/** Read stored draft for the text area. */
export async function handleReadStoredDraft(
  host: WarTextAreaHost,
): Promise<WarTextAreaDraftRecord | undefined> {
  if (host.sensitive) return undefined;
  const key = getDraftStorageKey(host);
  if (!key && !host.draftStorage) return undefined;
  try {
    const raw = host.draftStorage
      ? await host.draftStorage.getItem(key || 'default')
      : (host.ownerDocument.defaultView?.localStorage?.getItem(key) ?? null);
    return parseDraftRecord(raw);
  } catch {
    return undefined;
  }
}

/** Check and restore draft for the text area. */
export async function handleCheckAndRestoreDraft(
  host: WarTextAreaHost,
): Promise<void> {
  host.isDraftRestoreChecked = true;
  const record = await handleReadStoredDraft(host);
  if (!record || !record.value) return;
  const defaultVal = safeString(host.defaultValue) ?? '';
  if (record.value === host.value) return;

  if (host.value === '' || host.value === defaultVal) {
    host.draftBannerState = 'restored';
    host.internalSavedAt = record.updatedAt;
    host.setValue(record.value);
    host.announce(getMessage(host, 'textAreaDraftRestored'));
    host.emit<WarTextAreaDraftRestoreDetail>('text-area-draft-restore', {
      key: host.draftKey || getDraftStorageKey(host),
      value: record.value,
      savedAt: record.updatedAt,
      conflict: false,
    });
  } else {
    host.draftConflictRecord = record;
    host.draftBannerState = 'conflict';
  }
}

/** Schedule autosave for the text area. */
export function handleScheduleAutosave(host: WarTextAreaHost): void {
  if (host.autosaveTimer !== undefined) {
    clearTimeout(host.autosaveTimer);
    host.autosaveTimer = undefined;
  }
  const interval = normalizeAutosaveInterval(host.autosave);
  if (!interval || host.sensitive) return;
  if (!host.draftKey.trim() && !host.draftStorage) return;

  if (host.saveState === 'idle') {
    host.internalSaveState = 'unsaved';
  }
  host.autosaveTimer = setTimeout(() => {
    host.autosaveTimer = undefined;
    void host.saveDraft();
  }, interval);
}

/** Effective save state for the text area. @exception default-path */
export function getSaveState(host: WarTextAreaHost): WarTextAreaSaveState {
  if (host.saveState !== 'idle') return host.saveState;
  return host.internalSaveState;
}

/** Effective saved at for the text area. */
export function getSavedAt(host: WarTextAreaHost): number | undefined {
  if (host.savedAt !== undefined) {
    if (typeof host.savedAt === 'number' && Number.isFinite(host.savedAt)) {
      return host.savedAt;
    }
    const parsed = Date.parse(String(host.savedAt));
    if (Number.isFinite(parsed)) return parsed;
  }
  return host.internalSavedAt;
}

/** Sync save time ticker for the text area. @exception default-path */
export function syncSaveTimeTicker(host: WarTextAreaHost): void {
  const state = getSaveState(host);
  if (state === 'saved' && host.isConnected) {
    if (host.saveTimeInterval === undefined) {
      host.saveTimeInterval = setInterval(() => {
        host.saveTimeTick += 1;
      }, 10_000);
    }
  } else if (host.saveTimeInterval !== undefined) {
    clearInterval(host.saveTimeInterval);
    host.saveTimeInterval = undefined;
  }
}

/** Format save state label for the text area. */
export function formatSaveStateLabel(host: WarTextAreaHost): string {
  const state = getSaveState(host);
  if (state === 'unsaved') return getMessage(host, 'textAreaSaveUnsaved');
  if (state === 'saving') return getMessage(host, 'textAreaSaveSaving');
  if (state === 'error') return getMessage(host, 'textAreaSaveError');
  if (state === 'saved') {
    void host.saveTimeTick;
    const ts = getSavedAt(host) ?? getNow(host);
    return formatSavedTimestamp(
      ts,
      getNow(host),
      getLocale(host),
      (k, v) => getMessage(host, k, v),
      {
        dateFormat: host.dateFormat,
        calendar: host.calendar || undefined,
        timeZone: host.timeZone || undefined,
        numberingSystem: host.numberingSystem || undefined,
      },
    );
  }
  return '';
}
