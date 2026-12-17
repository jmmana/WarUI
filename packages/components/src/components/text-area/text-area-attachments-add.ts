import type { WarTextAreaAttachment } from './text-area-presentation-helpers.js';
import { normalizeNonNegativeLimit } from './text-area-helpers.js';
import {
  getAttachmentCounts,
  getAttachmentLimits,
  getAttachmentRejection,
  handleAttachmentRejection,
} from './text-area-attachments-rejection.js';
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

/** The files or attachment descriptors that can be added to the field. */
type AttachmentInput =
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
    }[];

/** Creates an object URL preview for an image file and remembers it for cleanup. */
function createPreviewUrl(
  host: WarTextAreaHost,
  rawFile: File,
): string | undefined {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return undefined;
  }
  try {
    const url = URL.createObjectURL(rawFile);
    host.createdObjectUrls.add(url);
    return url;
  } catch {
    // Ignore object URL errors in restricted test environments.
    return undefined;
  }
}

/** Creates the attachment record for an accepted file or attachment descriptor. */
function createAttachment(
  host: WarTextAreaHost,
  raw: File | WarTextAreaAttachment,
  index: number,
  rawFile: File | undefined,
  isImage: boolean,
): WarTextAreaAttachment {
  const isFile = typeof File !== 'undefined' && raw instanceof File;
  const obj = isFile ? undefined : (raw as WarTextAreaAttachment);
  let previewUrl = obj?.previewUrl;
  if (!previewUrl && isImage && rawFile) {
    previewUrl = createPreviewUrl(host, rawFile);
  }
  const id = obj?.id ?? `att-${getNow(host)}-${index}-${raw.name}`;
  return {
    id,
    name: raw.name,
    size: raw.size,
    type: raw.type,
    file: rawFile,
    ...(previewUrl ? { previewUrl } : {}),
    ...(obj?.alt !== undefined
      ? { alt: obj.alt }
      : isImage
        ? { alt: raw.name }
        : {}),
    ...(obj?.status
      ? { status: obj.status }
      : host.uploadHandler
        ? { status: 'uploading' as const }
        : {}),
    ...(obj?.error ? { error: obj.error } : {}),
    ...(obj?.inlineMarker ? { inlineMarker: obj.inlineMarker } : {}),
  };
}

/** Stores the added attachments, emits the change and starts their uploads. */
function applyAddedAttachments(
  host: WarTextAreaHost,
  added: WarTextAreaAttachment[],
): void {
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

/** Appends attachments (enforcing `maxFiles`, `maxImages`, `maxFileSize`, `acceptFiles`) and emits `war-text-area-attach... */
export function handleAddAttachments(
  host: WarTextAreaHost,
  files: AttachmentInput,
): void {
  const list = Array.from(files as Iterable<File | WarTextAreaAttachment>);
  if (list.length === 0) return;

  const limits = getAttachmentLimits(
    host,
    normalizeNonNegativeLimit(host.maxFileSize),
  );
  const counts = getAttachmentCounts(host);
  const added: WarTextAreaAttachment[] = [];

  for (let idx = 0; idx < list.length; idx += 1) {
    const raw = list[idx]!;
    const isFile = typeof File !== 'undefined' && raw instanceof File;
    const rawFile = isFile ? raw : (raw as WarTextAreaAttachment).file;
    const isImg = Boolean(raw.type?.startsWith('image/'));
    const rejection = getAttachmentRejection(
      host,
      {
        name: raw.name,
        size: raw.size,
        isImage: isImg,
        acceptTarget: rawFile ?? { name: raw.name, type: raw.type ?? '' },
      },
      limits,
      counts,
    );
    if (rejection) {
      handleAttachmentRejection(host, rejection);
      continue;
    }
    added.push(createAttachment(host, raw, idx, rawFile, isImg));
    counts.total += 1;
    if (isImg) counts.images += 1;
  }

  if (added.length === 0) return;

  applyAddedAttachments(host, added);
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
