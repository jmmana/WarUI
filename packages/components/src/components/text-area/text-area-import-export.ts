import type {
  WarTextAreaCopyDetail,
  WarTextAreaSendDetail,
} from './text-area-event-types.js';
import {
  type WarTextAreaFileEncoding,
  type WarTextAreaLineEnding,
  DEFAULT_LARGE_IMPORT_WARN_BYTES,
  decodeTextBytes,
  getNormalizedLineEndings,
} from './text-area-collaboration-helpers.js';
import { getPositiveLimit } from './text-area-helpers.js';
import { formatByteSize } from './text-area-editing-helpers.js';
import type {
  WarTextAreaImportDetail,
  WarTextAreaSendBlockedDetail,
} from './text-area-feature-event-types.js';
import { extractEmailBodyWithoutSignature } from './text-area-patterns-helpers.js';
import { handleApiFeature } from './text-area-lazy-features.js';
import { getMessage } from './text-area-i18n-messages.js';
import {
  applySelectionToElement,
  focusTextarea,
  getActiveSelectionRange,
} from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Copies the current text value to the clipboard and shows feedback. */
export async function handleCopy(host: WarTextAreaHost): Promise<boolean> {
  if (host.disabled || host.value.length === 0) return false;
  const text = host.value;
  let isCopied = false;
  let errMsg: string | undefined;

  try {
    const clipboard = host.ownerDocument.defaultView?.navigator?.clipboard;
    if (clipboard && typeof clipboard.writeText === 'function') {
      await clipboard.writeText(text);
      isCopied = true;
    } else if (typeof host.ownerDocument.execCommand === 'function') {
      const ta = host.textareaElement;
      if (ta) {
        const prevStart = ta.selectionStart;
        const prevEnd = ta.selectionEnd;
        ta.focus();
        ta.select();
        isCopied = host.ownerDocument.execCommand('copy');
        applySelectionToElement(host, prevStart, prevEnd);
      }
    }
  } catch (err) {
    errMsg = err instanceof Error ? err.message : String(err);
    isCopied = false;
  }

  if (host.copyResetTimer !== undefined) {
    clearTimeout(host.copyResetTimer);
  }
  host.copyState = isCopied ? 'copied' : 'error';
  host.copyResetTimer = setTimeout(() => {
    host.copyResetTimer = undefined;
    host.copyState = 'idle';
  }, 2000);

  host.announce(
    getMessage(host, isCopied ? 'textAreaCopied' : 'textAreaCopyFailed'),
  );
  host.emit<WarTextAreaCopyDetail>('text-area-copy', {
    value: text,
    success: isCopied,
    ...(errMsg ? { error: errMsg } : {}),
  });
  return isCopied;
}

/** Imports text from a local File with encoding and line-ending options, warning on large files. */
export async function handleImportFile(
  host: WarTextAreaHost,
  file: File,
  options?: {
    encoding?: WarTextAreaFileEncoding;
    lineEnding?: WarTextAreaLineEnding | 'preserve';
    mode?: 'replace' | 'insert';
  },
): Promise<{ ok: boolean; text?: string; warning?: string; error?: string }> {
  if (!file || host.disabled || host.readOnly) {
    return { ok: false, error: getMessage(host, 'textAreaImportError') };
  }
  const encoding =
    options?.encoding ?? host.selectedEncoding ?? host.defaultEncoding;
  const lineEnding = options?.lineEnding ?? host.selectedLineEnding ?? 'lf';
  const warnLimit =
    getPositiveLimit(host.importLargeFileWarnBytes) ??
    DEFAULT_LARGE_IMPORT_WARN_BYTES;

  try {
    const decoded: string = await getDecodedFileText(file, encoding);

    const normalized = getNormalizedLineEndings(decoded, lineEnding);
    const warning =
      file.size > warnLimit
        ? getMessage(host, 'textAreaImportLargeWarning', {
            size: formatByteSize(file.size),
          })
        : undefined;

    applyImportedText(options, host, normalized, warning);

    emitImportAnnouncement(warning, host, file, encoding, lineEnding);
    return { ok: true, text: normalized, ...(warning ? { warning } : {}) };
  } catch (err) {
    const msg =
      err instanceof Error && err.message
        ? err.message
        : getMessage(host, 'textAreaImportError');
    host.transientNotice = msg;
    host.announce(msg);
    return { ok: false, error: msg };
  }
}

