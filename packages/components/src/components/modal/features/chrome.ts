/**
 * Modal visual chrome: severity, icons, header badge, spotlight, backdrop variants,
 * elevation, dividers, loading overlay, hero and attention animations.
 * Roadmap IDs: MODA-A06-F02, MODA-A06-F05, MODA-A06-F06, MODA-A06-F07, MODA-A06-F08,
 * MODA-A06-F09, MODA-A06-F10, MODA-A06-F11, MODA-A06-F12.
 */
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

const severityIcons = {
  '': '',
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  danger: '✖',
};

export const styles = css`
  dialog[data-backdrop='blur']::backdrop {
    backdrop-filter: blur(var(--war-modal-blur, 6px));
  }
  dialog[data-backdrop='solid']::backdrop {
    background: var(--war-modal-backdrop, var(--war-color-surface));
  }
  dialog[data-backdrop='none']::backdrop {
    background: transparent;
  }
  dialog[data-elevation='1'] {
    --war-modal-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 20%, transparent);
  }
  dialog[data-elevation='2'] {
    --war-modal-shadow: 0 8px 24px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  dialog[data-elevation='3'] {
    --war-modal-shadow: 0 16px 48px
      color-mix(in srgb, var(--war-color-on-surface) 35%, transparent);
  }
  .spotlight {
    position: fixed;
    pointer-events: none;
    border: 2px solid var(--war-color-focus-ring);
    border-radius: var(--war-radius-sm);
    box-shadow: 0 0 0 100vmax
      color-mix(in srgb, var(--war-color-on-surface) 50%, transparent);
  }
  .badge {
    border-radius: 99rem;
    padding: 0 var(--war-space-xs);
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
    font-size: var(--war-font-size-xs);
  }
  .icon {
    font-size: var(--war-font-size-lg);
  }
  dialog[data-severity] {
    border-block-start: 4px solid
      var(--war-modal-severity, var(--war-color-primary));
  }
  dialog[data-severity='warning'] {
    --war-modal-severity: var(--war-color-warning, var(--war-color-primary));
  }
  dialog[data-severity='danger'] {
    --war-modal-severity: var(--war-color-danger, var(--war-color-primary));
  }
  dialog[data-severity='success'] {
    --war-modal-severity: var(--war-color-success, var(--war-color-primary));
  }
  .hero {
    height: var(--war-modal-hero-height, auto);
    overflow: hidden;
    flex-shrink: 0;
  }
  .hero ::slotted(*) {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  dialog[data-scroll-sticky='false'] .panel {
    overflow: auto;
  }
  dialog[data-scroll-sticky='false'] .body {
    flex: none;
    overflow: visible;
  }
  dialog[data-dividers] header {
    border-bottom: 1px solid var(--war-color-border);
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    background: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
  }
  dialog[data-attention='shake'] {
    animation: war-modal-shake 300ms 2;
  }
  dialog[data-attention='pulse'] {
    animation: war-modal-zoom 300ms 2 alternate;
  }
  dialog[data-attention='outline'] {
    outline: 4px solid var(--war-color-focus-ring);
  }
  @keyframes war-modal-zoom {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
  }
  @keyframes war-modal-shake {
    25% {
      transform: translateX(-0.5rem);
    }
    75% {
      transform: translateX(0.5rem);
    }
  }
  @media (forced-colors: active) {
    .badge {
      border: 2px solid CanvasText;
    }
  }
`;

export function render(
  host: WarModal,
  where: 'icon' | 'badge' | 'spotlight' | 'overlay',
) {
  const self = internal(host);
  if (where === 'icon') {
    return html`${
      host.severity || host.icon
        ? html`<span class="icon" part="icon" aria-hidden="true"
            >${host.icon || severityIcons[host.severity]}</span
          >`
        : nothing
    }${
      host.severity ? html`<span class="sr">${host.severity}</span>` : nothing
    }`;
  }
  if (where === 'badge') {
    return host.headerBadge
      ? html`<span class="badge" part="badge">${host.headerBadge}</span>`
      : nothing;
  }
  if (where === 'overlay') {
    return host.loading
      ? html`<div class="overlay" part="overlay" role="status">
          <slot name="loading"
            >${host.loadingText || self.text('loading')}</slot
          >
        </div>`
      : nothing;
  }
  const target = host.spotlight
    ? host.ownerDocument.querySelector(host.spotlight)
    : null;
  if (!target || !host.open) return nothing;
  const rect = target.getBoundingClientRect();
  const pad = host.spotlightPadding;
  return html`<div
    class="spotlight"
    part="spotlight"
    aria-hidden="true"
    style=${styleMap({
      left: `${rect.x - pad}px`,
      top: `${rect.y - pad}px`,
      width: `${rect.width + 2 * pad}px`,
      height: `${rect.height + 2 * pad}px`,
    })}
  ></div>`;
}
