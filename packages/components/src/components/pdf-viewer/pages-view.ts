/** One page in the DOM: its drawing, text layer and links. */
import type { PagesController } from './pages-controller.js';
import { renderLinks } from './pages-links.js';
import { renderTextLayer, type TextLayer } from './pages-text.js';
import type { WarPdfViewerPage } from './pdf-viewer-types.js';
import type { PageSize } from './pdf-viewer-zoom.js';

/** Largest canvas drawn, in pixels, so high zoom does not run out of memory. */
const MAX_PIXELS = 16_000_000;

/** Device pixels per point, capped by the pixel budget. */
export function getRenderScale(
  page: PageSize,
  scale: number,
  ratio: number,
): number {
  const wanted = scale * ratio;
  const pixels = page.width * page.height * wanted * wanted;
  return pixels > MAX_PIXELS ? wanted * Math.sqrt(MAX_PIXELS / pixels) : wanted;
}

function createBox(className: string, part = ''): HTMLDivElement {
  const box = document.createElement('div');
  box.className = className;
  if (part) box.setAttribute('part', part);
  return box;
}

export class PageView {
  readonly element = createBox('page', 'page');
  /** Everything here is laid out unrotated and turned as one. */
  private readonly content = createBox('content');
  text: TextLayer | undefined;
  private source: WarPdfViewerPage | undefined;
  private abort: AbortController | undefined;
  private scale = 0;
  private drawn = '';

  constructor(
    private readonly owner: PagesController,
    readonly page: number,
  ) {
    this.element.dataset['page'] = String(page);
    this.element.setAttribute('role', 'group');
    this.element.append(this.content);
  }

  /** Positions the page and draws it when its scale changed. */
  place(top: number, box: PageSize, scale: number): void {
    const { style } = this.element;
    const turn = this.owner.host.turn;
    this.element.setAttribute(
      'aria-label',
      this.owner.host.getText('pdfViewerPageOf', {
        page: this.page,
        total: this.owner.document!.pageCount,
      }),
    );
    style.insetBlockStart = `${top}px`;
    style.left = `calc(50% - ${box.width / 2}px)`;
    style.inlineSize = `${box.width}px`;
    style.blockSize = `${box.height}px`;
    const flat = turn % 180 ? { width: box.height, height: box.width } : box;
    this.content.style.inlineSize = `${flat.width}px`;
    this.content.style.blockSize = `${flat.height}px`;
    this.content.style.transform = `translate(-50%, -50%) rotate(${turn}deg)`;
    this.scale = scale;
    const key = scale.toFixed(4);
    if (key === this.drawn) return;
    this.drawn = key;
    void this.renderCanvas();
  }

  /** Draws the canvas, then the text and links over it. */
  private async renderCanvas(): Promise<void> {
    this.abort?.abort();
    const abort = (this.abort = new AbortController());
    const { signal } = abort;
    try {
      const source = (this.source ??= await this.owner.document!.getPage(
        this.page,
      ));
      if (signal.aborted) return;
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      const ratio = globalThis.devicePixelRatio || 1;
      await source.render(canvas, {
        scale: getRenderScale(source, this.scale, ratio),
        signal,
      });
      if (signal.aborted) return;
      this.content.querySelector('canvas')?.remove();
      this.content.querySelector('.failed')?.remove();
      this.content.prepend(canvas);
      this.element.classList.add('is-drawn');
      this.owner.setPageSize(this.page, source);
    } catch {
      if (!signal.aborted) this.renderFailure();
      return;
    }
    await this.renderOverlayLayers(this.source, signal);
  }

  /** Adds, or rescales, the text layer and the links. */
  private async renderOverlayLayers(
    source: WarPdfViewerPage,
    signal: AbortSignal,
  ): Promise<void> {
    // A page stays readable when its text or links cannot be read.
    const runs = (await source.getText?.().catch(() => [])) ?? [];
    const links = (await source.getLinks?.().catch(() => [])) ?? [];
    if (signal.aborted) return;
    this.content.querySelector('.text')?.remove();
    this.content.querySelector('.links')?.remove();
    this.text = renderTextLayer(source, runs, this.scale);
    this.content.append(this.text.element);
    if (links.length)
      this.content.append(renderLinks(this.owner.host, source, links));
    this.owner.decorate?.(this);
  }

  /** A broken page does not break the document. */
  private renderFailure(): void {
    const { host } = this.owner;
    this.drawn = '';
    this.content.replaceChildren();
    const box = createBox('failed');
    box.setAttribute('role', 'alert');
    const message = document.createElement('p');
    message.textContent = host.getText('pdfViewerPageError', {
      page: this.page,
    });
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'action';
    retry.textContent = host.getText('pdfViewerRetry');
    retry.addEventListener('click', () => {
      this.source = undefined;
      this.drawn = 'retry';
      void this.renderCanvas();
    });
    box.append(message, retry);
    this.content.append(box);
  }

  remove(): void {
    this.abort?.abort();
    // Frees the canvas memory at once.
    const canvas = this.content.querySelector('canvas');
    if (canvas) canvas.width = canvas.height = 0;
    this.element.remove();
  }
}
