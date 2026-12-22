/**
 * DocumentViewer file picker button and drag-and-drop overlay.
 * Roadmap IDs: DOCU-A01-F05, DOCU-A01-F06.
 */
import { getViewerText } from '../viewer-texts.js';
import { html, nothing } from 'lit';
import type { WarDocumentViewer } from '../war-document-viewer.js';

/** Renders the open button, or the overlay while a file is dragged over. */
export function render(host: WarDocumentViewer, slot?: string) {
  if (slot === 'open') {
    if (!host.showOpenButton) return nothing;
    return html`<button
      type="button"
      data-action="open"
      @click=${() => host.openFilePicker()}
    >
      ${getViewerText(host, 'documentViewerOpen', 'Open')}
    </button>`;
  }
  if (!host.dragging) return nothing;
  return html`<div class="drop" part="drop">
    ${host.dropOverlayTemplate ? host.dropOverlayTemplate() : getViewerText(host, 'documentViewerDropFile', 'Drop a file to open it')}
  </div>`;
}
