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
import {
  getPositiveLimit,
  normalizeNonNegativeLimit,
} from './text-area-helpers.js';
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

/** Process pasted images for the text area. */
export async function handleProcessPastedImages(
  host: WarTextAreaHost,
  files: File[],
): Promise<void> {
  const mode: 'attachment' | 'inline' =
    host.pasteImages === 'inline' ? 'inline' : 'attachment';
  const maxFilesLim = getPositiveLimit(host.maxFiles);
  const maxImagesLim = getPositiveLimit(host.maxImages);
  const maxSizeLim =
    normalizeNonNegativeLimit(host.maxFileSize) ??
    normalizeNonNegativeLimit(host.maxDropFileSize);
  const acceptRule = host.acceptFiles.trim();

  let totalCount = host.attachments.length;
  let imageCount = host.attachments.filter((a) =>
    Boolean(a.type?.startsWith('image/')),
  ).length;

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i]!;
    if (maxFilesLim !== undefined && totalCount >= maxFilesLim) {
      const msg = getMessage(host, 'textAreaAttachmentsLimitReached', {
        max: maxFilesLim,
      });
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'max-files',
          fileName: file.name,
          size: file.size,
          limit: maxFilesLim,
          message: msg,
        },
      );
      continue;
    }
    if (maxImagesLim !== undefined && imageCount >= maxImagesLim) {
      const msg = getMessage(host, 'textAreaAttachmentsLimitReached', {
        max: maxImagesLim,
      });
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'max-files',
          fileName: file.name,
          size: file.size,
          limit: maxImagesLim,
          message: msg,
        },
      );
      continue;
    }
    if (acceptRule && !isAcceptedDropFile(file, acceptRule)) {
      const msg = getMessage(host, 'textAreaAttachmentUnsupportedType');
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'unsupported-type',
          fileName: file.name,
          size: file.size,
          message: msg,
        },
      );
      continue;
    }
    if (maxSizeLim !== undefined && file.size > maxSizeLim) {
      const msg = getMessage(host, 'textAreaAttachmentTooLarge', {
        max: formatByteSize(maxSizeLim),
      });
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'too-large',
          fileName: file.name,
          size: file.size,
          limit: maxSizeLim,
          message: msg,
        },
      );
      continue;
    }

    let previewUrl: string | undefined;
    if (
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      try {
        previewUrl = URL.createObjectURL(file);
        host.createdObjectUrls.add(previewUrl);
      } catch {
        // Ignore object URL failures in restricted contexts.
      }
    }

    const id = `img-${getNow(host)}-${i}-${file.name || 'image'}`;
    let alt = file.name || getMessage(host, 'textAreaImageDefaultAlt');
    let inlineMarker =
      mode === 'inline' ? `![${alt}](attachment:${id})` : undefined;
    let status: WarTextAreaAttachment['status'] = 'pending';
    let errorMsg: string | undefined;

    const baseAtt: WarTextAreaAttachment = {
      id,
      name: file.name || 'pasted-image.png',
      size: file.size,
      type: file.type,
      file,
      ...(previewUrl ? { previewUrl } : {}),
      alt,
      ...(inlineMarker ? { inlineMarker } : {}),
    };

    if (host.imagePasteHandler) {
      try {
        const hookRes = await host.imagePasteHandler(file, baseAtt);
        if (hookRes) {
          if (hookRes.alt) alt = hookRes.alt;
          if (hookRes.url) {
            previewUrl = hookRes.url;
          }
          if (hookRes.inlineMarker) {
            inlineMarker = hookRes.inlineMarker;
          } else if (mode === 'inline') {
            inlineMarker = `![${alt}](${hookRes.url ?? `attachment:${id}`})`;
          }
        }
        status = 'uploaded';
      } catch (err) {
        status = 'error';
        errorMsg =
          err instanceof Error && err.message
            ? err.message
            : getMessage(host, 'textAreaAttachmentUploadFailed');
        host.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'upload-failed',
            fileName: baseAtt.name,
            size: file.size,
            message: errorMsg,
          },
        );
      }
    }

    const finalAtt: WarTextAreaAttachment = {
      ...baseAtt,
      alt,
      ...(previewUrl ? { previewUrl } : {}),
      ...(inlineMarker ? { inlineMarker } : {}),
      ...(status !== 'pending' ? { status } : {}),
      ...(errorMsg ? { error: errorMsg } : {}),
    };

    host.attachments = [...host.attachments, finalAtt];
    totalCount += 1;
    imageCount += 1;

    if (mode === 'inline' && inlineMarker) {
      const range = getActiveSelectionRange(host);
      const nextVal =
        host.value.slice(0, range.start) +
        inlineMarker +
        host.value.slice(range.end);
      const caret = range.start + inlineMarker.length;
      applyEditedValue(host, nextVal, caret, caret, 'paste', {
        groupKind: 'discrete',
      });
    }

    host.announce(
      getMessage(host, 'textAreaImagePasted', { name: finalAtt.name }),
    );
    host.emit<WarTextAreaImagePasteDetail>('text-area-image-paste', {
      attachment: finalAtt,
      mode,
      ...(inlineMarker ? { inlineMarker } : {}),
    });
    host.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...host.attachments] },
    );
  }
}
