import { css } from 'lit';

export const windowStyles = css`
  :host {
    position: fixed;
    display: none;
    flex-direction: column;
    min-inline-size: 0;
    background: var(--war-window-background, var(--war-color-surface));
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
    background: inherit;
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
  .preview,
  .guide {
    position: fixed;
    pointer-events: none;
    z-index: 1;
  }
  .preview {
    border: 2px dashed var(--war-color-focus-ring);
    background: color-mix(
      in srgb,
      var(--war-color-focus-ring) 12%,
      transparent
    );
  }
  .guide {
    background: var(--war-color-focus-ring);
  }
  .tabs {
    display: flex;
    gap: 2px;
    padding: 2px 8px 0;
    overflow: auto;
  }
  .tabs button {
    flex: none;
    padding-inline: 8px;
    white-space: nowrap;
  }
  .tabs button[aria-selected='true'] {
    border-block-end: 2px solid var(--war-color-focus-ring);
    font-weight: 600;
  }
  .hint {
    padding: 4px 12px;
    font-size: 0.85em;
  }
  :host([data-drop-over]) .body {
    outline: 2px dashed var(--war-color-focus-ring);
    outline-offset: -4px;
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
  .frame {
    background: color-mix(
      in srgb,
      var(--war-window-background, var(--war-color-surface))
        var(--war-window-opacity, 100%),
      transparent
    );
    backdrop-filter: blur(var(--war-window-blur, 0));
  }
  :host {
    background: transparent;
  }
  :host(:not([data-active])) header {
    background: var(--war-window-header-background-inactive, transparent);
  }
  :host(:not([data-active])) .titles {
    font-style: var(--war-window-inactive-font-style, italic);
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
  .body {
    position: relative;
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
  iframe {
    inline-size: 100%;
    block-size: 100%;
    border: 0;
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
  .alt {
    padding: 4px 12px;
    font-size: 0.85em;
  }
  .frame {
    font-family: var(--war-window-font-family, inherit);
    font-size: var(--war-window-font-size, inherit);
    font-variant-numeric: tabular-nums;
  }
  header {
    position: relative;
    color: var(--war-window-header-color, inherit);
    border-block-start: 3px solid var(--war-window-accent, transparent);
  }
  .heading {
    font-weight: var(--war-window-title-weight, 600);
  }
  header button:focus-visible::after {
    content: attr(aria-label);
    position: absolute;
    inset-block-start: 100%;
    inset-inline-end: 4px;
    z-index: 2;
    padding: 2px 8px;
    border: 1px solid;
    border-radius: 4px;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font-size: 0.8em;
    white-space: nowrap;
  }
  :host([theme='light']) {
    color-scheme: light;
    --war-window-background: Canvas;
    --war-window-color: CanvasText;
  }
  :host([theme='dark']) {
    color-scheme: dark;
    --war-window-background: Canvas;
    --war-window-color: CanvasText;
  }
  :host([theme='auto']) {
    color-scheme: light dark;
    --war-window-background: Canvas;
    --war-window-color: CanvasText;
  }
  :host([theme='high-contrast']) {
    --war-window-background: Canvas;
    --war-window-color: CanvasText;
    --war-window-border-color: CanvasText;
    --war-window-border-width: 3px;
    --war-window-header-background: Canvas;
    --war-focus-ring-width: 4px;
  }
  :host([theme='high-contrast'][data-active]) header {
    border-block-end: 4px solid CanvasText;
  }
  :host([size='small']) {
    font-size: 0.85em;
    --war-window-padding: 8px;
  }
  :host([size='large']) {
    font-size: 1.2em;
    --war-window-padding: 18px;
  }
  @media (pointer: coarse) {
    :host {
      --war-window-target: 44px;
      --war-window-grip: 20px;
    }
  }
  :host([motion='reduce']),
  :host([motion='reduce']) * {
    transition: none !important;
  }
  :host([data-narrow]) .subtitle {
    display: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-animating]) {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    :host {
      border-color: CanvasText;
    }
    :host([data-active]) {
      border-color: Highlight;
    }
  }
`;
