/** Keeps the pages near the viewport in the DOM and follows zoom and page. */
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { getFeatureController } from '../../base/features.js';
import type { PdfViewerBase } from './pdf-viewer-base.js';
import type { WarPdfViewerDocument } from './pdf-viewer-types.js';
import {
  CSS_UNITS,
  getRotatedSize,
  getScale,
  type PageSize,
} from './pdf-viewer-zoom.js';
import {
  getFitSize,
  getPageAtScroll,
  getReadingOffset,
} from './pages-geometry.js';
import { PageView } from './pages-view.js';

/** Space around and between pages, in CSS pixels. */
export const PAGE_GAP = 12;

/** Adds what a search wants to show on a drawn page. */
export type PageDecorator = (view: PageView) => void;

export class PagesController {
  private doc: WarPdfViewerDocument | null = null;
  private axis: VirtualAxis | undefined;
  private readonly sizes = new Map<number, PageSize>();
  readonly views = new Map<number, PageView>();
  private viewport: HTMLElement | null = null;
  private watcher: ResizeObserver | undefined;
  private key = '';
  private scale = CSS_UNITS;
  private shownPage = 1;
  /** Scroll position set by code: its event does not change the page. */
  private ownScroll = -1;
  private frame = 0;
  decorate: PageDecorator | undefined;

  constructor(readonly host: PdfViewerBase) {}

  hostConnected(): void {}

  hostDisconnected(): void {
    this.closeViewport();
  }

  hostUpdated(): void {
    const viewport =
      this.host.renderRoot.querySelector<HTMLElement>('.viewport');
    if (!viewport || !this.host.handle) return this.closeViewport();
    if (viewport !== this.viewport) this.syncViewport(viewport);
    if (this.host.handle !== this.doc) return void this.open(this.host.handle);
    this.sync();
  }

  /** Listens to the viewport that was just rendered. */
  private syncViewport(viewport: HTMLElement): void {
    this.closeViewport();
    this.viewport = viewport;
    viewport.addEventListener('scroll', this.handleScroll, { passive: true });
    if (typeof ResizeObserver === 'function') {
      this.watcher = new ResizeObserver(() => this.sync());
      this.watcher.observe(viewport);
    }
  }

  private closeViewport(): void {
    this.viewport?.removeEventListener('scroll', this.handleScroll);
    this.watcher?.disconnect();
    cancelAnimationFrame?.(this.frame);
    for (const view of this.views.values()) view.remove();
    this.views.clear();
    this.sizes.clear();
    this.viewport = null;
    this.doc = null;
    this.axis = undefined;
    this.key = '';
  }

  /** Reads the first page: its size stands for the pages not read yet. */
  private async open(doc: WarPdfViewerDocument): Promise<void> {
    this.doc = doc;
    this.axis = undefined;
    this.sizes.clear();
    for (const view of this.views.values()) view.remove();
    this.views.clear();
    this.key = '';
    try {
      const first = await doc.getPage(1);
      if (this.doc !== doc) return;
      this.sizes.set(1, { width: first.width, height: first.height });
    } catch {
      if (this.doc !== doc) return;
      // A broken first page shows its own error; assume A4.
      this.sizes.set(1, { width: 595, height: 842 });
    }
    this.shownPage = this.host.page;
    this.sync();
  }

  /** Size of a page at the current scale and rotation. */
  private getPageBox(page: number): PageSize {
    const size = this.sizes.get(page) ?? this.sizes.get(1)!;
    const turned = getRotatedSize(size, this.host.turn);
    return {
      width: Math.round(turned.width * this.scale),
      height: Math.round(turned.height * this.scale),
    };
  }

  /** Lays out at a new scale or rotation, keeping the reading position. */
  private updateLayout(): void {
    const { host } = this;
    const fraction =
      host.page === this.shownPage && this.axis
        ? getReadingOffset(this.axis, this.viewport!, this.shownPage)
        : 0;
    this.createAxis();
    this.scrollToPage(host.page);
    if (!fraction) return;
    const axis = this.axis!;
    const size = axis.offset(host.page) - axis.offset(host.page - 1);
    this.viewport!.scrollTop += fraction * size;
    this.ownScroll = this.viewport!.scrollTop;
    this.renderPages();
  }

  /** Applies zoom, rotation, viewport size and page to what is shown. */
  sync(): void {
    const { viewport, host } = this;
    if (!viewport || !this.sizes.has(1)) return;
    const box = {
      width: viewport.clientWidth - PAGE_GAP * 2,
      height: viewport.clientHeight - PAGE_GAP * 2,
    };
    const scale = getScale(
      host.zoom,
      getFitSize(this.sizes.values(), host.turn),
      { width: Math.max(0, box.width), height: Math.max(0, box.height) },
      { min: host.minZoom, max: host.maxZoom },
    );
    const key = `${scale.toFixed(4)}:${host.turn}`;
    if (key !== this.key) {
      this.key = key;
      this.scale = scale;
      host.zoomPercent = Math.round((scale / CSS_UNITS) * 100);
      this.updateLayout();
    } else if (host.page !== this.shownPage) this.scrollToPage(host.page);
    else this.renderPages();
  }

