/** attachments: processing of pasted and dropped files and the upload hook; loaded with their options. */
import { isAcceptedDropFile, DEFAULT_DROP_MAX_BYTES, formatByteSize } from '../text-area-editing-helpers.js';
import type {
  WarTextAreaAttachmentErrorDetail,
  WarTextAreaImagePasteDetail,
  WarTextAreaAttachmentsChangeDetail,
} from '../text-area-event-types.js';
import { normalizeNonNegativeLimit } from '../text-area-helpers.js';
import { getAttachmentCounts, getAttachmentLimits, getAttachmentRejection, handleAttachmentRejection } from '../text-area-attachments-rejection.js';
import type { WarTextAreaAttachment } from '../text-area-presentation-helpers.js';
import { getNow } from '../text-area-host-utilities.js';
import { getMessage } from '../text-area-i18n-messages.js';
import { getActiveSelectionRange } from '../text-area-selection.js';
import { applyEditedValue } from '../text-area-value-commit.js';
import type { WarTextAreaHost } from '../text-area-host.js';
import { handleInsertDroppedContent } from '../text-area-attachments-drop.js';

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

/** Process dropped file for the text area. */
export async function handleProcessDroppedFile(
  host: WarTextAreaHost,
  file: File,
): Promise<void> {
  if (!host.acceptFiles.trim() || !isAcceptedDropFile(file, host.acceptFiles)) {
    const msg = getMessage(host, 'textAreaDropUnsupportedType');
    host.transientNotice = msg;
    host.announce(msg);
    return;
  }
  const maxBytes =
    normalizeNonNegativeLimit(host.maxDropFileSize) ?? DEFAULT_DROP_MAX_BYTES;
  if (file.size > maxBytes) {
    const msg = getMessage(host, 'textAreaDropTooLarge', {
      max: formatByteSize(maxBytes),
    });
    host.transientNotice = msg;
    host.announce(msg);
    return;
  }

  try {
    const rawText =
      typeof file.text === 'function'
        ? await file.text()
        : await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () =>
              reject(reader.error ?? new Error('File read failed'));
            reader.readAsText(file);
          });
    const clean = rawText.replace(/^\uFEFF/, '');
    handleInsertDroppedContent(host, clean, 'file', file.name, file.size);
  } catch {
    const msg = getMessage(host, 'textAreaDropReadFailed');
    host.transientNotice = msg;
    host.announce(msg);
  }
}

/** Run attachment upload for the text area. */
export async function handleRunAttachmentUpload(
  host: WarTextAreaHost,
  att: WarTextAreaAttachment,
): Promise<void> {
  if (!host.uploadHandler) return;
  try {
    const res = await host.uploadHandler(att);
    host.attachments = host.attachments.map((item) =>
      item.id === att.id
        ? {
            ...item,
            status: res?.status ?? 'uploaded',
            ...(res?.previewUrl ? { previewUrl: res.previewUrl } : {}),
            ...(res?.error ? { error: res.error } : {}),
          }
        : item,
    );
    host.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...host.attachments] },
    );
  } catch (err) {
    const msg =
      err instanceof Error && err.message
        ? err.message
        : getMessage(host, 'textAreaAttachmentUploadFailed');
    host.attachments = host.attachments.map((item) =>
      item.id === att.id ? { ...item, status: 'error', error: msg } : item,
    );
    host.announce(msg);
    host.emit<WarTextAreaAttachmentErrorDetail>('text-area-attachment-error', {
      reason: 'upload-failed',
      fileName: att.name,
      size: att.size,
      message: msg,
    });
    host.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...host.attachments] },
    );
  }
}
