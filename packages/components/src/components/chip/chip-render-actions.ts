import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { getChipMessage } from './chip-locale.js';
import { getChipTestId } from './chip-runtime.js';
import { applyChipRetry } from './chip-faults.js';

import { isChipDisabled } from './chip-state.js';

import {
  hasChipSlottedTooltip,
  hasChipTooltip,
  syncChipTooltip,
} from './chip-tooltip.js';
import { hasChipSlottedMenu } from './chip-lifecycle.js';

import type { WarChipHost } from './chip-host.js';

/** Render the error alert and its retry button. */
function renderChipRetry(host: WarChipHost) {
  return host.errorInfo
    ? html`<span class="sr-only" role="alert">${host.errorInfo.message}</span
        ><button
          part="retry"
          data-testid=${ifDefined(getChipTestId(host, 'retry'))}
          type="button"
          aria-label="Retry"
          @click=${(event: MouseEvent) => {
            event.stopPropagation();
            applyChipRetry(host);
          }}
        >
          Retry
        </button>`
    : nothing;
}

/** Render the remove button of a removable chip. */
function renderChipRemoveButton(host: WarChipHost) {
  return host.canRemove && !host.isReadonly
    ? html`<button
        part="remove"
        data-testid=${ifDefined(getChipTestId(host, 'remove'))}
        type="button"
        ?disabled=${isChipDisabled(host)}
        tabindex=${ifDefined(host.rovingTabStop ? undefined : -1)}
        aria-label=${`${host.removeLabel ?? getChipMessage(host, 'remove')} ${host.label}`.trim()}
        @click=${host.handleRemove}
      >
        <span aria-hidden="true">✕</span>
      </button>`
    : nothing;
}

/** Render the pin toggle of a pinnable chip. */
function renderChipPinButton(host: WarChipHost) {
  return host.pinnable && !host.isReadonly
    ? html`<button
        part="pin"
        data-testid=${ifDefined(getChipTestId(host, 'pin'))}
        type="button"
        ?disabled=${isChipDisabled(host)}
        tabindex=${ifDefined(host.rovingTabStop ? undefined : -1)}
        aria-pressed=${String(host.pinned)}
        aria-label=${`${host.pinned ? host.unpinLabel : host.pinLabel} ${host.label}`.trim()}
        @click=${host.handlePin}
      >
        <span aria-hidden="true">${host.pinned ? '★' : '☆'}</span>
      </button>`
    : nothing;
}

/** Render the button that opens the actions menu. */
function renderChipMenuButton(host: WarChipHost) {
  return host.menu && host.hasMenuContent && !host.isReadonly
    ? html`<button
        part="menu-button"
        data-testid=${ifDefined(getChipTestId(host, 'menuButton'))}
        type="button"
        ?disabled=${isChipDisabled(host)}
        tabindex=${ifDefined(host.rovingTabStop ? undefined : -1)}
        aria-haspopup="menu"
        aria-expanded=${host.menuOpen ? 'true' : 'false'}
        aria-label=${`${host.menuLabel} ${host.label}`.trim()}
        @click=${host.handleMenuButtonClick}
        @keydown=${host.handleMenuButtonKeydown}
      >
        <span aria-hidden="true">⋯</span>
      </button>`
    : nothing;
}

/** Render the retry, remove, pin and menu buttons of the chip. */
export function renderChipActions(host: WarChipHost) {
  return html`
    ${renderChipRetry(host)} ${renderChipRemoveButton(host)}
    ${renderChipPinButton(host)} ${renderChipMenuButton(host)}
  `;
}

/** Render the panel that holds the slotted menu actions. */
function renderChipMenuPanel(host: WarChipHost, isReady: boolean) {
  return isReady
    ? html`<div
        part="menu"
        data-testid=${ifDefined(getChipTestId(host, 'menu'))}
        role="menu"
        aria-label=${`${host.menuLabel} ${host.label}`.trim()}
        ?hidden=${!(host.menu && host.menuOpen)}
      >
        <slot
          name="menu"
          @slotchange=${() => {
            host.hasMenuContent = hasChipSlottedMenu(host);
          }}
        ></slot>
      </div>`
    : nothing;
}

/** Render the tooltip, or a hidden slot that tracks slotted tooltip content. */
function renderChipTooltip(host: WarChipHost, isReady: boolean, tipId: string) {
  const hasTip = hasChipTooltip(host);
  return isReady
    ? hasTip
      ? html`<span
          part="tooltip"
          data-testid=${ifDefined(getChipTestId(host, 'tooltip'))}
          id=${tipId}
          role="tooltip"
          ?hidden=${!host.tooltipOpen}
          ><slot
            name="tooltip"
            @slotchange=${() => {
              host.hasSlottedTooltipContent = hasChipSlottedTooltip(host);
              syncChipTooltip(host);
            }}
            >${host.tooltip ?? ''}</slot
          ></span
        >`
      : html`<span hidden
          ><slot
            name="tooltip"
            @slotchange=${() => {
              host.hasSlottedTooltipContent = hasChipSlottedTooltip(host);
            }}
          ></slot
        ></span>`
    : nothing;
}

/** Render the menu panel and the tooltip once the heavy parts are ready. */
export function renderChipPopups(host: WarChipHost, tipId: string) {
  const isReady = !host.lazyParts || host.partsReady;
  return html`
    ${renderChipMenuPanel(host, isReady)}
    ${renderChipTooltip(host, isReady, tipId)}
  `;
}
