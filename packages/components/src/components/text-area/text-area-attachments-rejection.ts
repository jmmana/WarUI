import {
  formatByteSize,
  isAcceptedDropFile,
} from './text-area-editing-helpers.js';
import type { WarTextAreaAttachmentErrorDetail } from './text-area-event-types.js';
import { getPositiveLimit } from './text-area-helpers.js';
import type { WarTextAreaHost } from './text-area-host.js';
import { getMessage } from './text-area-i18n-messages.js';

/** The limits an incoming attachment is checked against. */
export type AttachmentLimits = {
  maxFiles: number | undefined;
  maxImages: number | undefined;
  maxSize: number | undefined;
  acceptRule: string;
};

/** How many attachments and images the field already holds. */
export type AttachmentCounts = { total: number; images: number };

/** What is known about an incoming attachment while it is checked. */
export type AttachmentCandidate = {
  name: string;
  size: number;
  isImage: boolean;
  acceptTarget: Parameters<typeof isAcceptedDropFile>[0];
};

/** Why an attachment was refused: the user message and the error event detail. */
export type AttachmentRejection = {
  message: string;
  detail: Omit<WarTextAreaAttachmentErrorDetail, 'message'>;
};

/** Reads the attachment limits from the host; the caller resolves the size limit. */
export function getAttachmentLimits(
  host: WarTextAreaHost,
  maxSize: number | undefined,
): AttachmentLimits {
  return {
    maxFiles: getPositiveLimit(host.maxFiles),
    maxImages: getPositiveLimit(host.maxImages),
    maxSize,
    acceptRule: host.acceptFiles.trim(),
  };
}

/** Returns the first limit or type rule an incoming attachment breaks, or undefined when it is accepted. */
export function getAttachmentRejection(
  host: WarTextAreaHost,
  candidate: AttachmentCandidate,
  limits: AttachmentLimits,
  counts: AttachmentCounts,
): AttachmentRejection | undefined {
  const base = { fileName: candidate.name, size: candidate.size };
  if (limits.maxFiles !== undefined && counts.total >= limits.maxFiles) {
    return {
      message: getMessage(host, 'textAreaAttachmentsLimitReached', {
        max: limits.maxFiles,
      }),
      detail: { reason: 'max-files', ...base, limit: limits.maxFiles },
    };
  }
  if (
    candidate.isImage &&
    limits.maxImages !== undefined &&
    counts.images >= limits.maxImages
  ) {
    return {
      message: getMessage(host, 'textAreaAttachmentsLimitReached', {
        max: limits.maxImages,
      }),
      detail: { reason: 'max-files', ...base, limit: limits.maxImages },
    };
  }
  if (
    limits.acceptRule &&
    !isAcceptedDropFile(candidate.acceptTarget, limits.acceptRule)
  ) {
    return {
      message: getMessage(host, 'textAreaAttachmentUnsupportedType'),
      detail: { reason: 'unsupported-type', ...base },
    };
  }
  if (limits.maxSize !== undefined && candidate.size > limits.maxSize) {
    return {
      message: getMessage(host, 'textAreaAttachmentTooLarge', {
        max: formatByteSize(limits.maxSize),
      }),
      detail: { reason: 'too-large', ...base, limit: limits.maxSize },
    };
  }
  return undefined;
}

/** Shows the notice, announces it and emits the error event for a refused attachment. */
export function handleAttachmentRejection(
  host: WarTextAreaHost,
  rejection: AttachmentRejection,
): void {
  host.transientNotice = rejection.message;
  host.announce(rejection.message);
  host.emit<WarTextAreaAttachmentErrorDetail>('text-area-attachment-error', {
    ...rejection.detail,
    message: rejection.message,
  });
}

/** Counts the attachments and images the field already holds. */
export function getAttachmentCounts(host: WarTextAreaHost): AttachmentCounts {
  return {
    total: host.attachments.length,
    images: host.attachments.filter((a) =>
      Boolean(a.type?.startsWith('image/')),
    ).length,
  };
}
