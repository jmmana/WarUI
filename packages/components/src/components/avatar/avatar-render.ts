import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { enumOr } from '../../base/variants.js';
import { featureModule } from '../../base/features.js';
import { PLACEHOLDERS } from './avatar-constants.js';
import type { WarAvatarFallbackKind } from './avatar-constants.js';
import { colorFromName } from './avatar-helpers.js';
import type { AvatarHost } from './avatar-host.js';
import { avatarPalette } from './avatar-theme.js';
import { renderBadge, renderFallback, renderMark, renderOverlay, renderRoleMark, renderStatus, renderTeam, renderText } from './avatar-render-parts.js';
import { getSourceKey } from './avatar-image-source.js';
import { getFallbackKind } from './avatar-initials.js';

/** Executes renderFace for WarAvatar. */
export function renderFace(host: AvatarHost, kind: WarAvatarFallbackKind | undefined) {
  const placeholder = enumOr(host.placeholder, PLACEHOLDERS, 'skeleton');
  return html`${
    host.tiles.length && !host.anonymous ? renderTeam(host) : nothing
  }${
    (host.phase === 'loading' || host.phase === 'loaded') && getSourceKey(host)
      ? host.renderImage()
      : nothing
  }${kind ? renderFallback(host, kind) : nothing}${
    host.phase === 'loading' &&
    host.isPlaceholderShown &&
    placeholder !== 'none' &&
    placeholder !== 'silhouette'
      ? html`<span
          part="placeholder"
          data-kind=${placeholder}
          aria-hidden="true"
        ></span>`
      : nothing
  }${
    host.selectable && host.selected
      ? html`<span part="check" aria-hidden="true">✓</span>`
      : nothing
  }`;
}

/** Executes render for WarAvatar. */
export function render(host: AvatarHost) {
  const { tipText, hasTooltipSlot, detailTip, interaction, style, sprite, padding, label, face, row, ring, frameStyle, staticRow, alt } = resolveRenderState(host);
  // A tooltip with its own text is linked as a description, so it stays in the DOM.
  const tip = renderTooltipBubble(tipText, hasTooltipSlot, detailTip, host);
  const { describedBy, decorativeStatic, showDescription, mode } = resolveDescribedBy(host, interaction, detailTip);
  const focusableStatic = host.focusableStatic;
  const touch =
    host.touchTargets && (interaction !== 'static' || focusableStatic);
  const disabled = host.disabled ? 'true' : undefined;
  const tabindex = host.disabled ? '-1' : undefined;
  const base = interaction === 'link'
    ? renderLinkBase(host, style, sprite, padding, label, describedBy, disabled, tabindex, face)
    : interaction === 'button'
      ? renderButtonBase(style, sprite, host, padding, label, describedBy, disabled, tabindex, face)
      : renderStaticBase(host, focusableStatic, row, decorativeStatic, label, style, sprite, padding, describedBy, face);
  return renderAvatarFrame(touch, host, ring, frameStyle, staticRow, alt, base, tip, showDescription, label, mode, interaction);
}

/** Resolves the values the avatar render needs from the host. */
function resolveRenderState(host: AvatarHost) {
  const kind = getFallbackKind(host);
  const color = host.colorFromName && !host.anonymous
    ? colorFromName(
      host.name,
      avatarPalette(host.colorScale, host.palette)
    )
    : undefined;
  const row = host.rowMode;
  const alt = !host.anonymous ? host.alt?.trim() : '';
  const style = kind && color
    ? {
      '--war-avatar-fill': color.background,
      '--war-avatar-text': color.foreground,
    }
    : {};
  const label = host.accessibleName || undefined;
  const interaction = host.interaction;
  const staticRow = row && interaction === 'static';
  const sprite = Boolean(host.activeSprite);
  const ring = host.ringKind;
  const ringValue = String(host.ringColor ?? '').trim();
  const check = featureModule<typeof import('./features/ring-color.js')>(host, 'ringColor');
  const ringColor = ring === 'solid' && check?.isValidColor(ringValue) ? ringValue : undefined;
  const padding = host.padding ?? (host.fit === 'contain' ? 'sm' : undefined);
  const frameStyle = { '--war-avatar-ring-custom': ringColor };
  const face = renderFace(host, kind);
  const tipText = host.tipText;
  const hasTooltipSlot = host.isSlottedTooltip || Boolean(host.querySelector('[slot="tooltip"]'));
  const detailTip = Boolean(host.tooltipText?.trim() || hasTooltipSlot);
  return { tipText, hasTooltipSlot, detailTip, interaction, style, sprite, padding, label, face, row, ring, frameStyle, staticRow, alt };
}

