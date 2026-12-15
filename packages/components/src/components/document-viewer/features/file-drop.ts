/**
 * DocumentViewer file picker button and drag-and-drop overlay.
 * Roadmap IDs: DOCU-A01-F05, DOCU-A01-F06.
 */
import { html, nothing } from 'lit';
import type { WarDocumentViewer } from '../war-document-viewer.js';

export function render(host: WarDocumentViewer, slot?: string) {
  if (slot === 'open') {
    if (!host.showOpenButton) return nothing;
    return html`<button
      type="button"
      data-action="open"
      @click=${() => host.openFilePicker()}
    >
      Open
    </button>`;
  }
  if (!host.dragging) return nothing;
  return html`<div class="drop" part="drop">
    ${host.dropOverlayTemplate ? host.dropOverlayTemplate() : 'Drop a file to open it'}
  </div>`;
}
