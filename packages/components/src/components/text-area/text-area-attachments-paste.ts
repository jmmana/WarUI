import {
  cleanPastedText,
  isAcceptedDropFile,
  formatByteSize,
} from './text-area-editing-helpers.js';
import type {
  WarTextAreaPasteDetail,
  WarTextAreaAttachmentErrorDetail,
  WarTextAreaImagePasteDetail,
  WarTextAreaAttachmentsChangeDetail,
} from './text-area-event-types.js';
import { normalizeNonNegativeLimit } from './text-area-helpers.js';
import {
  getAttachmentCounts,
  getAttachmentLimits,
  getAttachmentRejection,
  handleAttachmentRejection,
} from './text-area-attachments-rejection.js';
import type { WarTextAreaAttachment } from './text-area-presentation-helpers.js';
import { getNow } from './text-area-host-utilities.js';
import { getMessage } from './text-area-i18n-messages.js';
import { getActiveSelectionRange } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { getClipboardImages } from './text-area-attachments-add.js';
import type { WarTextAreaHost } from './text-area-host.js';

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

/** The values a pasted image attachment gathers before it is stored. */
type PastedImageState = {
  alt: string;
  previewUrl: string | undefined;
  inlineMarker: string | undefined;
  status: WarTextAreaAttachment['status'];
  errorMsg: string | undefined;
};

/** Creates an object URL preview for a pasted file and remembers it for cleanup. */
function createPastePreviewUrl(
  host: WarTextAreaHost,
  file: File,
): string | undefined {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return undefined;
  }
  try {
    const url = URL.createObjectURL(file);
    host.createdObjectUrls.add(url);
    return url;
  } catch {
    // Ignore object URL failures in restricted contexts.
    return undefined;
  }
}

/** Records the alt text, address and marker a host image paste hook returned. */
function applyImagePasteResult(
  hookRes: Awaited<ReturnType<NonNullable<WarTextAreaHost['imagePasteHandler']>>>,
  baseAtt: WarTextAreaAttachment,
  mode: 'attachment' | 'inline',
  state: PastedImageState,
): void {
  if (hookRes) {
    if (hookRes.alt) state.alt = hookRes.alt;
    if (hookRes.url) {
      state.previewUrl = hookRes.url;
    }
    if (hookRes.inlineMarker) {
      state.inlineMarker = hookRes.inlineMarker;
    } else if (mode === 'inline') {
      state.inlineMarker = `![${state.alt}](${hookRes.url ?? `attachment:${baseAtt.id}`})`;
    }
  }
  state.status = 'uploaded';
}

/** Records a failed image paste hook and emits the upload error event. */
function applyImagePasteError(
  host: WarTextAreaHost,
  file: File,
  baseAtt: WarTextAreaAttachment,
  err: unknown,
  state: PastedImageState,
): void {
  state.status = 'error';
  state.errorMsg =
    err instanceof Error && err.message
      ? err.message
      : getMessage(host, 'textAreaAttachmentUploadFailed');
  host.emit<WarTextAreaAttachmentErrorDetail>('text-area-attachment-error', {
    reason: 'upload-failed',
    fileName: baseAtt.name,
    size: file.size,
    message: state.errorMsg,
  });
}

/** Creates the base attachment of a pasted image and the state the paste hook may change. */
function createPastedDraft(
  host: WarTextAreaHost,
  file: File,
  index: number,
  mode: 'attachment' | 'inline',
): { baseAtt: WarTextAreaAttachment; state: PastedImageState } {
  const id = `img-${getNow(host)}-${index}-${file.name || 'image'}`;
  const alt = file.name || getMessage(host, 'textAreaImageDefaultAlt');
  const state: PastedImageState = {
    alt,
    previewUrl: createPastePreviewUrl(host, file),
    inlineMarker: mode === 'inline' ? `![${alt}](attachment:${id})` : undefined,
    status: 'pending',
    errorMsg: undefined,
  };
  const baseAtt: WarTextAreaAttachment = {
    id,
    name: file.name || 'pasted-image.png',
    size: file.size,
    type: file.type,
    file,
    ...(state.previewUrl ? { previewUrl: state.previewUrl } : {}),
    alt,
    ...(state.inlineMarker ? { inlineMarker: state.inlineMarker } : {}),
  };
  return { baseAtt, state };
}

/** Builds the stored attachment from the base attachment and the final paste state. */
function getFinalAttachment(
  baseAtt: WarTextAreaAttachment,
  state: PastedImageState,
): WarTextAreaAttachment {
  return {
    ...baseAtt,
    alt: state.alt,
    ...(state.previewUrl ? { previewUrl: state.previewUrl } : {}),
    ...(state.inlineMarker ? { inlineMarker: state.inlineMarker } : {}),
    ...(state.status !== 'pending' ? { status: state.status } : {}),
    ...(state.errorMsg ? { error: state.errorMsg } : {}),
  };
}

/** Announces a pasted image and emits the paste and attachment change events. */
function emitPastedImageAnnouncement(
  host: WarTextAreaHost,
  finalAtt: WarTextAreaAttachment,
  mode: 'attachment' | 'inline',
): void {
  host.announce(
    getMessage(host, 'textAreaImagePasted', { name: finalAtt.name }),
  );
  host.emit<WarTextAreaImagePasteDetail>('text-area-image-paste', {
    attachment: finalAtt,
    mode,
    ...(finalAtt.inlineMarker ? { inlineMarker: finalAtt.inlineMarker } : {}),
  });
  host.emit<WarTextAreaAttachmentsChangeDetail>(
    'text-area-attachments-change',
    { attachments: [...host.attachments] },
  );
}

/** Inserts the inline marker of a pasted image at the selection. */
function applyInlineImageMarker(host: WarTextAreaHost, marker: string): void {
  const range = getActiveSelectionRange(host);
  const nextVal =
    host.value.slice(0, range.start) + marker + host.value.slice(range.end);
  const caret = range.start + marker.length;
  applyEditedValue(host, nextVal, caret, caret, 'paste', {
    groupKind: 'discrete',
  });
}

/** Process pasted images for the text area. */
export async function handleProcessPastedImages(
  host: WarTextAreaHost,
  files: File[],
): Promise<void> {
  const mode: 'attachment' | 'inline' =
    host.pasteImages === 'inline' ? 'inline' : 'attachment';
  const limits = getAttachmentLimits(
    host,
    normalizeNonNegativeLimit(host.maxFileSize) ??
      normalizeNonNegativeLimit(host.maxDropFileSize),
  );
  const counts = getAttachmentCounts(host);

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i]!;
    const rejection = getAttachmentRejection(
      host,
      { name: file.name, size: file.size, isImage: true, acceptTarget: file },
      limits,
      counts,
    );
    if (rejection) {
      handleAttachmentRejection(host, rejection);
      continue;
    }

    const { baseAtt, state } = createPastedDraft(host, file, i, mode);
    if (host.imagePasteHandler) {
      try {
        const hookRes = await host.imagePasteHandler(file, baseAtt);
        applyImagePasteResult(hookRes, baseAtt, mode, state);
      } catch (err) {
        applyImagePasteError(host, file, baseAtt, err, state);
      }
    }
    const finalAtt = getFinalAttachment(baseAtt, state);
    host.attachments = [...host.attachments, finalAtt];
    counts.total += 1;
    counts.images += 1;

    if (mode === 'inline' && finalAtt.inlineMarker) {
      applyInlineImageMarker(host, finalAtt.inlineMarker);
    }

    emitPastedImageAnnouncement(host, finalAtt, mode);
  }
}
