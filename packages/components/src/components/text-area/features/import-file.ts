/** importFile: reads a text file into the field; loaded once `importExport` is set or on the first call. */
import { type WarTextAreaFileEncoding, type WarTextAreaLineEnding, DEFAULT_LARGE_IMPORT_WARN_BYTES, decodeTextBytes, getNormalizedLineEndings } from '../text-area-collaboration-helpers.js';
import { getPositiveLimit } from '../text-area-helpers.js';
import { formatByteSize } from '../text-area-editing-helpers.js';
import type { WarTextAreaImportDetail } from '../text-area-feature-event-types.js';
import { getMessage } from '../text-area-i18n-messages.js';
import { getActiveSelectionRange } from '../text-area-selection.js';
import { applyEditedValue } from '../text-area-value-commit.js';
import type { WarTextAreaHost } from '../text-area-host.js';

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
