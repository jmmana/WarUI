import {
  type WarTextAreaLineItem,
  computeActiveLineIndex,
  buildLineItems,
  computeLineStartOffset,
  ANNOUNCE_GROUP_MS,
  type WarTextAreaChangeSnapshot,
  createChangeSnapshot,
} from './text-area-a11y-helpers.js';
import { normalizeCountMode } from './text-area-helpers.js';
import type { WarTextAreaAnnounceDetail } from './text-area-feature-event-types.js';
import { handleApiFeature } from './text-area-lazy-features.js';
import { getMessage } from './text-area-i18n-messages.js';
import { focusTextarea } from './text-area-selection.js';
import { computeValidationState } from './text-area-validation-state.js';
import {
  formatSaveStateLabel,
  getSaveState,
  getSavedAt,
} from './text-area-drafts.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Item-level semantic state for the host and active line. */
export async function getItemState(host: WarTextAreaHost): Promise<{
  name: string;
  value: string;
  role: string;
  position: number | undefined;
  size: number | undefined;
  activeLine: number;
  lineCount: number;
  disabled: boolean;
  readonly: boolean;
  invalid: boolean;
}> {
  return (await handleApiFeature(host)).getItemState(host);
}

/** Returns semantic line items (`name`, `value`, `position`, `setSize`, `level`, `state`). @exception default-path */
export function getLineItems(
  host: WarTextAreaHost,
): readonly WarTextAreaLineItem[] {
  const start = host.selectionStart ?? host.savedSelection?.start ?? 0;
  const activeLineIndex = computeActiveLineIndex(host.value, start);
  return buildLineItems({
    value: host.value,
    activeLineIndex,
    maxLineLength: host.maxLineLength,
    maxLines: host.maxLines,
    gutterMarkers: host.gutterMarkers,
  });
}

/** Moves selection/caret to the start of the 1-based `lineNumber`. */
export function handleSelectLine(
  host: WarTextAreaHost,
  lineNumber: number,
): boolean {
  if (!Number.isInteger(lineNumber) || lineNumber < 1) return false;
  const lines = host.value.split('\n');
  if (lineNumber > lines.length) return false;
  const offset = computeLineStartOffset(host.value, lineNumber - 1);
  host.setSelectionRange(offset, offset);
  if (host.isConnected && !host.isEffectivelyDisabled) {
    focusTextarea(host, undefined, false);
  }
  const item = host.getLineItems()[lineNumber - 1];
  if (item && host.announceLevel !== 'off') {
    host.announce(
      `${item.name} of ${item.setSize}: ${item.value || getMessage(host, 'textAreaEmpty')}`,
    );
  }
  return true;
}

/** Queues a polite screen-reader announcement. Rapid bursts within 150 ms */
export function handleAnnounce(host: WarTextAreaHost, message: string): void {
  const text = message.trim().replace(/\.$/, '');
  if (!text || host.announceLevel === 'off') return;
  host.announceQueue.push(text);
  if (host.announceTimer !== undefined) {
    clearTimeout(host.announceTimer);
  }
  host.announceTimer = setTimeout(() => {
    handleFlushAnnouncements(host);
  }, ANNOUNCE_GROUP_MS);
}

/** Capture change snapshot for the text area. @exception default-path */
export function getChangeSnapshot(
  host: WarTextAreaHost,
): WarTextAreaChangeSnapshot {
  return createChangeSnapshot({
    value: host.value,
    countMode: normalizeCountMode(host.countMode),
    error: computeValidationState(host).visibleErrors[0] ?? '',
    disabled: host.isEffectivelyDisabled,
    readOnly: host.readOnly,
    attachmentsCount: host.attachments.length,
  });
}

/** Flush announcements for the text area. */
export function handleFlushAnnouncements(host: WarTextAreaHost): void {
  if (host.announceTimer !== undefined) {
    clearTimeout(host.announceTimer);
    host.announceTimer = undefined;
  }
  const grouped = [...new Set(host.announceQueue)].join('. ');
  host.announceQueue = [];
  if (!grouped || host.announceLevel === 'off') return;
  if (host.isConnected) {
    host.live.announce(grouped);
  }
  host.emit<WarTextAreaAnnounceDetail>('text-area-announce', {
    message: grouped,
    level: host.announceLevel,
  });
}

/** Announce save state if changed for the text area. @exception default-path */
export function handleAnnounceSaveStateIfChanged(host: WarTextAreaHost): void {
  if (!host.isConnected) return;
  const state = getSaveState(host);
  if (state === 'idle' || state === 'unsaved') {
    host.lastAnnouncedSaveKey = state;
    return;
  }
  const key = `${state}:${getSavedAt(host) ?? ''}`;
  if (key === host.lastAnnouncedSaveKey) return;
  host.lastAnnouncedSaveKey = key;
  if (state === 'saving') {
    host.announce(getMessage(host, 'textAreaSaveSaving'));
  } else if (state === 'saved') {
    host.announce(formatSaveStateLabel(host));
  } else if (state === 'error') {
    host.announce(getMessage(host, 'textAreaSaveError'));
  }
}
