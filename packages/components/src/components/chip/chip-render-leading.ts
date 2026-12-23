import { handleChipCode } from './chip-code.js';
import type * as Removal from './features/removal.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { IMAGE_PROTOCOLS, STATUSES } from './chip-constants.js';
import { getChipSafeUrl } from './chip-url.js';

import { getChipTestId } from './chip-runtime.js';

import type { WarChipHost } from './chip-host.js';

/** Render the avatar slot with the image or the initial of the label. */
export function renderChipAvatar(host: WarChipHost) {
  const initial = [...host.label.trim()][0]?.toUpperCase() ?? '';
  const avatarUrl =
    host.partsReady || !host.lazyParts
      ? getChipSafeUrl(host.avatar, host.ownerDocument, IMAGE_PROTOCOLS)
      : undefined;
  return html`
    <span part="avatar"
      ><slot name="avatar"
        >${
          avatarUrl && !host.avatarFailed
            ? html`<img
                src=${avatarUrl}
                alt=""
                @error=${() => {
                  host.avatarFailed = true;
                }}
              />`
            : host.avatar !== undefined
              ? html`<span aria-hidden="true">${initial}</span>`
              : nothing
        }</slot
      ></span
    >
  `;
}

/** Render chip leading. */
export function renderChipLeading(host: WarChipHost) {
  const statusDef = host.status ? STATUSES[host.status] : undefined;
  return html`
    ${
      host.variant === 'filter'
        ? html`<span
            part="check"
            aria-hidden="true"
            ?data-hidden=${!host.selected}
            >✓</span
          >`
        : nothing
    }
    ${
      statusDef
        ? html`<span part="status" aria-hidden="true">${statusDef.glyph}</span>`
        : nothing
    }
    ${
      host.loading
        ? html`<span
            part="loading"
            data-testid=${ifDefined(getChipTestId(host, 'loading'))}
            role="status"
            aria-live="polite"
            aria-label="Loading"
            >…</span
          >`
        : nothing
    }
    <span part="icon"><slot name="icon"></slot></span>
    ${renderChipAvatar(host)}
  `;
}

/** Render chip pending. */
export function renderChipPending(host: WarChipHost) {
  const name = host.label || host.resolvedValue;
  return html`<span
    part="base"
    role="status"
    aria-live="polite"
    data-pending
    @keydown=${host.handleKeydown}
  >
    <span part="undo-text">${name} ${host.removedLabel}</span>
    <button
      part="undo"
      type="button"
      aria-label=${`${host.undoLabel} ${name}`.trim()}
      @click=${() =>
        handleChipCode<typeof Removal>(host, 'removal', 'undo', (code) =>
          code.applyChipUndo(host),
        )}
    >
      ${host.undoLabel}
    </button>
  </span>`;
}
