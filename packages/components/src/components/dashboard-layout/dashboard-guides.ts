import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import type { View } from './dashboard-layout-types.js';

/** The column guides shown behind the panels while the overlay is on in edit mode. */
export function render(host: WarDashboardLayout, view: View) {
  return host.editable && host.editOverlay
    ? html`<div class="guides" part="guides" aria-hidden="true">
        ${view.geometry.columnOffsets.map(
          (offset, i) =>
            html`<i
              data-col=${i}
              style=${styleMap({
                '--_x': `${offset}px`,
                '--_w': `${view.geometry.columnWidths[i] ?? 0}px`,
              })}
            ></i>`,
        )}
      </div>`
    : nothing;
}
