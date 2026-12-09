import { css } from 'lit';

export const drawerStyles = css`
  :host {
    display: contents;
  }
  :host([mode='permanent']) {
    display: flex;
    flex: none;
  }
  .root {
    position: fixed;
    inset: 0;
    z-index: var(--war-drawer-layer, 1000);
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    max-inline-size: none;
    max-block-size: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    background: transparent;
    color: inherit;
    pointer-events: none;
  }
  dialog.root::backdrop {
    background: transparent;
  }
  .root[hidden],
  dialog.root:not([open]) {
    display: none;
  }
  :host([contained]) .root {
    position: absolute;
  }
  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: auto;
    background: var(
      --war-drawer-backdrop,
      color-mix(in srgb, var(--war-color-on-surface) 45%, transparent)
    );
    opacity: 0;
    backdrop-filter: blur(var(--war-drawer-backdrop-blur, 0));
    transition: opacity var(--war-drawer-duration, 220ms) ease;
  }
  .scrim.transparent {
    background: transparent;
  }
  .panel {
    position: absolute;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    pointer-events: auto;
    background: var(--war-drawer-background, var(--war-color-surface));
    color: var(--war-drawer-color, var(--war-color-on-surface));
    box-shadow: var(--war-drawer-shadow-offset)
      var(--war-drawer-shadow-blur, 24px)
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
    transition: transform var(--war-drawer-duration, 220ms)
      var(--war-drawer-easing, ease);
  }
  .panel.left,
  .panel.right {
    top: 0;
    bottom: 0;
  }
  .panel.top,
  .panel.bottom {
    left: 0;
    right: 0;
  }
  .panel.left {
    left: 0;
    transform: translateX(-100%);
    --war-drawer-shadow-offset: 8px 0;
  }
  .panel.right {
    right: 0;
    transform: translateX(100%);
    --war-drawer-shadow-offset: -8px 0;
  }
  .panel.top {
    top: 0;
    transform: translateY(-100%);
    --war-drawer-shadow-offset: 0 8px;
  }
  .panel.bottom {
    bottom: 0;
    transform: translateY(100%);
    --war-drawer-shadow-offset: 0 -8px;
  }
  .root[data-visible] .panel {
    transform: none;
  }
  .root[data-visible] .scrim {
    opacity: 1;
  }
  .root:not([data-visible]) .panel {
    box-shadow: none;
  }
  .root.permanent {
    position: static;
    display: flex;
    inline-size: auto;
    block-size: auto;
    overflow: visible;
  }
  .root.permanent .panel {
    position: relative;
    transform: none;
    box-shadow: none;
    transition: none;
    border: 1px solid
      color-mix(in srgb, var(--war-color-on-surface) 15%, transparent);
  }
  :host([animation='none']) .panel,
  :host([animation='none']) .scrim,
  .instant .panel,
  .instant .scrim {
    transition: none;
  }
  header,
  footer {
    display: flex;
    align-items: center;
    gap: var(--war-space-2, 0.5rem);
    padding: var(--war-space-3, 0.75rem) var(--war-space-4, 1rem);
  }
  header ::slotted(*) {
    margin: 0;
  }
  .titles {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .titles h2,
  .titles p {
    margin: 0;
  }
  .titles h2 {
    font-size: var(--war-font-size-lg, 1.125rem);
  }
  .titles p {
    font-size: var(--war-font-size-sm, 0.875rem);
  }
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
  .body {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    padding: var(--war-space-4, 1rem);
  }
  footer:not(.filled) {
    display: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
    .panel,
    .scrim {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .panel {
      border: 1px solid CanvasText;
    }
  }
`;
