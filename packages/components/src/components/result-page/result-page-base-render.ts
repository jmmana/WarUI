import type { WarResultPageStatus } from './result-page-types.js';
import { html, nothing, svg } from 'lit';
import { ICON_PATHS } from './result-page-values.js';
import { getResultPageHost } from './result-page-host.js';
import { ResultPageBaseStyling } from './result-page-base-styling.js';

/** Icon and action templates of the result page. */
export abstract class ResultPageBaseRender extends ResultPageBaseStyling {
  /** Renders the status icon, or nothing when icons are hidden. @exception default-path */
  private renderIcon(status: WarResultPageStatus) {
    const host = getResultPageHost(this);
    if (!host.showIcon) return nothing;
    return html`<div
      class="icon"
      part="icon"
      data-war-icon=${status}
      role=${host.iconLabel ? 'img' : nothing}
      aria-label=${host.iconLabel || nothing}
      aria-hidden=${host.iconLabel ? nothing : 'true'}
    >
      <slot name="icon"
        >${
          host.icon
            ? html`<span>${host.icon}</span>`
            : svg`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">${
                status === 'warning'
                  ? svg`<path d="M12 3L22 20H2Z"></path>`
                  : svg`<circle cx="12" cy="12" r="10"></circle>`
              }<path d=${ICON_PATHS[status]}></path></svg>`
        }</slot
      >
    </div>`;
  }
}
