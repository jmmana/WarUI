import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { enumOr } from '../../base/variants.js';
import { resolveActionOrder } from './card-format.js';
import { POLITENESS } from './card-a11y.js';
import { ACCENT_POSITIONS, LIGHTS } from './card-surface.js';
import { createCardStateScope } from './card-render-state.js';
import { createCardMediaScope } from './card-render-media.js';
import { createCardTextScope } from './card-render-text.js';
import { createCardHeaderScope } from './card-render-header.js';
import { createCardBodyScope } from './card-render-body.js';
import type { CardHost } from './card-host.js';
import { renderFormatted, handleMenuKey, handleMenuClick } from './card-announce-format-menu.js';
import { renderValidation } from './card-media-render.js';
import { getEffectiveDensity } from './card-theme-expansion.js';

/** Executes renderCard for WarCard. */
export function renderCard(host: CardHost): TemplateResult {
  const { state, media, text, headerScope, bodyScope } = computeState(host);
  const { loading, hasBodyContent, declared, effectivePosition, isEmpty, variant, resting, hoverLevel, focusLevel, accentTone, styles, hostRole, name, labelledBy, overlay, mediaTemplate, header, body, emptyState, footer, actions, visibleLabel } = { ...state, ...media, ...text, ...headerScope, ...bodyScope };
  const { mediaFirst, content, surfaceOverlay } = computeContent(visibleLabel, header, host, isEmpty, body, emptyState, footer, actions, effectivePosition, mediaTemplate, overlay);

  return html`<article
      part="base container"
      data-density=${getEffectiveDensity(host)}
      ?data-unstyled=${host.unstyled}
      data-media=${effectivePosition}
      data-variant=${variant}
      data-elevation=${resting}
      data-hover-elevation=${ifDefined(hoverLevel)}
      data-focus-elevation=${ifDefined(focusLevel)}
      data-light=${enumOr(host.lightDirection, LIGHTS, 'top')}
      data-surface=${host.surface === 'glass' ? 'glass' : 'solid'}
      ?data-gradient=${host.gradient}
      ?data-selected=${host.selected || host.checked}
      data-accent=${ifDefined(accentTone || undefined)}
      data-accent-position=${enumOr(host.accentPosition, ACCENT_POSITIONS, 'start')}
      lang=${host.i18n.locale}
      data-action-order=${ifDefined(declared ? resolveActionOrder(host.actionOrder, host.i18n.locale) : undefined)}
      data-read-only=${ifDefined(host.readOnly ? '' : undefined)}
      style=${ifDefined(styles || undefined)}
      role=${ifDefined(hostRole ? 'none' : undefined)}
      aria-grabbed=${ifDefined(
        host.reorderable ? String(host.dragging) : undefined,
      )}
      aria-keyshortcuts=${applyIfDefined(host)}
      ?data-pending=${host.pending}
      ?data-busy=${host.busy}
      data-result=${ifDefined(host.actionResult?.status)}
      aria-disabled=${ifDefined(host.disabled ? 'true' : undefined)}
      ?data-nested=${host.nested}
      aria-label=${ifDefined(name)}
      aria-labelledby=${ifDefined(labelledBy)}
      aria-describedby=${ifDefined(
        hasBodyContent && !loading ? `${host.uid}-body` : undefined,
      )}
      aria-busy=${loading || host.pending ? 'true' : 'false'}
    >
      ${renderCardInner(host, { mediaFirst, mediaTemplate, content, surfaceOverlay })}
    </article>
    ${applyRenderCardForRenderCard(host)}
    ${host.actions?.renderPopup() ?? nothing}
    ${applyRenderCard(host)}
    ${renderCardLiveRegion(host, loading)}`;
}

/** Applies if defined for renderCard. */
function applyIfDefined(host: CardHost) {
  return ifDefined(
    host.reorderable
      ? 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight'
      : undefined
  );
}

/** Computes state for renderCard. */
function computeState(host: CardHost) {
  const state = createCardStateScope(host);
  const media = createCardMediaScope(host, state);
  const text = createCardTextScope(host, { ...state, ...media });
  const headerScope = createCardHeaderScope(host, { ...state, ...media, ...text });
  const bodyScope = createCardBodyScope(host, { ...state, ...media, ...text, ...headerScope });
  return { state, media, text, headerScope, bodyScope };
}

/** Applies render card for render card for renderCard. */
function applyRenderCardForRenderCard(host: CardHost) {
  return host.dropEdge
    ? html`<div
            part="drop-indicator"
            data-edge=${host.dropEdge}
            data-axis=${host.orientation === 'horizontal' ? 'horizontal' : 'vertical'}
          ></div>`
    : nothing;
}

/** Computes content for renderCard. */
function computeContent(visibleLabel: TemplateResult | symbol, header: TemplateResult | symbol, host: CardHost, isEmpty: boolean, body: TemplateResult | symbol, emptyState: TemplateResult | symbol, footer: TemplateResult | symbol, actions: TemplateResult | symbol, effectivePosition: string, mediaTemplate: TemplateResult | symbol, overlay: TemplateResult | symbol) {
  const content = html`<div class="content" part="content">
    ${visibleLabel}${header}${renderFormatted(host)}${isEmpty ? nothing : body}
    <div role="status">${emptyState}</div>
    ${renderValidation(host)}${footer}${actions}
  </div>`;
  const mediaFirst = effectivePosition === 'top' || effectivePosition === 'start';
  // Without media the overlay sits on the card surface instead.
  const surfaceOverlay = mediaTemplate === nothing ? overlay : nothing;
  return { mediaFirst, content, surfaceOverlay };
}

/** Applies render card for renderCard. */
function applyRenderCard(host: CardHost) {
  return host.menu
    ? html`<div
            part="context-menu"
            role="menu"
            aria-label=${host.i18n.message('cardContextMenu')}
            style=${`inset-inline-start:${host.menu.left}px;inset-block-start:${host.menu.top}px`}
            @keydown=${(event: KeyboardEvent) => handleMenuKey(host, event)}
            @click=${(event: MouseEvent) => handleMenuClick(host, event)}
          >
            ${host.contextActions.map(
      (action) => html`<button
                  type="button"
                  part="context-item"
                  role="menuitem"
                  data-action=${action.id}
                  ?disabled=${action.disabled}
                >
                  ${action.label}
                </button>`
    )}
            <slot name="context-menu"></slot>
          </div>`
    : nothing;
}

/** Renders the media, content, overlay and pending spinner inside the card article. */
function renderCardInner(host: CardHost, parts: { mediaFirst: boolean; mediaTemplate: TemplateResult | symbol; content: TemplateResult | symbol; surfaceOverlay: TemplateResult | symbol }): TemplateResult {
  const { mediaFirst, mediaTemplate, content, surfaceOverlay } = parts;
  return html`${mediaFirst ? mediaTemplate : nothing}${content}${
        mediaFirst ? nothing : mediaTemplate
      }${surfaceOverlay}${
        host.pending
          ? html`<div part="spinner" aria-hidden="true"></div>`
          : nothing
      }`;
}

/** Renders the screen reader live region of the card. */
function renderCardLiveRegion(host: CardHost, loading: boolean): TemplateResult {
  return html`<span
      class="sr-only"
      role=${host.politeness === 'assertive' ? 'alert' : 'status'}
      aria-live=${enumOr(host.politeness, POLITENESS, 'polite')}
      >${
        loading || host.pending
          ? host.i18n.message('cardLoading')
          : host.announcement
      }</span
    >`;
}
