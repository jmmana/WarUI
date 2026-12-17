import {
  isAcceptedDropFile,
  DEFAULT_DROP_MAX_BYTES,
  formatByteSize,
  cleanPastedText,
} from './text-area-editing-helpers.js';
import { normalizeNonNegativeLimit } from './text-area-helpers.js';
import type { WarTextAreaDropDetail } from './text-area-event-types.js';
import { getMessage } from './text-area-i18n-messages.js';
import { getActiveSelectionRange } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Is drop enabled for the text area. */
export function isDropEnabled(host: WarTextAreaHost): boolean {
  return (
    !host.disabled &&
    !host.readOnly &&
    (host.dropText ||
      host.attachable ||
      host.pattern === 'chat' ||
      Boolean(host.acceptFiles.trim()))
  );
}

/** Handle drag enter for the text area. */
export function handleDragEnter(host: WarTextAreaHost, event: DragEvent): void {
  if (!isDropEnabled(host)) return;
  event.preventDefault();
  host.isDragActive = true;
}

/** Handle drag over for the text area. */
export function handleDragOver(host: WarTextAreaHost, event: DragEvent): void {
  if (!isDropEnabled(host)) return;
  event.preventDefault();
  if (!host.isDragActive) host.isDragActive = true;
}

/** Handle drag leave for the text area. */
export function handleDragLeave(host: WarTextAreaHost, event: DragEvent): void {
  if (!host.isDragActive) return;
  const current = event.currentTarget as HTMLElement | null;
  const related = event.relatedTarget as Node | null;
  if (current && related && current.contains(related)) return;
  host.isDragActive = false;
}

/** Handle drop for the text area. */
export function handleDrop(host: WarTextAreaHost, event: DragEvent): void {
  if (!isDropEnabled(host)) return;
  event.preventDefault();
  host.isDragActive = false;

  const dt = event.dataTransfer;
  if (!dt) return;

  if (dt.files && dt.files.length > 0) {
    if (host.attachable || host.pattern === 'chat') {
      host.addAttachments(dt.files);
    } else {
      void handleProcessDroppedFile(host, dt.files[0]!);
    }
    return;
  }

  if (host.dropText) {
    const droppedText = dt.getData('text/plain');
    if (droppedText) {
      handleInsertDroppedContent(host, droppedText, 'text');
    }
  }
}

/** Handle file input change for the text area. */
export function handleFileInputChange(
  host: WarTextAreaHost,
  event: Event,
): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) {
    void handleProcessDroppedFile(host, file);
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

/** Insert dropped content for the text area. */
export function handleInsertDroppedContent(
  host: WarTextAreaHost,
  rawText: string,
  kind: 'text' | 'file',
  fileName?: string,
  size?: number,
): void {
  const cleaned = host.pasteRules
    ? cleanPastedText(rawText, host.pasteRules).text
    : rawText;
  const range = getActiveSelectionRange(host);
  const nextValue =
    host.value.slice(0, range.start) + cleaned + host.value.slice(range.end);
  const caret = range.start + cleaned.length;

  applyEditedValue(host, nextValue, caret, caret, 'drop', {
    groupKind: 'discrete',
  });
  host.emit<WarTextAreaDropDetail>('text-area-drop', {
    kind,
    text: cleaned,
    fileName,
    size,
  });
  host.announce(getMessage(host, 'textAreaDropInserted'));
}

/** Handle chat attach change for the text area. */
export function handleChatAttachChange(
  host: WarTextAreaHost,
  event: Event,
): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    host.addAttachments(input.files);
  }
  input.value = '';
}
