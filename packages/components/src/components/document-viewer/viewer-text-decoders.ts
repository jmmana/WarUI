import { getViewerText } from './viewer-texts.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerDecoded,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerInfo,
} from './viewer-types.js';
import { decodeTextBytes, renderText } from './viewer-media.js';

/** Settings and callbacks the viewer lends to the built-in decoders. */
import {
  type BuiltInContext,
  countPdfPages,
  isPdfEncrypted,
  pageBox,
  singlePage,
} from './viewer-decoder-shared.js';
import {
  createImageDecoder,
  createSvgDecoder,
  createTiffDecoder,
} from './viewer-image-decoders.js';

/** Creates the built-in plain text decoder. */
export function createTextDecoder(
  ctx: BuiltInContext,
): WarDocumentViewerDecoder {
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

  return text;
}

/** Creates the built-in sanitized Markdown decoder. */
export function createMarkdownDecoder(
  ctx: BuiltInContext,
): WarDocumentViewerDecoder {
  const markdown: WarDocumentViewerDecoder = {
    name: 'markdown',
    formats: ['markdown'],
    capabilities: { search: true, textLayer: true, zoom: true },
    async open({ bytes }) {
      // The Markdown renderer downloads with the first Markdown document.
      const { renderMarkdown } = await import('./viewer-media-markdown.js');
      const options = ctx.markdown();
      const source = decodeTextBytes(bytes).text;
      return singlePage((host) => {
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
      });
    },
  };

  return markdown;
}

/** Creates the built-in PDF metadata and placeholder decoder. */
export function createPdfInfoDecoder(
  ctx: BuiltInContext,
): WarDocumentViewerDecoder {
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
          page.textContent = getViewerText(host, 'documentViewerPdfPages', '{name}: {pages} pages. Register a PDF decoder to paint them.', { name: info.fileName || 'PDF', pages: pageCount });
          host.replaceChildren(page);
        },
      };
    },
    decodeFirstPage(_prefix, host, info: WarDocumentViewerInfo) {
      const page = host.ownerDocument.createElement('div');
      page.className = 'page page-placeholder';
      page.dataset['page'] = '1';
      page.textContent = getViewerText(host, 'documentViewerPdfReceived', '{name}: first bytes received.', { name: info.fileName || 'PDF' });
      host.replaceChildren(page);
      return true;
    },
  };
  return pdf;
}

/** Creates the built-in decoders, bound to one viewer. */
export function createBuiltInDecoders(
  ctx: BuiltInContext,
): WarDocumentViewerDecoder[] {
  return [
    createImageDecoder(ctx),
    createSvgDecoder(ctx),
    createTextDecoder(ctx),
    createMarkdownDecoder(ctx),
    createTiffDecoder(ctx),
    createPdfInfoDecoder(ctx),
  ];
}
