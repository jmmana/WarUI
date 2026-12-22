/** The menu of one event; loads with `context-menu`. */
import { html, nothing } from 'lit';
import type { TimelineHost } from '../timeline-host.js';

/** Context menu of one event. */
export function render(host: TimelineHost) {
  const menuItem = host.items_.find((i) => i.id === host.menu);
  if (!menuItem) return nothing;
  return html`<div part="panel menu" role="menu" aria-label=${menuItem.title}>
    ${host.contextActions().map(
      (action) =>
        html`<button
          type="button"
          role="menuitem"
          @click=${() => {
            host.menu = '';
            if (action.id === 'remove') host.removeEvent(menuItem.id);
            else if (action.id === 'edit') host.editing = menuItem.id;
            host.record('action', {
              id: menuItem.id,
              action: action.id,
            });
          }}
        >
          ${action.label}
        </button>`,
    )}
    <button type="button" role="menuitem" @click=${() => (host.menu = '')}>
      ${host.text.close}
    </button>
  </div>`;
}
