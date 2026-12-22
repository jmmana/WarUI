/** Draws thumbnails as they scroll into view and reads the outline. */
import type { PdfViewerBase } from './pdf-viewer-base.js';
import type {
  WarPdfViewerDocument,
  WarPdfViewerOutlineItem,
} from './pdf-viewer-types.js';

/** CSS width of a thumbnail. */
export const THUMBNAIL_WIDTH = 120;

export class SidebarController {
  outline: readonly WarPdfViewerOutlineItem[] | null = null;
  readonly collapsed = new Set<WarPdfViewerOutlineItem>();
  private doc: WarPdfViewerDocument | null = null;
  private observer: IntersectionObserver | undefined;
  private readonly drawing = new Map<Element, AbortController>();
  private list: Element | null = null;
  private shownPage = 0;

  constructor(private readonly host: PdfViewerBase) {}

  hostConnected(): void {}

  hostDisconnected(): void {
    this.closeObserver();
  }

  hostUpdated(): void {
    const doc = this.host.handle;
    if (doc !== this.doc) {
      this.closeObserver();
      this.doc = doc;
      this.outline = null;
      this.collapsed.clear();
      if (doc) void this.loadOutline(doc);
    }
    const list = this.host.renderRoot.querySelector('.thumbnails');
    if (list !== this.list) this.createObserver(list);
    if (list && this.shownPage !== this.host.page) this.syncCurrent(list);
  }

  private async loadOutline(doc: WarPdfViewerDocument): Promise<void> {
    let outline: readonly WarPdfViewerOutlineItem[] = [];
    try {
      outline = (await doc.getOutline?.()) ?? [];
    } catch {
      // A broken outline shows as none.
    }
    if (this.doc !== doc) return;
    this.outline = outline;
    this.host.requestUpdate();
  }

  private closeObserver(): void {
    this.observer?.disconnect();
    for (const abort of this.drawing.values()) abort.abort();
    this.drawing.clear();
    this.list = null;
    this.shownPage = 0;
  }

  /** Observes the thumbnails of a list that was just rendered. */
  private createObserver(list: Element | null): void {
    this.closeObserver();
    this.list = list;
    if (!list || typeof IntersectionObserver !== 'function') return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            void this.renderThumbnail(entry.target as HTMLElement);
          else this.closeThumbnail(entry.target);
      },
      { root: list, rootMargin: '200px' },
    );
    for (const button of list.querySelectorAll('[data-thumbnail]'))
      this.observer.observe(button);
  }

  private async renderThumbnail(button: HTMLElement): Promise<void> {
    if (this.drawing.has(button)) return;
    const abort = new AbortController();
    this.drawing.set(button, abort);
    const frame = button.querySelector<HTMLElement>('.paper')!;
    try {
      const page = await this.doc!.getPage(Number(button.dataset['thumbnail']));
      if (abort.signal.aborted) return;
      const turn = this.host.turn;
      const flat = page.width / page.height;
      const ratio = turn % 180 ? 1 / flat : flat;
      frame.style.aspectRatio = String(ratio);
      const canvas = document.createElement('canvas');
      const across = turn % 180 ? page.height : page.width;
      const scale =
        (THUMBNAIL_WIDTH * (globalThis.devicePixelRatio || 1)) / across;
      await page.render(canvas, { scale, signal: abort.signal });
      if (abort.signal.aborted) return;
      canvas.style.transform = `translate(-50%, -50%) rotate(${turn}deg)`;
      canvas.style.width = `${turn % 180 ? 100 / ratio : 100}%`;
      frame.replaceChildren(canvas);
    } catch {
      // The number stays; the main view reports a broken page.
    }
  }

  /** Frees a thumbnail that scrolled far away. */
  private closeThumbnail(button: Element): void {
    this.drawing.get(button)?.abort();
    this.drawing.delete(button);
    const canvas = button.querySelector('canvas');
    if (!canvas) return;
    canvas.width = canvas.height = 0;
    canvas.remove();
  }

  /** Draws the thumbnails again, after a rotation. */
  updateThumbnails(): void {
    this.createObserver(this.list);
  }

  private syncCurrent(list: Element): void {
    this.shownPage = this.host.page;
    const current = list.querySelector<HTMLElement>(
      `[data-thumbnail="${this.host.page}"]`,
    );
    if (!current) return;
    const box = list.getBoundingClientRect();
    const item = current.getBoundingClientRect();
    if (item.top < box.top) list.scrollTop += item.top - box.top - 8;
    else if (item.bottom > box.bottom)
      list.scrollTop += item.bottom - box.bottom + 8;
  }

  /** Redraws when the rotation changes. */
  private turn = 0;

  hostUpdate(): void {
    if (this.turn === this.host.turn) return;
    this.turn = this.host.turn;
    void this.host.updateComplete.then(() => this.updateThumbnails());
  }
}
