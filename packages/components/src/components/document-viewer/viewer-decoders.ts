import {
  WarDocumentViewerError,
  type WarDocumentViewerBytes,
  type WarDocumentViewerDecoded,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerInfo,
} from './viewer-types.js';

const IMAGE_FORMATS = ['png', 'jpeg', 'gif', 'webp', 'avif', 'tiff', 'svg'];

function objectUrl(
  bytes: Uint8Array,
  mime: string,
): { url: string; revoke(): void } {
  const blob = new Blob([bytes as BlobPart], { type: mime });
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const url = URL.createObjectURL(blob);
    return { url, revoke: () => URL.revokeObjectURL(url) };
  }
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return {
    url: `data:${mime};base64,${btoa(binary)}`,
    revoke: () => undefined,
  };
}

/** Raster images and SVG, shown through an img element (SVG never runs scripts that way). */
export const imageDecoder: WarDocumentViewerDecoder = {
  name: 'image',
  formats: IMAGE_FORMATS,
  async decode({
    bytes,
    info,
  }: WarDocumentViewerBytes): Promise<WarDocumentViewerDecoded> {
    await Promise.resolve();
    if (!bytes.byteLength)
      throw new WarDocumentViewerError('corrupt', 'The image is empty.');
    const handle = objectUrl(bytes, info.mimeType);
    return {
      pageCount: 1,
      render(host) {
        const img = host.ownerDocument.createElement('img');
        img.className = 'page-image';
        img.alt = info.fileName || 'Document page 1';
        img.src = handle.url;
        const page = host.ownerDocument.createElement('div');
        page.className = 'page';
        page.dataset['page'] = '1';
        page.append(img);
        host.replaceChildren(page);
      },
      dispose: () => handle.revoke(),
    };
  },
};

function decodeText(bytes: Uint8Array): string {
  return new TextDecoder('utf-8').decode(bytes);
}

/** Plain text and Markdown; Markdown is shown as source text. */
export const textDecoder: WarDocumentViewerDecoder = {
  name: 'text',
  formats: ['text', 'markdown'],
  async decode({
    bytes,
  }: WarDocumentViewerBytes): Promise<WarDocumentViewerDecoded> {
    await Promise.resolve();
    const text = decodeText(bytes);
    return {
      pageCount: 1,
      render(host) {
        const page = host.ownerDocument.createElement('div');
        page.className = 'page';
        page.dataset['page'] = '1';
        const pre = host.ownerDocument.createElement('pre');
        pre.className = 'page-text';
        pre.textContent = text;
        page.append(pre);
        host.replaceChildren(page);
      },
    };
  },
  decodeFirstPage(prefix, host) {
    const page = host.ownerDocument.createElement('div');
    page.className = 'page';
    page.dataset['page'] = '1';
    const pre = host.ownerDocument.createElement('pre');
    pre.className = 'page-text';
    pre.textContent = decodeText(prefix);
    page.append(pre);
    host.replaceChildren(page);
    return true;
  },
};

/** Counts page objects without parsing the whole file. */
export function countPdfPages(bytes: Uint8Array): number {
  let text = '';
  const step = 1 << 16;
  for (let i = 0; i < bytes.length; i += step)
    text += String.fromCharCode(
      ...bytes.subarray(i, Math.min(bytes.length, i + step)),
    );
  return (text.match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? []).length;
}

/** Whether a PDF declares an Encrypt dictionary. */
export function isPdfEncrypted(bytes: Uint8Array): boolean {
  const tail = String.fromCharCode(
    ...bytes.subarray(Math.max(0, bytes.length - 4096)),
  );
  const head = String.fromCharCode(
    ...bytes.subarray(0, Math.min(bytes.length, 4096)),
  );
  return /\/Encrypt\b/.test(tail) || /\/Encrypt\b/.test(head);
}

/**
 * Built-in PDF support reads the structure only: page count and encryption.
 * Painting PDF pages needs a decoder plug-in registered through `decoders`.
 */
export const pdfInfoDecoder: WarDocumentViewerDecoder = {
  name: 'pdf-info',
  formats: ['pdf'],
  async decode(
    { bytes, info },
    { password },
  ): Promise<WarDocumentViewerDecoded> {
    await Promise.resolve();
    if (isPdfEncrypted(bytes)) {
      if (password === undefined)
        throw new WarDocumentViewerError(
          'password',
          'The document is password protected.',
        );
      throw new WarDocumentViewerError(
        'decoder',
        'Decrypting a PDF needs a decoder plug-in; the built-in reader cannot.',
      );
    }
    const pageCount = countPdfPages(bytes);
    if (pageCount === 0)
      throw new WarDocumentViewerError('corrupt', 'The PDF has no pages.');
    return {
      pageCount,
      render(host) {
        const page = host.ownerDocument.createElement('div');
        page.className = 'page page-placeholder';
        page.dataset['page'] = '1';
        page.textContent = `${info.fileName || 'PDF'}: ${pageCount} pages. Register a PDF decoder to paint them.`;
        host.replaceChildren(page);
      },
    };
  },
  decodeFirstPage(_prefix, host, info: WarDocumentViewerInfo) {
    const page = host.ownerDocument.createElement('div');
    page.className = 'page page-placeholder';
    page.dataset['page'] = '1';
    page.textContent = `${info.fileName || 'PDF'}: first bytes received.`;
    host.replaceChildren(page);
    return true;
  },
};

export const builtInDecoders: readonly WarDocumentViewerDecoder[] = [
  imageDecoder,
  textDecoder,
  pdfInfoDecoder,
];
