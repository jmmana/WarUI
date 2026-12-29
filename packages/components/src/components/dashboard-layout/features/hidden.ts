import { css, html, nothing } from 'lit';
import type {
  DashboardItem,
  WarDashboardLayout,
} from '../war-dashboard-layout.js';

interface Internals {
  hiddenPanelAccess: boolean;
  text(key: string): string;
}

export const styles = css`
  .hidden-menu {
    margin-block-start: 0.5rem;
  }
`;

/** The hidden panels menu and the opened hidden panel. */
export function render(
  host: WarDashboardLayout,
  view: { hidden: DashboardItem[] },
  opened: DashboardItem | undefined,
) {
  const h = host as unknown as Internals;
  return html`${
    h.hiddenPanelAccess && view.hidden.length
      ? html`<nav
          class="hidden-menu"
          part="hidden-menu"
          aria-label=${h.text('dashHidden')}
        >
          ${view.hidden.map(
            (item) =>
              html`<button
                type="button"
                @click=${() => host.openHiddenPanel(item.id)}
              >
                ${item.title ?? item.id}
              </button>`,
          )}
        </nav>`
      : nothing
  }${
    opened
      ? html`<section
          role="dialog"
          aria-label=${opened.title ?? opened.id}
          class="hidden-open"
          part="hidden-open"
        >
          <button type="button" @click=${() => host.closeHiddenPanel()}>
            ${h.text('dashClose')}
          </button>
          <slot name=${`slot-${opened.id}`}>${opened.content ?? ''}</slot>
        </section>`
      : nothing
  }`;
}
