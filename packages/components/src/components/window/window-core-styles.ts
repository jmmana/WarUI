import { css } from 'lit';

export const windowCoreStyles = css`
  :host {
    position: fixed;
    display: none;
    flex-direction: column;
    min-inline-size: 0;
    background: transparent;
    color: var(--war-window-color, var(--war-color-on-surface));
    border: var(--war-window-border-width, 1px) solid
      var(
        --war-window-border-color,
        color-mix(in srgb, var(--war-color-on-surface) 25%, transparent)
      );
    border-radius: var(--war-window-radius, 8px);
    box-shadow: var(
      --war-window-shadow,
      0 6px 20px
        color-mix(in srgb, var(--war-color-on-surface) 18%, transparent)
    );
  }
  :host([data-shown]) {
    display: flex;
  }
  :host([boundary='parent']) {
    position: absolute;
  }
  :host([data-active]) {
    box-shadow: var(
      --war-window-shadow-active,
      0 12px 32px
        color-mix(in srgb, var(--war-color-on-surface) 30%, transparent)
    );
  }
  :host([data-window-state='maximized']),
  :host([data-window-state='fullscreen']),
  :host([data-sheet]) {
    border-radius: 0;
  }
  :host([data-window-state='minimized']),
  :host([data-tab-hidden]) {
    display: none;
  }
  :host([data-animating]) {
    transition:
      left var(--war-window-duration, 180ms) ease,
      top var(--war-window-duration, 180ms) ease;
  }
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
  .frame {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-block-size: 0;
    border-radius: inherit;
    background: color-mix(
      in srgb,
      var(--war-window-background, var(--war-color-surface))
        var(--war-window-opacity, 100%),
      transparent
    );
    backdrop-filter: blur(var(--war-window-blur, 0));
  }
  header {
    display: flex;
    align-items: center;
    gap: var(--war-space-2, 8px);
    padding: var(--war-window-header-padding, 4px 8px);
    background: var(
      --war-window-header-background,
      color-mix(in srgb, var(--war-color-on-surface) 7%, transparent)
    );
    border-radius: inherit;
    border-end-start-radius: 0;
    border-end-end-radius: 0;
    user-select: none;
    touch-action: none;
    cursor: move;
  }
  :host([no-drag]) header {
    cursor: default;
    touch-action: auto;
  }
  :host(:not([data-active])) header {
    background: var(--war-window-header-background-inactive, transparent);
  }
  :host(:not([data-active])) .titles {
    font-style: var(--war-window-inactive-font-style, italic);
  }
  .titles {
    flex: 1;
    min-inline-size: 0;
  }
  .heading,
  .subtitle {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .heading {
    font-weight: 600;
  }
  .subtitle {
    font-size: 0.85em;
    opacity: 0.8;
  }
  :host(:not([data-active])) .heading {
    font-weight: 400;
  }
  button {
    display: inline-grid;
    place-items: center;
    min-inline-size: var(--war-window-target, 28px);
    min-block-size: var(--war-window-target, 28px);
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button:hover {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 12%,
      transparent
    );
  }
  .body {
    position: relative;
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    padding: var(--war-window-padding, 12px);
  }
  footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--war-space-2, 8px);
    padding: var(--war-window-footer-padding, 8px 12px);
    border-block-start: 1px solid
      color-mix(in srgb, var(--war-color-on-surface) 15%, transparent);
  }
  footer:not(.filled) {
    display: none;
  }
  .status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 12px;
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
  .hint {
    padding: 4px 12px;
    font-size: 0.85em;
  }
  .actions {
    display: flex;
    max-inline-size: 45%;
    overflow-x: auto;
    flex-shrink: 1;
  }
  :host([data-flash]) header {
    outline: 3px solid var(--war-color-focus-ring);
    outline-offset: -3px;
  }
  :host([collapsed]) :is(.body, footer, .tabs) {
    display: none;
  }
  :host([data-sheet]) {
    position: fixed;
    z-index: 9000 !important;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-animating]) {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    :host {
      border: 2px solid CanvasText;
    }
  }
`;