/** Renders the tooltip bubble of the avatar. */
function renderTooltipBubble(tipText: string, hasTooltipSlot: boolean, detailTip: boolean, host: AvatarHost) {
  return !tipText && !hasTooltipSlot
    ? nothing
    : detailTip
      ? html`<span
          part="tooltip"
          id=${host.tipId}
          role="tooltip"
          ?hidden=${!host.isTipOpen}
          ><slot name="tooltip" @slotchange=${host.handleSlot}>${tipText}</slot></span
        >`
      : host.isTipOpen
        ? html`<span
            part="tooltip"
            id=${host.tipId}
            role="tooltip"
            aria-hidden="true"
            ><slot name="tooltip" @slotchange=${host.handleSlot}>${tipText}</slot></span
          >`
        : nothing;
}

/** Resolves the description visibility and the aria-describedby ids. */
function resolveDescribedBy(host: AvatarHost, interaction: string, detailTip: boolean) {
  const mode = host.textAlternative;
  const decorativeStatic = host.decorative && interaction === 'static';
  const showDescription = mode !== 'hidden' && !decorativeStatic;
  const describedBy = [
    showDescription ? host.descId : '',
    detailTip ? host.tipId : '',
    interaction !== 'static' && host.announceLevel === 'verbose'
      ? host.keysId
      : '',
  ]
    .filter(Boolean)
    .join(' ') || undefined;
  return { describedBy, decorativeStatic, showDescription, mode };
}

/** Renders the anchor base of a link avatar. */
function renderLinkBase(host: AvatarHost, style: { '--war-avatar-fill': string; '--war-avatar-text': string; } | { '--war-avatar-fill'?: undefined; '--war-avatar-text'?: undefined; }, sprite: boolean, padding: string | undefined, label: string | undefined, describedBy: string | undefined, disabled: string | undefined, tabindex: string | undefined, face: ReturnType<typeof renderFace>) {
  const target = host.target;
  const base = html`<a
      part="base"
      style=${styleMap(style)}
      ?data-sprite=${sprite}
      data-fit=${host.fit}
      data-padding=${ifDefined(padding)}
      href=${ifDefined(host.disabled ? undefined : host.safeHref)}
      role=${ifDefined(host.disabled ? 'link' : undefined)}
      target=${ifDefined(target || undefined)}
      rel=${ifDefined(target === '_blank' ? 'noopener noreferrer' : undefined)}
      aria-label=${ifDefined(label)}
      aria-describedby=${ifDefined(describedBy)}
      aria-disabled=${ifDefined(disabled)}
      tabindex=${ifDefined(tabindex)}
      @click=${host.handleClick}
      >${face}</a
    >`;
  return base;
}

