import { css } from 'lit';

/** Styles (states) for WarDrawer. */
export const DRAWER_STATES_STYLES = css`
  .actions {
    margin-inline-start: auto;
    display: flex;
    gap: var(--war-space-2, 0.5rem);
  }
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
  .handle {
    position: absolute;
    touch-action: none;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 20%,
      transparent
    );
  }
  .handle:hover,
  .handle:focus-visible {
    background: var(--war-color-focus, var(--war-color-on-surface));
  }
  .left .handle,
  .right .handle {
    top: 0;
    bottom: 0;
    width: 8px;
    cursor: ew-resize;
  }
  .top .handle,
  .bottom .handle {
    left: 0;
    right: 0;
    height: 8px;
    cursor: ns-resize;
  }
  .left .handle {
    right: 0;
  }
  .right .handle {
    left: 0;
  }
  .top .handle {
    bottom: 0;
  }
  .bottom .handle {
    top: 0;
  }
  :host([collapsed]) .body,
  :host([collapsed]) header {
    padding-inline: var(--war-space-2, 0.5rem);
    overflow: hidden;
    white-space: nowrap;
  }
  .close {
    min-inline-size: 2rem;
    min-block-size: 2rem;
    border: 0;
    border-radius: var(--war-radius-sm, 4px);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  /* Icons that point along the reading direction flip in right-to-left. */
  :host(:dir(rtl)) ::slotted([data-war-directional]) {
    transform: scaleX(-1);
  }
  .body {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--war-drawer-padding, var(--war-space-4, 1rem));
  }
  :host([unstyled]) .panel {
    background: transparent;
    box-shadow: none;
    border: 0;
    border-radius: 0;
  }
  :host([unstyled]) header,
  :host([unstyled]) footer,
  :host([unstyled]) .body {
    padding: 0;
  }
  .close:focus-visible,
  .handle:focus-visible,
  .panel:focus-visible {
    outline: 2px solid var(--war-color-focus, currentColor);
    outline-offset: -2px;
  }
  .handle::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .left .handle::after,
  .right .handle::after {
    inset-inline: -8px;
  }
  .top .handle::after,
  .bottom .handle::after {
    inset-block: -8px;
  }
  .grabber {
    align-self: center;
    flex: none;
    inline-size: 3rem;
    block-size: 0.375rem;
    margin-block-start: var(--war-space-2, 0.5rem);
    border-radius: 1rem;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 35%,
      transparent
    );
    cursor: grab;
    touch-action: none;
  }
  .left header,
  .right header {
    touch-action: pan-y;
  }
  .top header,
  .bottom header {
    touch-action: none;
  }
  .left .body,
  .right .body {
    touch-action: pan-y;
  }
  .edge {
    position: fixed;
    z-index: var(--war-drawer-layer, 1000);
    touch-action: none;
  }
  :host([contained]) .edge {
    position: absolute;
  }
  .edge.left,
  .edge.right {
    inset-block: 0;
    inline-size: var(--size);
  }
  .edge.top,
  .edge.bottom {
    inset-inline: 0;
    block-size: var(--size);
  }
  .edge.left {
    left: var(--war-drawer-edge-offset, 0);
  }
  .edge.right {
    right: var(--war-drawer-edge-offset, 0);
  }
  .edge.top {
    top: var(--war-drawer-edge-offset, 0);
  }
  .edge.bottom {
    bottom: var(--war-drawer-edge-offset, 0);
  }
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  footer:not(.filled) {
    display: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
    .panel,
    .scrim,
    :host([stagger]) .body ::slotted(*) {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .panel {
      border: 1px solid CanvasText;
    }
    .handle,
    .grabber {
      background: CanvasText;
    }
  }
`;
