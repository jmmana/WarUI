/**
 * Window busy overlay, unsaved-changes discard prompt, header badges,
 * density/frameless/grip styles and diagnostics panel.
 * Roadmap IDs: WIND-A05-F04, WIND-A05-F05, WIND-A06-F04, WIND-A11-F01.
 */
import { css, html, nothing } from 'lit';
import type { WarWindow, WarWindowLifecycleDetail } from '../war-window.js';
import type { WindowInternals } from './internals.js';

const internal = (host: WarWindow) => host as unknown as WindowInternals;

export const styles = css`
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: -1;
    background: var(
      --war-window-backdrop,
      color-mix(in srgb, var(--war-color-on-surface) 45%, transparent)
    );
    box-shadow: 0 0 0 100vmax
      var(
        --war-window-backdrop,
        color-mix(in srgb, var(--war-color-on-surface) 45%, transparent)
      );
  }
  .grip {
    position: absolute;
    touch-action: none;
  }
  .n,
  .s {
    inset-inline: 10px;
    block-size: var(--war-window-grip, 8px);
    cursor: ns-resize;
  }
  .e,
  .w {
    inset-block: 10px;
    inline-size: var(--war-window-grip, 8px);
    cursor: ew-resize;
  }
  .n,
  .ne,
  .nw {
    top: -4px;
  }
  .s,
  .se,
  .sw {
    bottom: -4px;
  }
  .e,
  .ne,
  .se {
    right: -4px;
  }
  .w,
  .nw,
  .sw {
    left: -4px;
  }
  .ne,
  .nw,
  .se,
  .sw {
    inline-size: 14px;
    block-size: 14px;
  }
  .ne,
  .sw {
    cursor: nesw-resize;
  }
  .nw,
  .se {
    cursor: nwse-resize;
  }
  :host([collapsed]) :is(.body, footer, .tabs) {
    display: none;
  }
  :host([data-sheet]) {
    position: fixed;
    z-index: 9000 !important;
  }
  :host([frameless]) {
    border: 0;
    background: transparent;
    box-shadow: none;
  }
  :host([frameless]) header {
    background: transparent;
  }
  :host([frameless]) header > :not(slot, .titles),
  :host([frameless]) .heading,
  :host([frameless]) .subtitle {
    display: none;
  }
  :host([density='compact']) {
    --war-window-header-padding: 0 4px;
    --war-window-padding: 6px;
    --war-window-target: 24px;
  }
  :host([density='spacious']) {
    --war-window-header-padding: 10px 14px;
    --war-window-padding: 20px;
    --war-window-target: 40px;
  }
  :host([grips]) .se,
  :host([grips]) .sw,
  :host([grips]) .ne,
  :host([grips]) .nw {
    border: 2px solid var(--war-color-focus-ring);
    background: var(--war-color-surface);
  }
  .badge {
    padding: 0 6px;
    border: 1px solid;
    border-radius: 999px;
    font-size: 0.8em;
  }
  .busy {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 8px;
    background: color-mix(in srgb, var(--war-color-surface) 88%, transparent);
  }
  .ask {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-block-end: 2px solid var(--war-color-focus-ring);
  }
`;

/** Renders the custom badge and the unsaved-changes asterisk. */
function renderBadges(host: WarWindow) {
  return html`${
    host.badge
      ? html`<span class="badge" part="badge">${host.badge}</span>`
      : nothing
  }${
    host.dirty
      ? html`<span class="badge" part="dirty" title="*">*</span>`
      : nothing
  }`;
}

/** Renders the discard-changes prompt while the window is asking. */
function renderAsk(host: WarWindow, name?: string) {
  const self = internal(host);
  return self.asking
    ? html`<div class="ask" role="alertdialog" aria-label=${name ?? ''}>
        <span>${host.dirtyMessage || self.text('windowDiscard')}</span>
        <button type="button" @click=${() => self.answer?.(true)}>
          ${self.text('windowDiscardYes')}
        </button>
        <button type="button" @click=${() => self.answer?.(false)}>
          ${self.text('windowKeep')}
        </button>
      </div>`
    : nothing;
}

/** Renders the busy overlay with its cancel button. */
function renderBusy(host: WarWindow) {
  const self = internal(host);
  return host.busy
    ? html`<div class="busy" part="busy" role="status">
        <progress></progress>
        <span>${host.busyMessage || self.text('windowLoading')}</span>
        <button
          type="button"
          @click=${() => {
            host.busy = false;
            self.emit<WarWindowLifecycleDetail>('busy-cancel', {
              cause: 'user',
            });
          }}
        >
          ${self.text('windowCancel')}
        </button>
      </div>`
    : nothing;
}

/** Renders the badges, discard prompt, busy overlay or diagnostics panel for the chosen slot. */
export function render(
  host: WarWindow,
  where: 'badges' | 'ask' | 'busy' | 'diagnostics',
  name?: string,
) {
  if (where === 'badges') return renderBadges(host);
  if (where === 'ask') return renderAsk(host, name);
  if (where === 'busy') return renderBusy(host);
  return host.diagnosticsPanel
    ? html`<pre part="diagnostics" class="alt">
${JSON.stringify(host.diagnostics())}</pre>`
    : nothing;
}