/** Renders the button base of an interactive avatar. */
function renderButtonBase(style: { '--war-avatar-fill': string; '--war-avatar-text': string; } | { '--war-avatar-fill'?: undefined; '--war-avatar-text'?: undefined; }, sprite: boolean, host: AvatarHost, padding: string | undefined, label: string | undefined, describedBy: string | undefined, disabled: string | undefined, tabindex: string | undefined, face: ReturnType<typeof renderFace>) {
  const base = html`<button
      part="base"
      type="button"
      style=${styleMap(style)}
      ?data-sprite=${sprite}
      data-fit=${host.fit}
      data-padding=${ifDefined(padding)}
      aria-label=${ifDefined(label)}
      aria-pressed=${ifDefined(
    host.selectable ? (host.selected ? 'true' : 'false') : undefined
  )}
      aria-describedby=${ifDefined(describedBy)}
      aria-disabled=${ifDefined(disabled)}
      tabindex=${ifDefined(tabindex)}
      @click=${host.handleClick}
    >
      ${face}
    </button>`;
  return base;
}

/** Renders the static span base of the avatar. */
function renderStaticBase(host: AvatarHost, focusableStatic: boolean, row: boolean, decorativeStatic: boolean, label: string | undefined, style: { '--war-avatar-fill': string; '--war-avatar-text': string; } | { '--war-avatar-fill'?: undefined; '--war-avatar-text'?: undefined; }, sprite: boolean, padding: string | undefined, describedBy: string | undefined, face: ReturnType<typeof renderFace>) {
  const inner = (host.hostRoleExternal || focusableStatic) && !row;
  const hidden = decorativeStatic || (inner && !label);
  const base = html`<span
      part="base"
      style=${styleMap(style)}
      ?data-sprite=${sprite}
      data-fit=${host.fit}
      data-padding=${ifDefined(padding)}
      role=${ifDefined(inner && label && !decorativeStatic ? 'img' : undefined)}
      aria-label=${ifDefined(inner && !decorativeStatic ? label : undefined)}
      aria-describedby=${ifDefined(inner && label ? describedBy : undefined)}
      aria-hidden=${ifDefined(hidden && inner ? 'true' : undefined)}
      tabindex=${ifDefined(focusableStatic ? '0' : undefined)}
      >${face}</span
    >`;
  return base;
}

/** Renders the avatar frame, its marks, text and screen-reader descriptions. */
function renderAvatarFrame(touch: boolean, host: AvatarHost, ring: string | undefined, frameStyle: { '--war-avatar-ring-custom': string | undefined; }, staticRow: boolean, alt: string | undefined, base: TemplateResult, tip: ReturnType<typeof renderTooltipBubble>, showDescription: boolean, label: string | undefined, mode: string, interaction: string) {
  return html`<span
      class="frame"
      part="frame avatar"
      ?data-touch-target=${touch}
      data-elevation=${host.elevation}
      ?data-ring=${ring !== undefined}
      style=${styleMap(frameStyle)}
      role=${ifDefined(staticRow && alt ? 'img' : undefined)}
      aria-label=${ifDefined(staticRow && alt ? alt : undefined)}
      aria-hidden=${ifDefined(staticRow && !alt ? 'true' : undefined)}
    >
      ${ring
      ? html`<span
              part="ring"
              aria-hidden="true"
              data-ring=${ring}
              ?data-seen=${ring === 'gradient' && host.seen}
            ></span>`
      : nothing}
      ${base}${host.copyValue ? html`<button part="copy" type="button" aria-label=${host.i18n.message('avatarCopyIdentity')} ?disabled=${host.disabled} @click=${host.handleCopyButtonClick}>⧉</button>` : nothing}${renderMark(host)}${renderRoleMark(host)}${renderStatus(host)}${renderBadge(host)}${renderOverlay(host)}${tip}
    </span>
    ${renderText(host)}${showDescription && (label || host.status || host.description)
      ? html`<span
            id=${host.descId}
            part="description"
            class=${mode === 'sr-only' ? 'sr-only' : ''}
            >${host.describe()}</span
          >`
      : nothing}${interaction !== 'static' && host.announceLevel === 'verbose'
      ? html`<span id=${host.keysId} class="sr-only"
            >${host.keymapHelp}</span
          >`
      : nothing}`;
}
