import { css } from 'lit';

export const drawerStyles = css`
  :host {
    display: contents;
  }
  :host([mode='permanent']) {
    display: flex;
    flex: none;
  }
  :host([keyboard-aware]) .panel {
    max-block-size: 100vh;
    max-block-size: 100dvh;
    max-block-size: var(--war-visual-viewport-height, 100dvh);
  }
  .root {
    position: fixed;
    inset: 0;
    z-index: var(--war-drawer-layer, 1000);
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    max-block-size: none;
    margin: 0;
    padding: 0;
    border: 0;
    top: var(--war-drawer-inset-top, 0);
    bottom: var(--war-drawer-inset-bottom, 0);
    block-size: auto;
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
    box-shadow: var(
      --war-drawer-elevation,
      var(--war-drawer-shadow-offset) var(--war-drawer-shadow-blur, 24px)
        color-mix(in srgb, var(--war-color-on-surface) 25%, transparent)
    );
    contain: layout style;
    transform-origin: var(--war-drawer-origin, center);
    transition-property: transform, opacity, translate;
    transition-duration: var(--war-drawer-duration, 220ms);
    transition-timing-function: var(--war-drawer-easing, ease);
  }
  .panel.left,
  .panel.right {
    top: 0;
    bottom: 0;
    padding-block: var(--war-drawer-safe-top, env(safe-area-inset-top, 0px))
      var(--war-drawer-safe-bottom, env(safe-area-inset-bottom, 0px));
  }
  .panel.top {
    padding-block-start: var(
      --war-drawer-safe-top,
      env(safe-area-inset-top, 0px)
    );
  }
  .panel.bottom {
    padding-block-end: var(
      --war-drawer-safe-bottom,
      env(safe-area-inset-bottom, 0px)
    );
  }
  .panel.left {
    border-radius: 0 var(--war-drawer-radius, 0) var(--war-drawer-radius, 0) 0;
  }
  .panel.right {
    border-radius: var(--war-drawer-radius, 0) 0 0 var(--war-drawer-radius, 0);
  }
  .panel.top {
    border-radius: 0 0 var(--war-drawer-radius, 0) var(--war-drawer-radius, 0);
  }
  .panel.bottom {
    border-radius: var(--war-drawer-radius, 0) var(--war-drawer-radius, 0) 0 0;
  }
  .panel.top,
  .panel.bottom {
    left: 0;
    right: 0;
  }
  .panel.left {
    left: 0;
    transform: translateX(calc(-1 * var(--war-drawer-distance, 100%)));
    --war-drawer-shadow-offset: 8px 0;
  }
  .panel.right {
    right: 0;
    transform: translateX(var(--war-drawer-distance, 100%));
    --war-drawer-shadow-offset: -8px 0;
  }
  .panel.top {
    top: 0;
    transform: translateY(calc(-1 * var(--war-drawer-distance, 100%)));
    --war-drawer-shadow-offset: 0 8px;
  }
  .panel.bottom {
    bottom: 0;
    transform: translateY(var(--war-drawer-distance, 100%));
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
    transition-duration: var(
      --war-drawer-exit-duration,
      var(--war-drawer-duration, 220ms)
    );
    transition-timing-function: var(
      --war-drawer-exit-easing,
      var(--war-drawer-easing, ease)
    );
  }
  :host([animation='fade']) .root:not([data-visible]) .panel {
    transform: none;
    opacity: 0;
  }
  :host([animation='scale']) .root:not([data-visible]) .panel {
    transform: scale(0.9);
    opacity: 0;
  }
  :host([animation='slide-fade']) .root:not([data-visible]) .panel {
    opacity: 0;
  }
  :host([data-state='opening']) .panel,
  :host([data-state='closing']) .panel {
    will-change: transform, opacity;
  }
  :host([data-covered]) .panel.right {
    translate: calc(-1 * var(--war-drawer-stack-offset, 2rem)) 0;
  }
  :host([data-covered]) .panel.left {
    translate: var(--war-drawer-stack-offset, 2rem) 0;
  }
  :host([data-covered]) .panel.bottom {
    translate: 0 calc(-1 * var(--war-drawer-stack-offset, 2rem));
  }
  :host([data-covered]) .panel.top {
    translate: 0 var(--war-drawer-stack-offset, 2rem);
  }
  :host([content-behavior='reveal'][mode='persistent']) .panel {
    transform: none;
    box-shadow: none;
    transition: none;
  }
  :host([stagger]) .body ::slotted(*) {
    opacity: 0;
    translate: 0 0.5rem;
    transition:
      opacity 200ms,
      translate 200ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(*) {
    opacity: 1;
    translate: none;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(2)) {
    transition-delay: 80ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(3)) {
    transition-delay: 160ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(n + 4)) {
    transition-delay: 240ms;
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