  /** Builds the virtual axis for the current scale. */
  private createAxis(): void {
    const count = this.doc!.pageCount;
    this.axis = new VirtualAxis({
      count,
      estimate: this.getPageBox(1).height + PAGE_GAP,
      overscan: this.viewport!.clientHeight / 2,
    });
    for (const page of this.sizes.keys())
      this.axis.measure(
        page - 1,
        this.getPageBox(page).height + PAGE_GAP,
        0,
        this.viewport!.clientHeight,
      );
    this.updateSheet();
  }

  /** Gives the scroll area its height and the width of the widest page. */
  private updateSheet(): void {
    const sheet = this.viewport!.querySelector<HTMLElement>('.sheet')!;
    let width = 0;
    for (const page of this.sizes.keys())
      width = Math.max(width, this.getPageBox(page).width);
    const height = this.axis!.scrollSize(this.viewport!.clientHeight);
    sheet.style.blockSize = `${height + PAGE_GAP}px`;
    sheet.style.inlineSize = `${width + PAGE_GAP * 2}px`;
  }

  /** Scrolls so that a page starts at the top. */
  scrollToPage(page: number): void {
    const { viewport, axis } = this;
    if (!viewport || !axis) return;
    const index = Math.min(Math.max(page, 1), this.doc!.pageCount) - 1;
    viewport.scrollTop = axis.scrollToIndex(
      index,
      'start',
      viewport.scrollTop,
      viewport.clientHeight,
    );
    this.ownScroll = viewport.scrollTop;
    this.setShownPage(index + 1);
    this.renderPages();
  }

  /** Records the page in view and tells the page of the application. */
  private setShownPage(page: number): void {
    const changed = page !== this.shownPage;
    this.shownPage = page;
    this.host.page = page;
    if (!changed) return;
    this.host.announceText('pdfViewerPageOf', {
      page,
      total: this.doc!.pageCount,
    });
    this.host.send('page-change', { page });
  }

  private readonly handleScroll = (): void => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const { viewport, axis } = this;
      if (!viewport || !axis) return;
      if (Math.abs(viewport.scrollTop - this.ownScroll) > 2) {
        this.ownScroll = -1;
        this.setShownPage(getPageAtScroll(axis, viewport, this.doc!.pageCount));
      }
      this.renderPages();
    });
  };

  /** Adds the pages near the viewport and removes the others. */
  private renderPages(): void {
    const { viewport, axis } = this;
    if (!viewport || !axis) return;
    const { visible } = axis.visibleRange(
      viewport.scrollTop,
      viewport.clientHeight,
    );
    // Without layout (hidden or not measured) keep the current page only.
    const start = viewport.clientHeight ? visible.start : this.shownPage - 1;
    const end = viewport.clientHeight ? visible.end : this.shownPage;
    for (const [page, view] of this.views)
      if (page <= start || page > end) {
        view.remove();
        this.views.delete(page);
      }
    for (let page = start + 1; page <= end; page++) this.renderPage(page);
  }

  /** Creates or moves one page. */
  private renderPage(page: number): void {
    const { viewport, axis } = this;
    let view = this.views.get(page);
    if (!view) {
      view = new PageView(this, page);
      this.views.set(page, view);
      // Keep the DOM in page order for reading and text selection.
      const after = [...this.views.keys()].filter((other) => other > page);
      const next = after.length
        ? this.views.get(Math.min(...after))!.element
        : null;
      viewport!.querySelector('.sheet')!.insertBefore(view.element, next);
    }
    const top =
      axis!.offset(page - 1) -
      axis!.toLogical(viewport!.scrollTop, viewport!.clientHeight) +
      viewport!.scrollTop;
    view.place(top + PAGE_GAP, this.getPageBox(page), this.scale);
  }

  /** A page told its real size: fix the layout without moving what is read. */
  setPageSize(page: number, size: PageSize): void {
    const known = this.sizes.get(page) ?? this.sizes.get(1)!;
    this.sizes.set(page, size);
    if (known.width === size.width && known.height === size.height) return;
    const { viewport, axis } = this;
    if (!viewport || !axis) return;
    const wasOwn = this.ownScroll === viewport.scrollTop;
    const scroll = axis.measure(
      page - 1,
      this.getPageBox(page).height + PAGE_GAP,
      viewport.scrollTop,
      viewport.clientHeight,
    );
    this.updateSheet();
    viewport.scrollTop = scroll;
    if (wasOwn) this.ownScroll = viewport.scrollTop;
    // A wider page can change what "fit" means.
    if (typeof this.host.zoom === 'string') this.sync();
    this.renderPages();
  }

  get document(): WarPdfViewerDocument | null {
    return this.doc;
  }
}

/** The pages controller of a viewer, once the pages have loaded. */
export function getPagesController(
  host: PdfViewerBase,
): PagesController | undefined {
  return getFeatureController<PagesController>(host, 'pages');
}
