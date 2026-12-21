import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { renderPseudoLabel } from './badge-messages.js';
import { formatTruncatedText } from './badge-count.js';
import { resolveSafeHref } from './badge-storage.js';
import type { BadgeHost } from './badge-host.js';
import type { BadgeView } from './badge-view-state.js';

/** Renders the screen-reader-only prefixes and the status glyph of the badge. */
function renderBadgeSpeech(host: BadgeHost, view: BadgeView): TemplateResult {
  const { status, definition, replaced, label, stateText, spokenStatus } = view;
  return html`${replaced ? html`<span class="sr-only">${label}</span>` : nothing}
    ${stateText ? html`<span class="sr-only">(${stateText}) </span>` : nothing}
    ${spokenStatus && !replaced ? html`<span class="sr-only">${status}: </span>` : nothing}
    ${definition ? html`<span part="status" aria-hidden="true">${definition.glyph}</span>` : nothing}
    <span part="icon" aria-hidden="true" ?hidden=${!view.showIcon}
      ><slot name="icon" @slotchange=${host.handleSlot}>${host.iconGlyph}</slot></span
    >`;
}

/** Renders the label, suffix and delta parts of the badge. */
function renderBadgeText(host: BadgeHost, view: BadgeView, testHooks: boolean): TemplateResult {
  const { counter, status, suffix, delta, hasParts } = view;
  const text = counter ?? renderPseudoLabel(formatTruncatedText(host.text.trim(), host.maxCharsValue) || status, host.pseudoLocale);
  return html`<span
      part="label"
      data-testid=${ifDefined(testHooks ? 'war-badge-label' : undefined)}
      aria-hidden=${ifDefined(view.replaced || view.valueLive ? 'true' : undefined)}
      ><span part=${ifDefined(view.isNumeric ? 'count' : undefined)}
        ><slot @slotchange=${host.handleSlot}>${text}</slot></span
      ></span
    >${host.summarisedExact ? html`<span class="sr-only"> (${host.summarisedExact})</span>` : nothing}${suffix && !host.isCompact ? html`<span part="suffix">${suffix}</span>` : nothing}${delta && hasParts && !host.isCompact ? html`<span part="delta" aria-hidden="true">${delta.text}</span>` : nothing}`;
}

/** Renders the content of the badge: speech, text and the empty-state dot. */
function renderBadgeContent(host: BadgeHost, view: BadgeView, testHooks: boolean): TemplateResult {
  const { isEmpty } = view;
  return html`${renderBadgeSpeech(host, view)}${renderBadgeText(host, view, testHooks)}
    <span part="dot" aria-hidden="true" ?hidden=${!isEmpty || host.isSlottedEmpty}></span>
    <span part="empty" ?hidden=${!isEmpty || !host.isSlottedEmpty}
      ><slot name="empty" @slotchange=${host.handleSlot}></slot
    ></span>`;
}

/** Wraps the content in a link or button when the badge is a control. */
function renderBadgeBody(host: BadgeHost, view: BadgeView, content: TemplateResult): TemplateResult {
  const { control, describedby } = view;
  if (control && host.isLink) {
    return html`<a
      part="control"
      href=${ifDefined(host.disabled ? undefined : resolveSafeHref(host.href))}
      target=${ifDefined(host.target || undefined)}
      rel=${ifDefined(host.rel || (host.target === '_blank' ? 'noopener' : undefined))}
      role=${ifDefined(host.disabled ? 'link' : undefined)}
      tabindex=${ifDefined(host.disabled ? -1 : undefined)}
      aria-disabled=${ifDefined(host.disabled ? 'true' : undefined)}
      aria-describedby=${ifDefined(describedby)}
      @click=${host.handleControlClick}
      >${content}</a
    >`;
  }
  if (!control) return content;
  return html`<button
    part="control"
    type="button"
    ?disabled=${host.disabled}
    aria-describedby=${ifDefined(describedby)}
    @click=${host.handleControlClick}
  >
    ${content}
  </button>`;
}

