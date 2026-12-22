import { html, nothing } from 'lit';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { PdfViewerApi } from './pdf-viewer-api.js';
import { closeDocument, isStale, openDocument } from './pdf-viewer-load.js';
import { renderStatus } from './pdf-viewer-status.js';
import { pdfViewerStyles } from './pdf-viewer-styles.js';

export type * from './pdf-viewer-types.js';

/**
 * A PDF viewer with virtualized pages, zoom, rotation, search, selectable text,
 * thumbnails, outline, download and print. The page supplies the PDF engine
 * through `engine` (for example a pdf.js adapter); WarUI ships none.
 * Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-pdf-viewer
 *
 * @slot toolbar-start - Controls at the start of the toolbar.
 * @slot toolbar-end - Controls at the end of the toolbar.
 * @slot empty - Shown while there is no `src`.
 * @csspart base - The frame of the viewer.
 * @csspart toolbar - The toolbar.
 * @csspart button - A toolbar button.
 * @csspart page-input - The page number box.
 * @csspart zoom-select - The zoom list.
 * @csspart search - The search bar.
 * @csspart sidebar - The side panel.
 * @csspart thumbnail - One thumbnail button.
 * @csspart outline - The outline list.
 * @csspart viewport - The scrolling area.
 * @csspart page - One page.
 * @csspart text-layer - The selectable text of a page.
 * @csspart highlight - A search match.
 * @csspart status - Loading, empty, password and error messages.
 * @csspart error - Error message.
 * @csspart retry - Retry button.
 * @csspart password - Password form.
 * @cssprop --war-pdf-viewer-block-size - Height of the viewer (default 36rem).
 * @cssprop --war-pdf-viewer-stage-bg - Behind the pages.
 * @cssprop --war-pdf-viewer-page-bg - A page before it is drawn (default white).
 * @cssprop --war-pdf-viewer-accent - Current page, focus and buttons.
 * @cssprop --war-pdf-viewer-highlight - Search matches.
 * @cssprop --war-pdf-viewer-highlight-current - The match in view.
 * @cssprop --war-pdf-viewer-sidebar-inline-size - Width of the side panel.
 * @cssprop --war-pdf-viewer-radius - Corner radius.
 * @fires {CustomEvent<{pageCount: number}>} war-load - The document is open.
 * @fires {CustomEvent<WarPdfViewerErrorDetail>} war-error - It could not be opened.
 * @fires {CustomEvent<{incorrect: boolean}>} war-password-required - The document is encrypted.
 * @fires {CustomEvent<{page: number}>} war-page-change - Another page is in view.
 * @fires {CustomEvent<{zoom: WarPdfViewerZoom}>} war-zoom-change - The zoom was changed.
 * @fires {CustomEvent<WarPdfViewerSearchDetail>} war-search-change - Matches or current match changed.
 * @fires {CustomEvent<{url: string}>} war-link-click - A link was activated; cancel to stop it.
 */
export class WarPdfViewer extends PdfViewerApi {
  static override styles = [WarElement.styles, pdfViewerStyles];

  static override features = defineFeatures({
    pages: {
      props: { engine: null, src: null },
      load: () => import('./features/pages.js'),
    },
    toolbar: {
      props: { disableSearch: false, disableDownload: false },
      load: () => import('./features/toolbar.js'),
    },
    search: { props: {}, load: () => import('./features/search.js') },
    sidebar: {
      props: { sidebar: '' },
      load: () => import('./features/sidebar.js'),
    },
    output: { props: {}, load: () => import('./features/output.js') },
  });

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.addEventListener('keydown', this.#handleKey);
    this.disposables.add(() => {
      this.removeEventListener('keydown', this.#handleKey);
      // A move disconnects and connects at once: only let go when it stays out.
      queueMicrotask(() => {
        if (this.isConnected) return;
        closeDocument(this);
        this.status = 'idle';
      });
    });
    if (this.hasUpdated) this.requestUpdate();
  }

  /** @internal Downloads the toolbar code; a failure offers Retry. */
  async loadToolbar(): Promise<void> {
    this.failedChunk = false;
    if (this.hideToolbar) return;
    this.failedChunk = !(await loadFeature(this, 'toolbar'));
  }

  /** Shortcuts arrive with the pages: before that there is nothing to move. */
  readonly #handleKey = (event: KeyboardEvent): void =>
    this.feature<typeof import('./features/pages.js')>(
      'pages',
    )?.handleViewerKey(this, event);

  override firstUpdated(): void {
    void this.loadToolbar();
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    if (isStale(this)) void openDocument(this);
    if (changed.has('sidebar') && this.sidebar)
      void loadFeature(this, 'sidebar').then(
        (found) => found || (this.failedChunk = true),
      );
    if (changed.has('hideToolbar') && !this.hideToolbar)
      void this.loadToolbar();
  }

  override render() {
    const ready = this.status === 'ready';
    return html`<div
      class="frame"
      part="base"
      role="region"
      aria-label=${this.label || this.getText('pdfViewerLabel')}
      data-state=${this.status}
    >
      ${this.hideToolbar ? nothing : this.#renderToolbar()}
      ${this.isSearchOpen && ready ? this.renderFeature('search') : nothing}
      <div class="body">
        ${this.sidebar && ready ? this.#renderSidebar() : nothing}
        <div class="stage">
          ${ready ? this.renderFeature('pages') : renderStatus(this)}
        </div>
      </div>
      ${this.renderFeature('output')}
    </div>`;
  }

  /** The side panel, or an empty one of the same width while it loads. */
  #renderSidebar() {
    return this.feature('sidebar')
      ? this.renderFeature('sidebar')
      : html`<div class="sidebar"></div>`;
  }

  /** The toolbar, its placeholder while it loads, or Retry. */
  #renderToolbar() {
    if (this.failedChunk)
      return html`<div class="toolbar" role="alert">
        <span>${this.getText('pdfViewerToolsError')}</span>
        <button
          type="button"
          class="action"
          part="retry"
          @click=${() => void this.loadToolbar()}
        >
          ${this.getText('pdfViewerRetry')}
        </button>
      </div>`;
    return this.feature('toolbar')
      ? this.renderFeature('toolbar')
      : html`<div class="toolbar"></div>`;
  }
}

defineWarElement('pdf-viewer', WarPdfViewer);

declare global {
  interface HTMLElementTagNameMap {
    'war-pdf-viewer': WarPdfViewer;
  }
}
