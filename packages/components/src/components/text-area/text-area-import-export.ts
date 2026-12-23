import type { WarTextAreaCopyDetail, WarTextAreaSendDetail } from './text-area-event-types.js';
import { type WarTextAreaFileEncoding, type WarTextAreaLineEnding } from './text-area-collaboration-helpers.js';
import type { WarTextAreaSendBlockedDetail } from './text-area-feature-event-types.js';
import { extractEmailBodyWithoutSignature } from './text-area-patterns-helpers.js';
import { handleApiFeature } from './text-area-lazy-features.js';
import { getMessage } from './text-area-i18n-messages.js';
import { loadFeature } from '../../base/features.js';
import type * as ImportFile from './features/import-file.js';
import { applySelectionToElement, focusTextarea } from './text-area-selection.js';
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

/** Imports a text file into the field; the reading code arrives with `importExport` or the first call. */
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
  const loaded = host.feature<typeof ImportFile>('importFile') ?? (await loadFeature<typeof ImportFile>(host, 'importFile'));
  if (loaded) return loaded.handleImportFile(host, file, options);
  const msg = getMessage(host, 'textAreaImportError');
  host.transientNotice = msg;
  host.announce(msg);
  return { ok: false, error: msg };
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
