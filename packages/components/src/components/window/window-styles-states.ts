import { css } from 'lit';

/** Styles (states) for WarWindow. */
export const WINDOW_STATES_STYLES = css`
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
