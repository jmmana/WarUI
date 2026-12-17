import { css, html, nothing, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp } from '../../base/variants.js';
import { pseudoLocalize } from './icon-button-i18n.js';
import { MISSING_ICON } from './icon-builtins.js';
import { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';
import { joinParts } from './icon-button-a11y.js';
import { parseIconSize, parseIconColor, safeBackground } from './icon-button-constants.js';
import type { IconButtonHost } from './icon-button-host.js';
import type { WarIconButton } from './war-icon-button.js';

/** Executes renderGlyph for WarIconButton. */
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

/** Executes renderIcon for WarIconButton. */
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

/** Executes renderOverlays for WarIconButton. */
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

/** Executes render for WarIconButton. */
export function render(host: IconButtonHost) {
  const label = String(host.label ?? '').trim();
  const baseStyle = styleMap({
    background: safeBackground(host.background),
    '--war-icon-button-icon-size': parseIconSize(host.iconSize),
  });
  const textVisible = host.showLabel && !!label && !host.labelNarrow;
  const badge = String(host.badge ?? '').trim();
  const spoken =
    badge && badge !== 'dot' && label ? `${label}, ${host.badgeText}` : label;
  const tip = String(host.tooltip ?? '').trim();
  const shortcutText = String(host.shortcut ?? '').trim();
  const baseTitle = tip
    ? undefined
    : !textVisible && label
      ? label
      : undefined;
  const common = {
    'aria-label': spoken || undefined,
    title:
      (host.hardDisabled && String(host.disabledReason ?? '').trim()) ||
      (shortcutText && baseTitle
        ? `${baseTitle} (${shortcutText})`
        : baseTitle),
  };
  const progress = Number.isFinite(host.progress)
    ? clamp(Number(host.progress), 0, 100)
    : undefined;
  const extras = html`${
    host.indicator && host.active
      ? html`<span
          part="indicator"
          data-style=${host.indicator === 'fill' ? 'fill' : 'bar'}
          aria-hidden="true"
        ></span>`
      : nothing
  }`;
  const stateKind = host.busy
    ? 'loading'
    : host.feedback
      ? host.feedback
      : undefined;
  const reason = host.hardDisabled
    ? String(host.disabledReason ?? '').trim()
    : '';
  const confirmText = host.confirming
    ? String(host.confirm ?? '').trim()
    : '';
  const live =
    confirmText ||
    (host.feedback === 'success'
      ? host.t('iconButtonDone')
      : host.feedback === 'error'
        ? host.t('iconButtonFailed')
        : host.liveText);
  const tipText = String(host.tooltip ?? '').trim();
  const tipVisible = !!tipText && host.tipOpen && !host.tipDismissed;
  const describedBy =
    [
      reason ? 'reason' : '',
      tipText ? 'tip' : '',
      host.description || host.itemCount || host.toggle ? 'desc' : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined;
  const extra = joinParts([
    host.toggle &&
      host.t(
        host.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed',
      ),
    host.itemPosition && host.itemCount
      ? host.t('iconButtonPosition', {
          position: host.itemPosition,
          size: host.itemCount,
        })
      : undefined,
    String(host.description ?? ''),
  ]);
  const a11y = html`<span id="desc" class="sr">${extra}</span>${
      tipText || host.querySelector(':scope > [slot="tooltip"]')
        ? html`<span id="tip" part="tip" role="tooltip" ?hidden=${!tipVisible}
            ><slot name="tooltip">${tipText}</slot></span
          >`
        : nothing
    }${
      host.textAlt
        ? html`<span
            part="text-alt"
            class=${host.textAlt === 'sr' ? 'sr' : ''}
            >${host.describe()}</span
          >`
        : nothing
    }`;
  const stateGlyph = stateKind
    ? html`<span part="state" data-kind=${stateKind} aria-hidden="true"
        >${stateKind === 'success' ? '\u2713' : stateKind === 'error' ? '\u2717' : nothing}</span
      >`
    : nothing;
  const contents = html`${extras}${host.renderIcon()}${stateGlyph}${host.menu ? html`<span part="caret" aria-hidden="true"></span>` : nothing}${
    textVisible
      ? html`<span
          part="label"
          data-bidi=${ifDefined(host.bidi === 'none' ? undefined : host.bidi)}
          >${host.pseudoLocale ? pseudoLocalize(label) : label}</span
        >`
      : nothing
  }${
    !(host.icon || host.image || host.hasSlotted || label) &&
    host.querySelector(':scope > [slot="empty"]')
      ? html`<slot name="empty"></slot>`
      : nothing
  }`;
  const position = textVisible ? host.labelPosition : undefined;
  if (host.href !== undefined) {
    const href = host.hardDisabled ? undefined : safeHref(host.href);
    return html`<a
        part="base"
        href=${ifDefined(href)}
        target=${ifDefined(host.target)}
        rel=${ifDefined(host.rel ?? (host.target === '_blank' ? 'noopener' : undefined))}
        role=${ifDefined(href === undefined ? 'link' : undefined)}
        tabindex=${ifDefined(host.hardDisabled || host.tabStop === 'none' ? -1 : undefined)}
        aria-disabled=${String(host.hardDisabled)}
        aria-busy=${ifDefined(host.busy ? 'true' : undefined)}
        aria-describedby=${ifDefined(describedBy)}
        data-state=${ifDefined(stateKind)}
        aria-label=${ifDefined(common['aria-label'])}
        title=${ifDefined(common.title)}
        data-label=${ifDefined(position)}
        style=${baseStyle}
        @click=${host.handleClick}
        >${contents}</a
      >${host.renderOverlays(badge, progress)}${a11y}`;
  }
  return html`<button
      part="base"
      type="button"
      ?disabled=${host.hardDisabled && !host.focusableDisabled && !host.hadFocus}
      aria-disabled=${String(host.hardDisabled)}
      aria-busy=${ifDefined(host.busy ? 'true' : undefined)}
      aria-describedby=${ifDefined(describedBy)}
      aria-keyshortcuts=${ifDefined(shortcutText || undefined)}
      aria-haspopup=${ifDefined(host.menu ? 'menu' : undefined)}
      aria-expanded=${ifDefined(host.menu ? String(host.menuOpen) : undefined)}
      data-state=${ifDefined(stateKind)}
      data-confirming=${ifDefined(host.confirming ? '' : undefined)}
      tabindex=${ifDefined(host.tabStop === 'none' ? '-1' : undefined)}
      aria-pressed=${ifDefined(host.toggle ? String(host.active) : undefined)}
      aria-label=${ifDefined(common['aria-label'])}
      title=${ifDefined(common.title)}
      data-label=${ifDefined(position)}
      style=${baseStyle}
      @click=${host.handleClick}
    >
      ${contents}</button
    >${host.renderOverlays(badge, progress)}${a11y}${reason ? html`<span id="reason" class="sr">${reason}</span>` : nothing}<span
      part="status"
      class="sr"
      role="status"
      aria-live="polite"
      >${live}</span
    >${host.menu ? html`<div part="menu" role="menu" ?hidden=${!host.menuOpen}><slot name="menu"></slot></div>` : nothing}`;
}
