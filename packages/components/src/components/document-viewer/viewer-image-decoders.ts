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
import { type BuiltInContext, objectUrl, pageBox, singlePage } from './viewer-decoder-shared.js';

/** Renders an image page with optional EXIF orientation and animated freeze frame. */
function renderImagePage(host: HTMLElement, info: WarDocumentViewerInfo, options: WarDocumentViewerImageOptions, facts: ReturnType<typeof readImageFacts>, url: string, ctx: BuiltInContext): void {
  const img = host.ownerDocument.createElement('img');
  img.className = 'page-image';
  img.alt = info.fileName || 'Document page 1';
  img.src = url;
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
}

/** Creates the built-in raster image decoder (PNG, JPEG, GIF, WebP, AVIF). */
export function createImageDecoder(ctx: BuiltInContext): WarDocumentViewerDecoder {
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
          (host) => renderImagePage(host, info, options, facts, handle.url, ctx),
          metadata,
          () => handle.revoke(),
        ),
      );
    },
  };

  return image;
}

/** Creates the built-in sanitized SVG decoder. */
export function createSvgDecoder(ctx: BuiltInContext): WarDocumentViewerDecoder {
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

  return svg;
}

/** Creates the built-in multi-page TIFF decoder. */
export function createTiffDecoder(ctx: BuiltInContext): WarDocumentViewerDecoder {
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

  return tiff;
}
