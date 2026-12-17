import {
  WarDocumentViewerError,
  type WarDocumentViewerBytes,
  type WarDocumentViewerDecoded,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerDocumentHandle,
  type WarDocumentViewerImageOptions,
  type WarDocumentViewerInfo,
  type WarDocumentViewerMarkdownOptions,
  type WarDocumentViewerSvgOptions,
  type WarDocumentViewerTextOptions,
} from './viewer-types.js';
import {
  decodeTextBytes,
  paintTiffPage,
  parseTiff,
  readImageFacts,
  renderMarkdown,
  renderText,
  sanitizeSvg,
  TIFF_COMPRESSION,
} from './viewer-media.js';

const IMAGE_FORMATS = ['png', 'jpeg', 'gif', 'webp', 'avif'];

/** Settings and callbacks the viewer lends to the built-in decoders. */
export interface BuiltInContext {
  image(): WarDocumentViewerImageOptions;
  svg(): WarDocumentViewerSvgOptions;
  text(): WarDocumentViewerTextOptions;
  markdown(): WarDocumentViewerMarkdownOptions;
  checkPixels(pixels: number): void;
  checkPages(pages: number): void;
  securityWarning(blocked: string[]): void;
  linkClick(href: string, event: Event): void;
  animationPlaying(): boolean;
  animationState(state: 'playing' | 'paused'): void;
}

/** Executes objectUrl. */
export function objectUrl(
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

export const pageBox = (host: HTMLElement, n: number): HTMLElement => {
  const page = host.ownerDocument.createElement('div');
  page.className = 'page';
  page.dataset['page'] = String(n);
  return page;
};

/** Handle with one page painted by a function. */
export function singlePage(
  paint: (page: HTMLElement) => void,
  metadata: Record<string, unknown> = {},
  dispose: () => void = () => undefined,
): WarDocumentViewerDocumentHandle {
  return {
    pageCount: 1,
    metadata,
    getPage: () => Promise.resolve({ render: (host) => paint(host) }),
    dispose,
  };
}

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