/** Renders the dismiss button, tooltip and live region inside the badge. */
function renderBadgeAddons(host: BadgeHost, view: BadgeView): TemplateResult {
  const { control, describedby, slotTip, focusable, valueLive } = view;
  return html`${valueLive ? html`<span class="sr-only" role="status">${host.announced}</span>` : nothing}
    ${host.dismissible
      ? html`<button
          part="dismiss"
          type="button"
          aria-label=${host.dismissLabel.trim() || 'Dismiss'}
          aria-describedby=${ifDefined(control ? undefined : describedby)}
          ?disabled=${host.disabled}
          @click=${host.handleDismissClick}
        >
          <span aria-hidden="true">✕</span>
        </button>`
      : nothing}
    <span
      part=${slotTip ? 'tooltip' : 'tooltip-slot'}
      id=${ifDefined(slotTip ? 'tooltip' : undefined)}
      role=${ifDefined(slotTip ? 'tooltip' : undefined)}
      ?hidden=${!slotTip}
      ><slot name="tooltip" @slotchange=${host.handleSlot}></slot
    ></span>
    ${focusable
      ? html`<span id="tooltip" part="tooltip" role="tooltip" ?hidden=${!host.isTooltipOpen}
          ><span part="tooltip-content">${host.tooltip}</span></span
        >`
      : nothing}`;
}

/** Renders the description and announcer that follow the badge surface. */
function renderBadgeAnnouncer(host: BadgeHost, view: BadgeView): TemplateResult {
  const { alternative, mode } = view;
  return html`${alternative
      ? html`<span
          id="description"
          part="description"
          ?data-visible=${mode === 'visible'}
          ?hidden=${mode !== 'visible'}
          >${alternative}</span
        >`
      : nothing}
    <span part="announcer" aria-live="polite" aria-atomic="true">${host.announcement}</span>`;
}

/** Renders the badge surface with its content, controls and state attributes. */
export function renderBadgeView(host: BadgeHost, view: BadgeView, testHooks: boolean, stateMessage: unknown): TemplateResult {
  const { control, focusable, selfFocusable, valueLive, slotTip, replaced, visible, isEmpty } = view;
  const body = renderBadgeBody(host, view, renderBadgeContent(host, view, testHooks));
  const loading = host.loading || view.isAsyncLoading;
  const role = host.live && !valueLive ? 'status' : selfFocusable ? 'group' : undefined;
  const title = view.fullTitle ?? (visible && !replaced && !focusable && !slotTip ? visible : undefined);
  const name = selfFocusable && host.accessibleName ? host.accessibleName : undefined;
  return html`<span
      part="base"
      role=${ifDefined(role)}
      tabindex=${ifDefined(selfFocusable ? '0' : undefined)}
      aria-label=${ifDefined(name)}
      aria-describedby=${ifDefined(view.baseDescribedBy)}
      title=${ifDefined(title)}
      aria-busy=${ifDefined(loading ? 'true' : undefined)}
      ?data-empty=${isEmpty}
      ?data-selected=${host.selected}
      ?data-loading=${loading}
      ?data-error=${host.isAsync && host.asyncStatus === 'error'}
      ?data-dot=${host.dot}
      data-trend=${ifDefined(view.delta?.trend)}
      ?data-interactive=${control || host.dismissible || focusable}
      ?data-clickable=${control && !host.disabled}
      ?data-disabled=${host.disabled}
      @pointerenter=${host.handlePointerEnter}
      @pointerleave=${host.handlePointerLeave}
      @focus=${host.handleFocus}
      @focusin=${host.handleFocus}
      @blur=${host.handleBlur}
      @focusout=${host.handleBlur}
      @keydown=${host.handleKeydown}
      data-variant=${view.variant}
      data-appearance=${host.appearance}
      data-shape=${host.shape}
      data-elevation=${host.elevation}
      data-custom=${ifDefined(view.custom?.kind)}
      ?data-custom-size=${view.hasCustomSize}
      ?data-ring=${host.ring || host.bordered}
      ?data-bordered=${host.bordered}
      ?data-pulse=${host.pulse && view.hasParts}
      ?data-compact=${host.isCompact}
      data-testid=${ifDefined(testHooks ? 'war-badge' : undefined)}
    >
      ${body} ${stateMessage} ${renderBadgeAddons(host, view)}
    </span>
    ${renderBadgeAnnouncer(host, view)}`;
}
