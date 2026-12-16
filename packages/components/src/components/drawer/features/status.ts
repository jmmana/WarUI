/**
 * Drawer loading overlay, live announcements and test-id propagation.
 * Roadmap IDs: DRAW-A06-F01, DRAW-A06-F02, DRAW-A08-F01.
 */
import { css, html, nothing } from 'lit';
import type { WarDrawer } from '../war-drawer.js';
import type { DrawerInternals } from './internals.js';

const internal = (host: WarDrawer) => host as unknown as DrawerInternals;

export const styles = css`
  .loading {
    position: absolute;
    inset: 3.5rem 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-2, 0.5rem);
    background: var(--war-drawer-background, var(--war-color-surface));
  }
  .spinner {
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
  }
`;

export function syncTestIds(host: WarDrawer): void {
  if (!host.testId) return;
  const name = (host.constructor as typeof WarDrawer).testIdAttribute;
  for (const element of host.renderRoot.querySelectorAll('[part]'))
    element.setAttribute(
      name,
      `${host.testId}-${element.getAttribute('part')}`,
    );
}

export function render(host: WarDrawer, where: 'loading' | 'live') {
  const self = internal(host);
  if (where === 'loading') {
    return host.loading
      ? html`<div part="loading" class="loading" role="status">
          <span class="spinner" aria-hidden="true"></span>
          ${self.i18n.message('drawerLoading')}
        </div>`
      : nothing;
  }
  return host.announce
    ? html`<span class="live" role="status">${self.announcement}</span>`
    : nothing;
}
