/** The scrolling pages: virtualization, drawing, text and links. */
import { html, type TemplateResult } from 'lit';
import type { WarPdfViewer } from '../war-pdf-viewer.js';
import { PagesController } from '../pages-controller.js';

export { pagesStyles as styles } from '../pages-styles.js';
export { handleViewerKey } from '../pdf-viewer-keys.js';

/** Creates the controller that fills the viewport. */
export function createController(host: WarPdfViewer): PagesController {
  return new PagesController(host);
}

/** Renders the empty viewport the controller fills. */
export function render(host: WarPdfViewer): TemplateResult {
  // Lit owns the two empty boxes; the controller owns what is inside them.
  return html`<div
    class="viewport"
    part="viewport"
    tabindex="0"
    dir="ltr"
    role="region"
    aria-label=${host.getText('pdfViewerPages')}
  >
    <div class="sheet"></div>
  </div>`;
}
