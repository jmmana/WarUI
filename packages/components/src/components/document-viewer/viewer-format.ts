import type { WarDocumentViewerInfo } from './viewer-types.js';

export interface DetectedFormat {
  format: string;
  mime: string;
}

const MIME_BY_FORMAT: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  tiff: 'image/tiff',
  svg: 'image/svg+xml',
  markdown: 'text/markdown',
  text: 'text/plain',
  unknown: 'application/octet-stream',
};

const FORMAT_BY_EXT: Record<string, string> = {
  pdf: 'pdf',
  png: 'png',
  jpg: 'jpeg',
  jpeg: 'jpeg',
  gif: 'gif',
  webp: 'webp',
  avif: 'avif',
  tif: 'tiff',
  tiff: 'tiff',
  svg: 'svg',
  md: 'markdown',
  markdown: 'markdown',
  txt: 'text',
};

const ascii = (b: Uint8Array, from: number, to: number): string =>
  String.fromCharCode(...b.subarray(from, to));

/** Maps a MIME type or file extension to a format name, or null. */
export function formatFromHint(hint: string): string | null {
  const h = hint.trim().toLowerCase().replace(/^\./, '');
  for (const [format, mime] of Object.entries(MIME_BY_FORMAT))
    if (mime === h || format === h) return format;
  if (h === 'image/jpg') return 'jpeg';
  return FORMAT_BY_EXT[h] ?? null;
}

/** Detects the format from signature bytes, not from the name. */
export function detectFormat(bytes: Uint8Array): DetectedFormat {
  const make = (format: string): DetectedFormat => ({
    format,
    mime: MIME_BY_FORMAT[format] ?? MIME_BY_FORMAT['unknown']!,
  });
  if (bytes.length >= 5 && ascii(bytes, 0, 5) === '%PDF-') return make('pdf');
  if (
    (bytes[0] === 0xff && bytes[1] === 0xfe) ||
    (bytes[0] === 0xfe && bytes[1] === 0xff) ||
    (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf)
  )
    return make('text');
  if (bytes.length >= 8 && bytes[0] === 0x89 && ascii(bytes, 1, 4) === 'PNG')
    return make('png');
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8)
    return make('jpeg');
  if (bytes.length >= 6 && ascii(bytes, 0, 3) === 'GIF') return make('gif');
  if (
    bytes.length >= 12 &&
    ascii(bytes, 0, 4) === 'RIFF' &&
    ascii(bytes, 8, 12) === 'WEBP'
  )
    return make('webp');
  if (
    bytes.length >= 12 &&
    ascii(bytes, 4, 8) === 'ftyp' &&
    /avif|avis/.test(ascii(bytes, 8, 12))
  )
    return make('avif');
  if (
    bytes.length >= 4 &&
    ((bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a) ||
      (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[3] === 0x2a))
  )
    return make('tiff');
  const head = ascii(bytes, 0, Math.min(bytes.length, 512)).trimStart();
  if (/^(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)?<svg[\s>]/i.test(head))
    return make('svg');
  if (bytes.length > 0) {
    let control = 0;
    const sample = bytes.subarray(0, Math.min(bytes.length, 512));
    for (const b of sample)
      if (b === 0 || b < 9 || (b > 13 && b < 32 && b !== 27)) control += 1;
    if (control === 0) return make('text');
  }
  return make('unknown');
}

/** Whether a detected format passes an acceptedTypes list (formats, MIME types, extensions). */
export function isAccepted(
  detected: DetectedFormat,
  accepted: readonly string[],
): boolean {
  if (!accepted.length) return true;
  return accepted.some((entry) => {
    if (entry === '*/*' || entry === '*') return true;
    if (entry.endsWith('/*'))
      return detected.mime.startsWith(entry.slice(0, -1));
    const format = formatFromHint(entry);
    return format === detected.format || entry.toLowerCase() === detected.mime;
  });
}

/** Builds document info from detected facts. */
export function makeInfo(
  detected: DetectedFormat,
  extra: Partial<WarDocumentViewerInfo>,
): WarDocumentViewerInfo {
  return {
    format: detected.format,
    mimeType: detected.mime,
    fileName: '',
    fileSize: 0,
    pageCount: 0,
    loadMode: 'full',
    encrypted: false,
    ...extra,
  };
}
