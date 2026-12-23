import { cleanPastedText } from './text-area-editing-helpers.js';
import type { WarTextAreaPasteDetail } from './text-area-event-types.js';
import { getMessage } from './text-area-i18n-messages.js';
import { getActiveSelectionRange } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { getClipboardImages } from './text-area-attachments-add.js';
import type { WarTextAreaHost } from './text-area-host.js';
import { loadFeature } from '../../base/features.js';
import type * as Attachments from './features/attachments.js';

/** Handle paste for the text area. */
export function handlePaste(
  host: WarTextAreaHost,
  event: ClipboardEvent,
): void {
  if (host.disabled || host.readOnly) {
    event.preventDefault();
    return;
  }

  if (host.pasteImages && event.clipboardData) {
    const imageFiles = getClipboardImages(host, event.clipboardData);
    if (imageFiles.length > 0) {
      event.preventDefault();
      void handleProcessPastedImages(host, imageFiles);
      return;
    }
  }

  if (!host.pasteRules) return;
  const raw = event.clipboardData?.getData('text/plain');
  if (typeof raw !== 'string' || raw.length === 0) return;

  event.preventDefault();
  const cleaned = cleanPastedText(raw, host.pasteRules);
  const range = getActiveSelectionRange(host);
  const nextText =
    host.value.slice(0, range.start) +
    cleaned.text +
    host.value.slice(range.end);
  const caret = range.start + cleaned.text.length;

  const notice = getPasteNotice(cleaned, host);

  applyEditedValue(host, nextText, caret, caret, 'paste', {
    groupKind: 'discrete',
    notice,
  });
  if (notice) {
    host.announce(notice);
  }
  host.emit<WarTextAreaPasteDetail>('text-area-paste', {
    rawLength: raw.length,
    cleanedLength: cleaned.text.length,
    changed: cleaned.changed,
    truncated: cleaned.truncated,
  });
}

/** Picks the notice shown after a paste was cleaned or truncated. */
function getPasteNotice(
  cleaned: { text: string; changed: boolean; truncated: boolean },
  host: WarTextAreaHost,
): string {
  return cleaned.changed
    ? cleaned.truncated
      ? getMessage(host, 'textAreaPasteTruncated')
      : host.pasteRules?.notice || getMessage(host, 'textAreaPasteCleaned')
    : '';
}


/** Runs `handleProcessPastedImages` of the attachments code, which arrives with its options. */
export async function handleProcessPastedImages(host: WarTextAreaHost, files: File[]): Promise<void> {
  const loaded = host.feature<typeof Attachments>('attachments') ?? (await loadFeature<typeof Attachments>(host, 'attachments'));
  if (loaded) return loaded.handleProcessPastedImages(host, files);
  const msg = getMessage(host, 'textAreaAttachmentUploadFailed');
  host.transientNotice = msg;
  host.announce(msg);
}
