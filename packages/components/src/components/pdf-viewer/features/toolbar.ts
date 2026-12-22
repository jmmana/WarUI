/** The toolbar. */
import type { WarPdfViewer } from '../war-pdf-viewer.js';
import { renderToolbar } from '../toolbar-render.js';

export { toolbarStyles as styles } from '../toolbar-styles.js';

/** Renders the toolbar. */
export function render(host: WarPdfViewer) {
  return renderToolbar(host);
}
