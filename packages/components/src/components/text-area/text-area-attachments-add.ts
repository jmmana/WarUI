import type { WarTextAreaAttachment } from './text-area-presentation-helpers.js';
import {
  normalizePositiveLimit,
  normalizeNonNegativeLimit,
} from './text-area-helpers.js';
import type {
  WarTextAreaAttachmentErrorDetail,
  WarTextAreaAttachmentsChangeDetail,
} from './text-area-event-types.js';
import {
  isAcceptedDropFile,
  formatByteSize,
} from './text-area-editing-helpers.js';
import { getNow } from './text-area-host-utilities.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Appends attachments (enforcing `maxFiles`, `maxImages`, `maxFileSize`, `acceptFiles`) and emits `war-text-area-attach... */
export function handleAddAttachments(
  host: WarTextAreaHost,
  files:
    | FileList
    | readonly {
        id?: string;
        name: string;
        size: number;
        type?: string;
        file?: File;
        previewUrl?: string;
        alt?: string;
        status?: 'pending' | 'uploading' | 'uploaded' | 'error';
        error?: string;
        inlineMarker?: string;
      }[],
): void {
  const list = Array.from(files as Iterable<File | WarTextAreaAttachment>);
  if (list.length === 0) return;

  const maxFilesLim = normalizePositiveLimit(host.maxFiles);
  const maxImagesLim = normalizePositiveLimit(host.maxImages);
  const maxSizeLim = normalizeNonNegativeLimit(host.maxFileSize);
  const acceptRule = host.acceptFiles.trim();

  const added: WarTextAreaAttachment[] = [];
  let currentTotal = host.attachments.length;
  let currentImages = host.attachments.filter((a) =>
    Boolean(a.type?.startsWith('image/')),
  ).length;

  for (let idx = 0; idx < list.length; idx += 1) {
    const raw = list[idx]!;
    const isFile = typeof File !== 'undefined' && raw instanceof File;
    const attName = raw.name;
    const attSize = raw.size;
    const attType = raw.type;
    const rawFile = isFile ? raw : (raw as WarTextAreaAttachment).file;
    const isImg = Boolean(attType?.startsWith('image/'));

    if (maxFilesLim !== undefined && currentTotal >= maxFilesLim) {
      const msg = getMessage(host, 'textAreaAttachmentsLimitReached', {
        max: maxFilesLim,
      });
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'max-files',
          fileName: attName,
          size: attSize,
          limit: maxFilesLim,
          message: msg,
        },
      );
      continue;
    }

    if (isImg && maxImagesLim !== undefined && currentImages >= maxImagesLim) {
      const msg = getMessage(host, 'textAreaAttachmentsLimitReached', {
        max: maxImagesLim,
      });
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'max-files',
          fileName: attName,
          size: attSize,
          limit: maxImagesLim,
          message: msg,
        },
      );
      continue;
    }

    if (
      acceptRule &&
      !isAcceptedDropFile(
        rawFile ?? { name: attName, type: attType ?? '' },
        acceptRule,
      )
    ) {
      const msg = getMessage(host, 'textAreaAttachmentUnsupportedType');
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'unsupported-type',
          fileName: attName,
          size: attSize,
          message: msg,
        },
      );
      continue;
    }

    if (maxSizeLim !== undefined && attSize > maxSizeLim) {
      const msg = getMessage(host, 'textAreaAttachmentTooLarge', {
        max: formatByteSize(maxSizeLim),
      });
      host.transientNotice = msg;
      host.announce(msg);
      host.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'too-large',
          fileName: attName,
          size: attSize,
          limit: maxSizeLim,
          message: msg,
        },
      );
      continue;
    }

    const obj = isFile ? undefined : (raw as WarTextAreaAttachment);
    let previewUrl = obj?.previewUrl;
    if (
      !previewUrl &&
      isImg &&
      rawFile &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      try {
        previewUrl = URL.createObjectURL(rawFile);
        host.createdObjectUrls.add(previewUrl);
      } catch {
        // Ignore object URL errors in restricted test environments.
      }
    }

    const id = obj?.id ?? `att-${getNow(host)}-${idx}-${attName}`;
    const nextAtt: WarTextAreaAttachment = {
      id,
      name: attName,
      size: attSize,
      type: attType,
      file: rawFile,
      ...(previewUrl ? { previewUrl } : {}),
      ...(obj?.alt !== undefined
        ? { alt: obj.alt }
        : isImg
          ? { alt: attName }
          : {}),
      ...(obj?.status
        ? { status: obj.status }
        : host.uploadHandler
          ? { status: 'uploading' as const }
          : {}),
      ...(obj?.error ? { error: obj.error } : {}),
      ...(obj?.inlineMarker ? { inlineMarker: obj.inlineMarker } : {}),
    };
    added.push(nextAtt);
    currentTotal += 1;
    if (isImg) currentImages += 1;
  }

  if (added.length === 0) return;

  host.attachments = [...host.attachments, ...added];
  host.emit<WarTextAreaAttachmentsChangeDetail>(
    'text-area-attachments-change',
    { attachments: [...host.attachments] },
  );

  if (host.uploadHandler) {
    for (const att of added) {
      void handleRunAttachmentUpload(host, att);
    }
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

/** Revoke created object urls for the text area. */
export function handleRevokeCreatedObjectUrls(host: WarTextAreaHost): void {
  if (host.createdObjectUrls.size === 0) return;
  for (const url of host.createdObjectUrls) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore cleanup errors.
    }
  }
  host.createdObjectUrls.clear();
}

/** Collect clipboard images for the text area. */
export function getClipboardImages(
  host: WarTextAreaHost,
  dt: DataTransfer,
): File[] {
  const files: File[] = [];
  if (dt.files && dt.files.length > 0) {
    for (const f of Array.from(dt.files)) {
      if (f.type.startsWith('image/')) files.push(f);
    }
  }
  if (files.length === 0 && dt.items) {
    for (const item of Array.from(dt.items)) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
  }
  return files;
}
