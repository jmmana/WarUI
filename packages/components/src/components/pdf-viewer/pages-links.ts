/** Links of a page. Only safe protocols, opened without access to this page. */
import type { PdfViewerBase } from './pdf-viewer-base.js';
import type { WarPdfViewerLink, WarPdfViewerPage } from './pdf-viewer-types.js';
import { getSafeUrl } from './pdf-viewer-url.js';

/** An anchor for an outside address; the application may cancel it. */
export function createUrlLink(
  host: PdfViewerBase,
  url: string,
): HTMLAnchorElement {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.addEventListener('click', (event) => {
    if (!host.send('link-click', { url }, true)) event.preventDefault();
  });
  return anchor;
}

/** A button that jumps inside the document. */
function createPageLink(host: PdfViewerBase, page: number): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.addEventListener('click', () => {
    host.page = Math.min(Math.max(1, page), host.totalPages);
  });
  return button;
}

/** Builds the link boxes of a page, without unsafe addresses. */
export function renderLinks(
  host: PdfViewerBase,
  page: WarPdfViewerPage,
  links: readonly WarPdfViewerLink[],
): HTMLDivElement {
  const layer = document.createElement('div');
  layer.className = 'links';
  for (const link of links) {
    const url = getSafeUrl(link.url);
    if (!url && !link.page) continue;
    const element = url
      ? createUrlLink(host, url)
      : createPageLink(host, link.page!);
    const name = url || host.getText('pdfViewerGoToPage', { page: link.page! });
    element.setAttribute('aria-label', name);
    element.title = name;
    const { style } = element;
    style.left = `${(link.x / page.width) * 100}%`;
    style.top = `${(link.y / page.height) * 100}%`;
    style.width = `${(link.width / page.width) * 100}%`;
    style.height = `${(link.height / page.height) * 100}%`;
    layer.append(element);
  }
  return layer;
}
