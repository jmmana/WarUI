import {
  DEFAULT_MAX_RECENT_VALUES,
  type WarTextAreaFileEncoding,
  type WarTextAreaLineEnding,
} from './text-area-collab-types.js';

/** Normalizes line endings to LF, CRLF, or preserves input. */
export function getNormalizedLineEndings(
  text: string,
  lineEnding: WarTextAreaLineEnding | 'preserve',
): string {
  if (lineEnding === 'preserve') return text;
  const lf = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return lineEnding === 'crlf' ? lf.replace(/\n/g, '\r\n') : lf;
}

/** Encodes text into bytes using UTF-8, UTF-16LE (with BOM), or ISO-8859-1. */
export function getTextBytes(
  text: string,
  encoding: WarTextAreaFileEncoding,
): Uint8Array {
  if (encoding === 'utf-16le') {
    const out = new Uint8Array(2 + text.length * 2);
    out[0] = 0xff;
    out[1] = 0xfe;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      out[2 + i * 2] = code & 0xff;
      out[2 + i * 2 + 1] = (code >> 8) & 0xff;
    }
    return out;
  }
  if (encoding === 'iso-8859-1') {
    const out = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      out[i] = code <= 0xff ? code : 0x3f;
    }
    return out;
  }
  return new TextEncoder().encode(text);
}

/** Decodes raw bytes using TextDecoder (falling back to UTF-8 if needed). */
export function parseTextBytes(
  buffer: ArrayBuffer,
  encoding = 'utf-8',
): string {
  const bytes = new Uint8Array(buffer);
  const norm = encoding.trim().toLowerCase();
  const effectiveEncoding =
    norm === 'utf-16' || norm === 'utf-16le'
      ? 'utf-16le'
      : norm === 'latin1' || norm === 'iso-8859-1'
        ? 'iso-8859-1'
        : 'utf-8';
  let text: string;
  if (typeof TextDecoder !== 'undefined') {
    try {
      text = new TextDecoder(effectiveEncoding).decode(bytes);
    } catch {
      text = new TextDecoder('utf-8').decode(bytes);
    }
  } else {
    text = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  }
  return text.replace(/^\uFEFF/, '');
}

/** Parses stored recent values array safely. */
export function parseRecentValuesStorage(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    // Ignore malformed storage entries.
  }
  return [];
}

/** Prepends a non-empty value deduplicated and capped at `max`. */
export function applyRecentValue(
  list: readonly string[],
  value: string,
  max = DEFAULT_MAX_RECENT_VALUES,
): string[] {
  const trimmed = value.trim();
  if (!trimmed) return [...list];
  const safeMax = Math.max(1, Math.floor(max));
  const next = [value, ...list.filter((item) => item !== value)];
  return next.slice(0, safeMax);
}

export { getNormalizedLineEndings as normalizeLineEndings };

export { getTextBytes as encodeTextBytes };

/** Downloads bytes as a file through a temporary link when the browser can create object URLs. */
export function handleDownloadFile(
  doc: Document,
  bytes: Uint8Array,
  mimeType: string,
  fileName: string,
): void {
  if (
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return;
  }
  const blob = new Blob([bytes as unknown as BlobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = doc.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  doc.body.append(anchor);
  anchor.click();
  anchor.remove();
  if (typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}
