/** A stylesheet of an opt-in part, adopted by the dashboard's shadow root. */
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export interface DashboardShadowSheet {
  /** Adopts the sheet again if the element replaced its list. */
  sync(): void;
  close(): void;
}

/** Creates the sheet; adopted sheets stay allowed under a strict `style-src`. */
export function createShadowSheet(
  host: WarDashboardLayout,
  text: string,
): DashboardShadowSheet {
  const view = host.ownerDocument.defaultView;
  const sheet =
    view && 'adoptedStyleSheets' in host.ownerDocument
      ? new view.CSSStyleSheet()
      : undefined;
  sheet?.replaceSync(text);
  return {
    sync() {
      const root = host.shadowRoot;
      if (!sheet || !root || root.adoptedStyleSheets.includes(sheet)) return;
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    },
    close() {
      const root = host.shadowRoot;
      if (!sheet || !root) return;
      root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
        (other) => other !== sheet,
      );
    },
  };
}
