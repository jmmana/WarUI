/** The side panel with thumbnails and the outline. */
import type { TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import { SidebarController } from '../sidebar-controller.js';
import { renderSidebar } from '../sidebar-render.js';
import type { WarPdfViewer } from '../war-pdf-viewer.js';

export { sidebarStyles as styles } from '../sidebar-styles.js';

/** Creates the side panel behaviour of one viewer. */
export function createController(host: WarPdfViewer): SidebarController {
  return new SidebarController(host);
}

/** Renders the side panel. */
export function render(host: WarPdfViewer): TemplateResult | undefined {
  const sidebar = getFeatureController<SidebarController>(host, 'sidebar');
  return sidebar && renderSidebar(host, sidebar);
}
