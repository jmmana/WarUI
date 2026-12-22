/** Public methods of the PDF viewer. */
import { loadFeature } from '../../base/features.js';
import { PdfViewerBase } from './pdf-viewer-base.js';
import { openDocument } from './pdf-viewer-load.js';
import type {
  WarPdfViewerSearchDetail,
  WarPdfViewerSearchOptions,
  WarPdfViewerState,
  WarPdfViewerZoom,
} from './pdf-viewer-types.js';
import { getClampedZoom, getZoomStep } from './pdf-viewer-zoom.js';

export abstract class PdfViewerApi extends PdfViewerBase {
  /** Number of pages; 0 until a document is open. */
  get pageCount(): number {
    return this.totalPages;
  }

  /** `idle`, `loading`, `ready`, `password` or `error`. */
  get viewerState(): WarPdfViewerState {
    return this.status;
  }

  /** Shows a page, clamped to the document. */
  goToPage(page: number): void {
    const last = this.totalPages || Number.MAX_SAFE_INTEGER;
    this.page = Math.min(last, Math.max(1, Math.trunc(page) || 1));
  }

  nextPage(): void {
    this.goToPage(this.page + 1);
  }

  previousPage(): void {
    this.goToPage(this.page - 1);
  }

  /** Changes the zoom and fires `war-zoom-change`. */
  setZoom(zoom: WarPdfViewerZoom): void {
    const next =
      typeof zoom === 'number'
        ? getClampedZoom(zoom, this.minZoom, this.maxZoom)
        : zoom;
    if (next === this.zoom) return;
    this.zoom = next;
    this.send('zoom-change', { zoom: next });
  }

  zoomIn(): void {
    this.setZoom(getZoomStep(this.zoomPercent, 1));
  }

  zoomOut(): void {
    this.setZoom(getZoomStep(this.zoomPercent, -1));
  }

  /** Turns every page by a quarter turn (or the given degrees). */
  rotate(degrees = 90): void {
    this.rotation = (this.turn + degrees + 360) % 360;
  }

  /** Opens the document again. */
  reload(): Promise<void> {
    return openDocument(this);
  }

  /** Highlights every match and shows the first one from the current page. */
  async search(
    query: string,
    options: WarPdfViewerSearchOptions = {},
  ): Promise<WarPdfViewerSearchDetail> {
    const feature = await loadFeature<typeof import('./features/search.js')>(
      this,
      'search',
    );
    await this.updateComplete;
    return feature
      ? feature.handleSearch(this, query, options)
      : this.searchInfo;
  }

  findNext(): void {
    this.feature<typeof import('./features/search.js')>(
      'search',
    )?.handleMatchStep(this, 1);
  }

  findPrevious(): void {
    this.feature<typeof import('./features/search.js')>(
      'search',
    )?.handleMatchStep(this, -1);
  }

  /** Removes the highlights. */
  clearSearch(): void {
    this.feature<typeof import('./features/search.js')>(
      'search',
    )?.handleSearchClear(this);
  }

  /** Opens the search bar and puts the focus in it. */
  async openSearch(): Promise<void> {
    if (this.disableSearch) return;
    this.isSearchOpen = true;
    const found = await loadFeature(this, 'search');
    if (!found) return void (this.failedChunk = true);
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLInputElement>('.search input')?.focus();
  }

  closeSearch(): void {
    this.isSearchOpen = false;
    this.clearSearch();
    this.renderRoot.querySelector<HTMLElement>('.viewport')?.focus();
  }

  /** Saves the file. */
  async download(): Promise<void> {
    const feature = await loadFeature<typeof import('./features/output.js')>(
      this,
      'output',
    );
    if (!feature) return void (this.failedChunk = true);
    await feature.handleDownload(this);
  }

  /** Prepares every page and opens the print dialog of the browser. */
  async print(): Promise<void> {
    const feature = await loadFeature<typeof import('./features/output.js')>(
      this,
      'output',
    );
    if (!feature) return void (this.failedChunk = true);
    await feature.handlePrint(this);
  }
}
