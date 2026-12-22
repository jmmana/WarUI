import { html, nothing, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp } from '../../base/variants.js';
import {
  computeLiveText,
  renderA11yNodes,
  computePieces,
  renderLinkBase,
} from './icon-button-render-parts.js';
import { MISSING_ICON } from './icon-builtins.js';
import { safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';
import { parseIconColor } from './icon-button-constants.js';
import type { IconButtonHost } from './icon-button-host.js';

/** Renders one icon layer, from the custom icon or the preset. */
export function renderGlyph(host: IconButtonHost): unknown {
  const view = host.view;
  if (view.state === 'fallback') {
    host.missingNode ??= sanitizeSvg(MISSING_ICON, host.ownerDocument);
    return host.missingNode ?? nothing;
  }
  if (view.state !== 'ready') return nothing;
  if ('node' in view) return view.node;
  if ('font' in view) {
    host.adoptCss(view.owner, view.css);
    return html`<span class="glyph ${view.font}" aria-hidden="true"></span>`;
  }
  if ('sprite' in view) {
    return svg`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href=${view.sprite}></use></svg>`;
  }
  return html`<img
    src=${view.url}
    alt=""
    decoding="async"
    referrerpolicy="no-referrer"
    @error=${host.handleIconError}
  />`;
}

/** Renders the icon slot with the item image, icon or rail initial. */
export function renderIcon(host: IconButtonHost): TemplateResult {
  const image =
    host.image && !host.imageFailed ? safeIconUrl(host.image) : undefined;
  const color = parseIconColor(host.color);
  const animating = host.animationRun > 0 && host.animation !== 'none';
  const content = image
    ? html`<img
        class="image"
        src=${image}
        alt=""
        decoding="async"
        referrerpolicy="no-referrer"
        @error=${host.handleImageError}
      />`
    : html`<slot @slotchange=${() => host.syncSlotted()}></slot
        >${host.hasSlotted ? nothing : host.renderGlyph()}`;
  return html`${keyed(
    host.animationRun,
    html`<span
      part="icon"
      data-state=${host.view.state}
      ?data-mirrored=${host.mirrored}
      data-animation=${ifDefined(animating ? host.animation : undefined)}
      style=${styleMap({ '--war-icon-button-icon-color': color })}
      >${content}</span
    >`,
  )}`;
}

/** Draws the comparison ghosts, the average and the reference polygons. */
export function renderOverlays(host: IconButtonHost, badge: string, progress: number | undefined,): TemplateResult {
  return html`${
    progress === undefined
      ? nothing
      : html`<span
          part="ring"
          aria-hidden="true"
          style="--_progress:${progress}"
        ></span>`
  }${
    badge
      ? html`<span
          part="badge"
          aria-hidden="true"
          ?data-dot=${badge === 'dot'}
          >${badge === 'dot' ? '' : host.badgeText}</span
        >`
      : nothing
  }`;
}

/** Renders the button or link with its icon, label, badge and caret. */
export function render(host: IconButtonHost) {
  const label = String(host.label ?? '').trim();
  const textVisible = host.showLabel && !!label && !host.labelNarrow;
  const badge = String(host.badge ?? '').trim();
  const tipText = String(host.tooltip ?? '').trim();
  const shortcutText = String(host.shortcut ?? '').trim();
  const progress = Number.isFinite(host.progress)
    ? clamp(Number(host.progress), 0, 100)
    : undefined;
  const reason = host.hardDisabled ? String(host.disabledReason ?? '').trim() : '';
  const confirmText = host.confirming ? String(host.confirm ?? '').trim() : '';
  const pieces = computePieces(host, label, textVisible, reason);
  const stateKind = pieces.stateKind;
  const a11y = renderA11yNodes(host, tipText, !!tipText && host.tipOpen && !host.tipDismissed);
  if (host.href !== undefined)
    return html`${renderLinkBase(host, pieces)}${host.renderOverlays(badge, progress)}${a11y}`;
  return html`<button
      part="base"
      type="button"
      ?disabled=${host.hardDisabled && !host.focusableDisabled && !host.hadFocus}
      aria-disabled=${String(host.hardDisabled)}
      aria-busy=${ifDefined(host.busy ? 'true' : undefined)}
      aria-describedby=${ifDefined(pieces.describedBy)}
      aria-keyshortcuts=${ifDefined(shortcutText || undefined)}
      aria-haspopup=${ifDefined(host.menu ? 'menu' : undefined)}
      aria-expanded=${ifDefined(host.menu ? String(host.menuOpen) : undefined)}
      data-state=${ifDefined(stateKind)}
      data-confirming=${ifDefined(host.confirming ? '' : undefined)}
      tabindex=${ifDefined(host.tabStop === 'none' ? '-1' : undefined)}
      aria-pressed=${ifDefined(host.toggle ? String(host.active) : undefined)}
      aria-label=${ifDefined(pieces.ariaLabel)}
      title=${ifDefined(pieces.title)}
      data-label=${ifDefined(pieces.position)}
      style=${pieces.baseStyle}
      @click=${host.handleClick}
    >
      ${pieces.contents}</button
    >${host.renderOverlays(badge, progress)}${a11y}${reason ? html`<span id="reason" class="sr">${reason}</span>` : nothing}<span
      part="status"
      class="sr"
      role="status"
      aria-live="polite"
      >${computeLiveText(host, confirmText)}</span
    >${host.menu ? html`<div part="menu" role="menu" ?hidden=${!host.menuOpen}><slot name="menu"></slot></div>` : nothing}`;
}
