import { renderActionContent } from './result-page-template.js';
import type { WarResultPageAction, WarResultPageStatus } from './result-page-types.js';
import { enumOr } from '../../base/variants.js';
import { html, nothing, svg } from 'lit';
import { safeHref } from './result-page-format.js';
import { ICON_PATHS } from './result-page-values.js';
import { getResultPageHost } from './result-page-host.js';
import { ResultPageBaseStyling } from './result-page-base-styling.js';

/** Icon and action templates of the result page. */
export abstract class ResultPageBaseRender extends ResultPageBaseStyling {
  private renderAction(
    action: WarResultPageAction & { id: string },
    index: number,
  ) {
    const host = getResultPageHost(this);
    const inactive = Boolean(action.disabled || action.loading);
    const variant = enumOr(
      action.variant,
      ['primary', 'secondary', 'ghost'] as const,
      index === 0 ? ('primary' as const) : ('secondary' as const),
    );
    const content = renderActionContent(host, action);
    if (action.href && safeHref(action.href))
      return html`<a
        class="action"
        part="action"
        data-variant=${variant}
        data-war-action=${action.id}
        data-war-action-index=${index}
        href=${inactive ? nothing : action.href}
        target=${action.target || nothing}
        rel=${
          action.rel ||
          (action.target === '_blank' ? 'noopener noreferrer' : nothing)
        }
        role=${inactive ? 'link' : nothing}
        aria-disabled=${inactive ? 'true' : nothing}
        aria-busy=${action.loading ? 'true' : nothing}
        @click=${(event: Event) => host.onAction(event, action, index)}
        >${content}</a
      >`;
    return html`<button
      type="button"
      class="action"
      part="action"
      data-variant=${variant}
      data-war-action=${action.id}
      data-war-action-index=${index}
      ?disabled=${action.disabled}
      aria-disabled=${inactive ? 'true' : nothing}
      aria-busy=${action.loading ? 'true' : nothing}
      @click=${(event: Event) => host.onAction(event, action, index)}
    >
      ${content}
    </button>`;
  }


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
