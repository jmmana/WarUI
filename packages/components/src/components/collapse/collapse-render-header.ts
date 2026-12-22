import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp } from '../../base/variants.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import type { RenderState } from './collapse-render-state.js';

/** Renders the trigger button with its icon, label and details. */
function renderTrigger(host: CollapseHost, state: RenderState) {
  const { shownTitle, subtitle, iconOnly, icon, labelCopy, details, slottedLabel, describedBy } = state;
  return html`
        <button
          id="trigger"
          data-testid=${host.testHooks ? 'collapse-trigger' : nothing}
          type="button"
          part="trigger base"
          data-state=${host.open === true ? 'open' : 'closed'}
          aria-label=${
            copy(slottedLabel?.textContent) ||
            (iconOnly ||
            subtitle ||
            shownTitle !== host.displayName ||
            !host.triggerName
              ? host.displayName
              : nothing)
          }
          aria-describedby=${describedBy || nothing}
          aria-expanded=${String(host.open === true)}
          aria-controls="panel"
          ?disabled=${host.disabled === true}
          @click=${host.onTrigger}
          @pointerenter=${(event: PointerEvent) => {
            if (!host.usesHeaderTooltip) host.tipEnter('hover', event);
          }}
          @pointerleave=${() => {
            if (!host.usesHeaderTooltip) host.tipLeave('hover');
          }}
          @focus=${host.onTriggerFocus}
          @blur=${host.onTriggerBlur}
        >
          ${host.iconPosition === 'start' ? icon : nothing}
          ${iconOnly ? nothing : html`${labelCopy}${details}`}
          ${host.iconPosition === 'end' ? icon : nothing}
        </button>
  `;
}

/** Renders the status, progress, actions, validation, reason, hint and tooltip of the header. */
function renderHeaderExtras(host: CollapseHost, state: RenderState) {
  const { title, subtitle, status, reason, hint, tooltipText, progress, validation } = state;
  return html`
      <span class="extras"><slot name="header"></slot></span>
      ${status ? html`<span part="status" id="status">${status}</span>` : nothing}
      ${
        progress === undefined
          ? nothing
          : html`<span part="progress">
              <progress
                max="100"
                value=${progress}
                aria-label=${copy(host.progressLabel) || 'Progress'}
              ></progress>
              <span aria-hidden="true"
                >${new Intl.NumberFormat(host.numberLocale, { style: 'percent', maximumFractionDigits: 1 }).format(progress / 100)}</span
              >
            </span>`
      }
      <span part="actions"><slot name="actions"></slot></span>
      ${validation ? html`<span part="validation">${validation} ${validation === 1 ? 'error' : 'errors'}</span>` : nothing}
      ${reason ? html`<p id="disabled-reason" class="reason">${reason}</p>` : nothing}
      ${hint ? html`<span id="hint" hidden>${hint}</span>` : nothing}
      ${
        host.usesHeaderTooltip || tooltipText
          ? html`<div
              id="tooltip"
              part="tooltip"
              role="tooltip"
              aria-hidden=${host.usesHeaderTooltip ? 'true' : nothing}
              ?hidden=${!host.tooltipVisible}
              @pointerenter=${(event: PointerEvent) => host.tipEnter('tooltip', event)}
              @pointerleave=${() => host.tipLeave('tooltip')}
            >
              ${
                tooltipText ||
                html`<p>${title}</p>
                  ${subtitle ? html`<p>${subtitle}</p>` : nothing}
                  ${hint ? html`<p>${hint}</p>` : nothing}`
              }
            </div>`
          : nothing
      }
  `;
}

/** Renders the header row: trigger, extras and tooltip. */
export function renderHeader(host: CollapseHost, state: RenderState) {
  const { level, iconOnly, labelCopy, details, staticPreview } = state;
  const layoutStyles = styleMap({
    '--war-collapse-sticky-offset': host.stickyHeader
      ? `${clamp(host.stickyOffset, 0, 1000)}px`
      : undefined,
    '--war-collapse-collapsed-size':
      host.collapsedSize === undefined
        ? undefined
        : `${clamp(host.collapsedSize, 44, 600, 44)}px`,
  });
  return html`
    <div
      part="header"
      data-trigger-area=${iconOnly ? 'icon' : 'header'}
      ?data-disabled=${host.disabled === true}
      style=${layoutStyles}
      ?hidden=${staticPreview}
      @click=${host.onHeaderClick}
      @pointerenter=${(event: PointerEvent) => {
        if (host.usesHeaderTooltip) host.tipEnter('hover', event);
      }}
      @pointerleave=${() => {
        if (host.usesHeaderTooltip) host.tipLeave('hover');
      }}
    >
      ${iconOnly ? html`${labelCopy}${details}` : nothing}
      <div
        class=${`heading ${iconOnly ? `icon-only icon-${host.iconPosition}` : ''}`}
        role=${level ? 'heading' : nothing}
        aria-level=${level || nothing}
      >
        ${renderTrigger(host, state)}
      </div>
      ${renderHeaderExtras(host, state)}
    </div>
  `;
}

