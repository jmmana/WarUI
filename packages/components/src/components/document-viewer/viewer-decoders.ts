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

const pageBox = (host: HTMLElement, n: number): HTMLElement => {
  const page = host.ownerDocument.createElement('div');
  page.className = 'page';
  page.dataset['page'] = String(n);
  return page;
};

/** Handle with one page painted by a function. */
function singlePage(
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

/** Creates the built-in decoders, bound to one viewer. */
export function createBuiltInDecoders(
  ctx: BuiltInContext,
): WarDocumentViewerDecoder[] {
  const image: WarDocumentViewerDecoder = {
    name: 'image',
    formats: IMAGE_FORMATS,
    capabilities: { zoom: true, rotate: true, print: true },
    open({ bytes, info }) {
      if (!bytes.byteLength)
        return Promise.reject(
          new WarDocumentViewerError('corrupt', 'The image is empty.'),
        );
      const facts = readImageFacts(bytes, info.format);
      if (facts.width && facts.height)
        ctx.checkPixels(facts.width * facts.height);
      const options = ctx.image();
      const handle = objectUrl(bytes, info.mimeType);
      const metadata = { ...facts, format: info.format };
      return Promise.resolve(
        singlePage(
          (host) => {
            const img = host.ownerDocument.createElement('img');
            img.className = 'page-image';
            img.alt = info.fileName || 'Document page 1';
            img.src = handle.url;
            if (
              options.respectExifOrientation !== false &&
              facts.orientation > 1
            )
              img.dataset['exif'] = String(facts.orientation);
            const page = pageBox(host, 1);
            page.append(img);
            if (facts.animated) {
              const reduce =
                host.ownerDocument.defaultView?.matchMedia?.(
                  '(prefers-reduced-motion: reduce)',
                ).matches ?? false;
              const explicit =
                typeof options.animation === 'object' &&
                options.animation.autoplay !== undefined
                  ? options.animation.autoplay
                  : undefined;
              const play =
                options.animation === false
                  ? false
                  : (explicit ?? (reduce ? false : true));
              page.dataset['animation'] = play ? 'playing' : 'paused';
              ctx.animationState(play ? 'playing' : 'paused');
              img.addEventListener('load', () => {
                const canvas = host.ownerDocument.createElement('canvas');
                canvas.className = 'freeze page-image';
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                canvas.getContext?.('2d')?.drawImage(img, 0, 0);
                page.append(canvas);
              });
            }
            host.replaceChildren(page);
          },
          metadata,
          () => handle.revoke(),
        ),
      );
    },
  };

  const svg: WarDocumentViewerDecoder = {
    name: 'svg',
    formats: ['svg'],
    capabilities: { zoom: true, rotate: true },
    open({ bytes, info }) {
      const options = ctx.svg();
      const text = new TextDecoder().decode(bytes);
      const { svg: clean, blocked } = sanitizeSvg(
        text,
        options.allowExternalResources === true,
      );
      if (!clean)
        return Promise.reject(
          new WarDocumentViewerError('corrupt', 'The SVG is not valid.'),
        );
      if (blocked.length) ctx.securityWarning(blocked);
      const handle = objectUrl(
        new TextEncoder().encode(clean),
        'image/svg+xml',
      );
      return Promise.resolve(
        singlePage(
          (host) => {
            const img = host.ownerDocument.createElement('img');
            img.className = 'page-image';
            img.alt = info.fileName || 'Vector image';
            img.src = handle.url;
            const page = pageBox(host, 1);
            page.append(img);
            host.replaceChildren(page);
          },
          { blocked, format: 'svg' },
          () => handle.revoke(),
        ),
      );
    },
  };

  const text: WarDocumentViewerDecoder = {
    name: 'text',
    formats: ['text'],
    capabilities: { search: true, textLayer: true, zoom: true },
    open({ bytes }) {
      const options = ctx.text();
      const decoded = decodeTextBytes(bytes, options.encoding ?? 'auto');
      return Promise.resolve(
        singlePage((host) => renderText(host, decoded.text, options), {
          encoding: decoded.encoding,
          lines: decoded.text.split('\n').length,
        }),
      );
    },
    decodeFirstPage(prefix, host) {
      renderText(host, new TextDecoder().decode(prefix), {});
      return true;
    },
  };

  const markdown: WarDocumentViewerDecoder = {
    name: 'markdown',
    formats: ['markdown'],
    capabilities: { search: true, textLayer: true, zoom: true },
    open({ bytes }) {
      const options = ctx.markdown();
      const source = decodeTextBytes(bytes).text;
      return Promise.resolve(
        singlePage((host) => {
          const page = pageBox(host, 1);
          page.classList.add('markdown');
          const body = new DOMParser().parseFromString(
            `<body>${renderMarkdown(source, options)}</body>`,
            'text/html',
          ).body;
          for (const el of [
            ...body.querySelectorAll('script,iframe,object,embed,style'),
          ])
            el.remove();
          for (const el of body.querySelectorAll('*'))
            for (const attr of [...el.attributes])
              if (attr.name.startsWith('on')) el.removeAttribute(attr.name);
          page.append(...body.childNodes);
          page.addEventListener('click', (event) => {
            const link = (event.target as Element).closest?.(
              'a[data-link-policy]',
            );
            if (!link) return;
            if (link.getAttribute('data-link-policy') === 'intercept') {
              event.preventDefault();
              ctx.linkClick(link.getAttribute('href') ?? '', event);
            }
          });
          host.replaceChildren(page);
        }),
      );
    },
  };

  const tiff: WarDocumentViewerDecoder = {
    name: 'tiff',
    formats: ['tiff'],
    capabilities: { zoom: true, rotate: true, thumbnails: true },
    open({ bytes }) {
      const pages = parseTiff(bytes);
      if (!pages.length)
        return Promise.reject(
          new WarDocumentViewerError('corrupt', 'The TIFF has no pages.'),
        );
      ctx.checkPages(pages.length);
      for (const p of pages) ctx.checkPixels(p.width * p.height);
      return Promise.resolve({
        pageCount: pages.length,
        metadata: {
          pages: pages.map((p) => ({
            width: p.width,
            height: p.height,
            compression:
              TIFF_COMPRESSION[p.compression] ?? `code ${p.compression}`,
            resolution: `${p.xResolution}x${p.yResolution}`,
          })),
        },
        getPage: (index: number) => {
          const p = pages[index];
          if (!p)
            return Promise.reject(new RangeError(`No page ${index + 1}.`));
          return Promise.resolve({
            width: p.width,
            height: p.height,
            render(host: HTMLElement) {
              if (!paintTiffPage(bytes, p, host))
                throw new WarDocumentViewerError(
                  'decoder',
                  `TIFF compression ${TIFF_COMPRESSION[p.compression] ?? p.compression} needs a decoder plug-in.`,
                  { subtype: 'compression' },
                );
            },
          });
        },
        dispose: () => undefined,
      });
    },
  };

  const pdf: WarDocumentViewerDecoder = {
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
      ctx.checkPages(pageCount);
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
  return [image, svg, text, markdown, tiff, pdf];
}

export type { WarDocumentViewerBytes };