/** Reads a file as text with the given encoding. */
async function getDecodedFileText(file: File, encoding: string) {
  let decoded: string;
  if (typeof file.arrayBuffer === 'function') {
    const buffer = await file.arrayBuffer();
    decoded = decodeTextBytes(buffer, encoding);
  } else if (typeof file.text === 'function') {
    decoded = (await file.text()).replace(/^\uFEFF/, '');
  } else {
    decoded = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(
        reader.result instanceof ArrayBuffer
          ? decodeTextBytes(reader.result, encoding)
          : typeof reader.result === 'string'
            ? reader.result.replace(/^\uFEFF/, '')
            : ''
      );
      reader.onerror = () => reject(reader.error ?? new Error('File read failed'));
      reader.readAsArrayBuffer(file);
    });
  }
  return decoded;
}

/** Inserts the imported text at the selection or replaces the value. */
function applyImportedText(
  options: { encoding?: WarTextAreaFileEncoding; lineEnding?: WarTextAreaLineEnding | "preserve"; mode?: "replace" | "insert"; } | undefined,
  host: WarTextAreaHost,
  normalized: string,
  warning: string | undefined,
) {
  if (options?.mode === 'insert') {
    const range = getActiveSelectionRange(host);
    const nextVal = host.value.slice(0, range.start) +
      normalized +
      host.value.slice(range.end);
    const caret = range.start + normalized.length;
    applyEditedValue(host, nextVal, caret, caret, 'programmatic', {
      groupKind: 'discrete',
      notice: warning,
    });
  } else {
    host.setValue(normalized);
    if (warning) host.transientNotice = warning;
  }
}

/** Announces the import and emits the import event. */
function emitImportAnnouncement(
  warning: string | undefined,
  host: WarTextAreaHost,
  file: File,
  encoding: string,
  lineEnding: string,
) {
  const announcement = warning || getMessage(host, 'textAreaImportSuccess', { name: file.name });
  host.announce(announcement);
  host.emit<WarTextAreaImportDetail>('text-area-import', {
    fileName: file.name,
    size: file.size,
    encoding,
    lineEnding,
    ...(warning ? { warning } : {}),
  });
}

/** Exports current text as a local file download with encoding and line-ending options. */
export async function handleExportFile(
  host: WarTextAreaHost,
  options?: {
    fileName?: string;
    encoding?: WarTextAreaFileEncoding;
    lineEnding?: WarTextAreaLineEnding;
    mimeType?: string;
  },
): Promise<{
  ok: boolean;
  fileName: string;
  encoding: WarTextAreaFileEncoding;
  lineEnding: WarTextAreaLineEnding;
  size: number;
  content: string;
  error?: string;
}> {
  return (await handleApiFeature(host)).handleExportFile(host, options);
}

/** Emits a chat or email send event and clears the draft when `clearOnSend` is enabled. */
export function handleSend(
  host: WarTextAreaHost,
  trigger: 'enter' | 'shortcut' | 'button' | 'method' = 'method',
): boolean {
  if (host.isEffectivelyDisabled || host.readOnly) return false;
  if (host.pattern === 'email' && host.sendGuard) {
    const bodyOnly = extractEmailBodyWithoutSignature(
      host.value,
      host.signature,
    );
    if (!bodyOnly) {
      handleEmailGuardFailure(host);
      return false;
    }
    host.emailGuardError = '';
  }
  const trimmed = host.value.trim();
  if (!trimmed && host.attachments.length === 0) return false;

  const currentAttachments = [...host.attachments];
  const payloadValue =
    host.pattern === 'email' ? host.getEmailBody() : host.value;
  const allowed = host.emit<WarTextAreaSendDetail>(
    'text-area-send',
    {
      value: payloadValue,
      attachments: currentAttachments,
      trigger,
    },
    { cancelable: true },
  );

  if (!allowed) return false;
  host.announce(getMessage(host, 'textAreaChatSent'));
  if (host.clearOnSend && !host.controlled) {
    applyEditedValue(host, '', 0, 0, 'clear', { groupKind: 'discrete' });
    host.committedValue = '';
    if (host.attachments.length > 0) {
      host.clearAttachments();
    }
  }
  return true;
}

/** Reports an empty email body that blocked sending and refocuses the field. */
function handleEmailGuardFailure(host: WarTextAreaHost) {
  const msg = getMessage(host, 'textAreaEmailEmptyGuard');
  host.emailGuardError = msg;
  host.reported = true;
  host.announce(msg);
  host.emit<WarTextAreaSendBlockedDetail>('text-area-send-blocked', {
    reason: 'empty-body',
    message: msg,
  });
  focusTextarea(host, undefined, false);
}
