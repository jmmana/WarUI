import { html, nothing, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { PRESENCE, ROLE_MARKS } from './avatar-constants.js';
import type { WarAvatarFallbackKind } from './avatar-constants.js';
import {
  parseFocalPoint,
  resolveCrossOrigin,
  resolveKind,
  resolveReferrerPolicy,
} from './avatar-helpers.js';
import type { AvatarHost } from './avatar-host.js';
import { pseudoLocalize } from './avatar-locale.js';
import { getInitialsText } from './avatar-initials.js';

/** Executes renderImage for WarAvatar. */
export function renderImage(host: AvatarHost) {
  const direct = host.src?.trim();
  const src = direct || host.resolvedSrc;
  const set = host.srcset?.trim();
  const position = parseFocalPoint(host.focalPoint);
  const tile = !direct && !set ? host.activeSprite : undefined;
  const style = tile
    ? `inline-size: ${tile.columns * 100}%; block-size: ${tile.rows * 100}%; ` +
      `object-fit: fill; transform: translate(${(-tile.column / tile.columns) * 100}%, ${(-tile.row / tile.rows) * 100}%)`
    : position
      ? `object-position: ${position}`
      : undefined;
  return keyed(
    `${host.attempt}:${src ?? ''}:${set ?? ''}`,
    html`<img
      part="image"
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable="false"
      loading=${host.lazy ? 'lazy' : 'eager'}
      src=${ifDefined(src)}
      srcset=${ifDefined(set)}
      sizes=${ifDefined(set ? host.sizes?.trim() || undefined : undefined)}
      crossorigin=${ifDefined(resolveCrossOrigin(host.crossOrigin))}
      referrerpolicy=${resolveReferrerPolicy(host.referrerPolicy)}
      style=${ifDefined(style)}
      ?data-loaded=${host.phase === 'loaded'}
      @load=${host.handleLoad}
      @error=${host.handleError}
    />`,
  );
}

/** Executes renderFallback for WarAvatar. */
export function renderFallback(host: AvatarHost, kind: WarAvatarFallbackKind) {
  if (kind === 'initials') {
    return html`<span
      part="initials"
      data-case=${host.initialsCase}
      aria-hidden="true"
      >${getInitialsText(host)}</span
    >`;
  }
  if (host.showsSilhouette)
    return html`<span part="icon" aria-hidden="true"
      ><slot name="placeholder"
        >${svg`<svg class="silhouette" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4.5"></circle><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"></path></svg>`}</slot
      ></span
    >`;
  const custom = host.fallbackIcon?.trim();
  return html`<span part="icon" aria-hidden="true"
    ><slot name="empty"
      ><slot name="icon"
      >${
        custom
          ? html`<span>${custom}</span>`
          : svg`<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg>`
      }</slot></slot
    ></span
  >`;
}

/** Executes renderTeam for WarAvatar. */
export function renderTeam(host: AvatarHost) {
  const count = host.tiles.length;
  return html`<span part="team" data-count=${count} aria-hidden="true">
    ${host.tiles.map((tile, index) => {
      const showImage = tile.src && !host.failedTiles.has(index);
      return html`<span part="tile"
        >${tile.text}${
          showImage
            ? html`<img
                alt=""
                decoding="async"
                loading=${host.lazy ? 'lazy' : 'eager'}
                src=${ifDefined(tile.src)}
                crossorigin=${ifDefined(resolveCrossOrigin(host.crossOrigin))}
                referrerpolicy=${resolveReferrerPolicy(host.referrerPolicy)}
                @error=${() => {
                  host.failedTiles = new Set([...host.failedTiles, index]);
                }}
              />`
            : nothing
        }</span
      >`;
    })}
  </span>`;
}

/** Executes renderMark for WarAvatar. */
export function renderMark(host: AvatarHost) {
  const kind = resolveKind(host.kind);
  if (host.anonymous || kind === 'person') return nothing;
  return html`<span part="mark" data-kind=${kind} aria-hidden="true"
    ><slot name="mark"
      >${
        kind === 'bot'
          ? svg`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 3h2v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4zM9 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM15 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"></path></svg>`
          : svg`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"></path></svg>`
      }</slot
    ></span
  >`;
}

/** Executes renderRoleMark for WarAvatar. */
export function renderRoleMark(host: AvatarHost) {
  const kindMark = renderMark(host) !== nothing;
  const mark = host.roleMark ? ROLE_MARKS[host.roleMark] : undefined;
  if (kindMark) {
    // The `mark` slot already belongs to the bot or system mark.
    return mark
      ? html`<span
          part="mark"
          aria-hidden="true"
          data-tone=${mark.tone}
          data-corner=${host.roleMarkCorner}
          >${mark.glyph}</span
        >`
      : nothing;
  }
  if (!mark && !host.isSlottedMark)
    return html`<slot
      name="mark"
      hidden
      @slotchange=${host.handleSlot}
    ></slot>`;
  return html`<span
    part="mark"
    aria-hidden="true"
    data-tone=${ifDefined(mark?.tone)}
    data-corner=${host.roleMarkCorner}
    ><slot name="mark" @slotchange=${host.handleSlot}
      >${mark?.glyph ?? nothing}</slot
    ></span
  >`;
}

/** Executes renderStatus for WarAvatar. */
export function renderStatus(host: AvatarHost) {
  const status = host.status ? PRESENCE[host.status] : undefined;
  return status
    ? html`<span
        part="status"
        aria-hidden="true"
        data-status=${host.status}
        data-tone=${status.tone}
        data-corner=${host.statusPosition}
        >${status.glyph}</span
      >`
    : nothing;
}

/** Executes renderBadge for WarAvatar. */
export function renderBadge(host: AvatarHost) {
  const badge = host.badgeText;
  return badge
    ? html`<span part="badge" aria-hidden="true">${badge}</span>`
    : nothing;
}

/** Executes renderOverlay for WarAvatar. */
export function renderOverlay(host: AvatarHost) {
  if (host.disabled)
    return html`<slot
      name="overlay"
      hidden
      @slotchange=${host.handleSlot}
    ></slot>`;
  return html`<span part="overlay" ?hidden=${!host.hasOverlay}
    ><slot name="overlay" @slotchange=${host.handleSlot}
      ><span aria-hidden="true">${(host.overlay ?? '').trim()}</span></slot
    ></span
  >`;
}

/** Executes renderText for WarAvatar. */
export function renderText(host: AvatarHost) {
  if (!host.rowMode) return nothing;
  const label = host.anonymous
    ? host.accessibleName
    : host.label?.trim() || '';
  const subtitle = host.anonymous ? '' : host.subtitle?.trim() || '';
  return html`<span part="text" style=${ifDefined(host.writingMode ? `writing-mode: ${host.writingMode}` : undefined)}
    >${
      label
        ? html`<span part="label" dir="auto" title=${label}>${host.pseudoLocale ? pseudoLocalize(label) : label}</span>`
        : nothing
    }${
      subtitle
        ? html`<span part="subtitle" dir="auto" title=${subtitle}>${host.pseudoLocale ? pseudoLocalize(subtitle) : subtitle}</span>`
        : nothing
    }</span
  >`;
}
