import { css } from 'lit';

export const dashboardStyles = css`
  :host {
    display: block;
    position: relative;
    --war-dash-gap-column: 8px;
    --war-dash-gap-row: 8px;
    --war-dash-tile-bg: var(--_surface);
    --war-dash-tile-border: var(--_border);
    --war-dash-tile-shadow: none;
    --war-dash-radius-tile: var(--_radius);
    --war-dash-header-bg: transparent;
    --war-dash-header-height: calc(2rem * var(--war-dash-density-scale, 1));
    --war-dash-tile-padding: calc(0.5rem * var(--war-dash-density-scale, 1));
    --war-dash-density-scale: 1;
    --war-dash-title-color: var(--_text);
    --war-dash-handle-size: 0.75rem;
    --war-dash-handle-hit-size: 1.5rem;
    --war-dash-handle-color: var(--_border);
    --war-dash-handle-color-hover: var(--_accent);
    --war-dash-placeholder-bg: color-mix(
      in srgb,
      var(--_accent) 20%,
      transparent
    );
    --war-dash-placeholder-outline: var(--_accent);
    --war-dash-placeholder-invalid-bg: color-mix(
      in srgb,
      var(--_text) 15%,
      transparent
    );
    --war-dash-placeholder-invalid-outline: var(--_text);
    --war-dash-focus-color: var(--_accent);
    --war-dash-focus-width: 2px;
    --war-dash-focus-offset: 2px;
    --war-dash-focus-style: solid;
    --war-dash-duration-reflow: 200ms;
    --war-dash-duration-settle: 120ms;
    --war-dash-easing: cubic-bezier(0.2, 0, 0, 1);
    --war-dash-border-width-strong: 2px;
    /* Not laid out by this: read back to resolve the gap tokens to pixels. */
    column-gap: var(--war-dash-gap-column);
    row-gap: var(--war-dash-gap-row);
    /* Only carries the outer padding: without a float it shapes nothing. */
    shape-margin: var(--war-dash-padding-outer);
    /* The end of this transition says a page changed one of them. */
    transition:
      column-gap 1ms,
      row-gap 1ms,
      shape-margin 1ms;
  }
  :host([density='compact']),
  :host([data-war-density='compact']) {
    --war-dash-density-scale: 0.75;
    --war-dash-tile-padding: 0.25rem;
    --war-dash-header-height: 1.5rem;
  }
  :host([density='spacious']),
  :host([data-war-density='spacious']) {
    --war-dash-density-scale: 1.25;
    --war-dash-tile-padding: 0.75rem;
    --war-dash-header-height: 2.5rem;
  }
  :host([data-war-theme='high-contrast']) {
    --war-dash-tile-border: currentcolor;
    --war-dash-tile-shadow: none;
  }
  .grid {
    position: relative;
    inline-size: 100%;
    container-type: inline-size;
  }
  .tile {
    position: absolute;
    box-sizing: border-box;
    /* Physical on purpose: the geometry is already mirrored in right-to-left. */
    left: var(--_x, 0);
    inset-block-start: var(--_y, 0);
    inline-size: var(--_w, 0);
    block-size: var(--_h, 0);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--war-dash-tile-bg);
    border: 1px solid var(--war-dash-tile-border);
    border-radius: var(--war-dash-radius-tile);
    box-shadow: var(--war-dash-tile-shadow);
    transform: translate(var(--_dx, 0), var(--_dy, 0));
    transition:
      left var(--war-dash-duration-reflow) var(--war-dash-easing),
      inset-block-start var(--war-dash-duration-reflow) var(--war-dash-easing),
      inline-size var(--war-dash-duration-reflow) var(--war-dash-easing),
      block-size var(--war-dash-duration-reflow) var(--war-dash-easing);
    container-type: inline-size;
  }
  .tile[data-dragging],
  .tile[data-resizing] {
    transition: none;
    z-index: 3;
    opacity: 0.9;
  }
  .tile[data-selected] {
    outline: 1px solid var(--war-dash-focus-color);
  }
  .tile[data-locked] .handle {
    display: none;
  }
  .tile:hover,
  .tile:focus-within {
    border-color: var(--war-dash-tile-border-hover, var(--war-dash-tile-border));
  }
  .tile:focus-within {
    z-index: 1;
    outline: var(--war-dash-focus-width) var(--war-dash-focus-style)
      var(--war-dash-focus-color);
    outline-offset: var(--war-dash-focus-offset);
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    min-block-size: var(--war-dash-header-height);
    padding-inline: var(--war-dash-header-padding-inline-start, 0.5rem)
      var(--war-dash-header-padding-inline-end, 0.25rem);
    background: var(--war-dash-header-bg);
    font: var(--war-dash-title-font);
    border-radius: var(
        --war-dash-radius-header,
        calc(var(--war-dash-radius-tile) - 1px)
      )
      var(--war-dash-radius-header, calc(var(--war-dash-radius-tile) - 1px)) 0 0;
    color: var(--war-dash-title-color);
    border-block-end: 1px solid
      var(--war-dash-divider, var(--war-dash-tile-border));
  }
  .tile[data-no-border] {
    border-color: transparent;
  }
  .tile[data-flat] {
    box-shadow: none;
  }
  .tile[data-no-background] {
    background: transparent;
  }
  .body.overflow-hidden {
    overflow: hidden;
  }
  .body.overflow-visible {
    overflow: visible;
  }
  .body.overflow-auto {
    overflow: auto;
  }
  .subtitle {
    font-size: 0.75em;
    opacity: 0.7;
  }
  .overflow {
    position: relative;
  }
  .action {
    cursor: pointer;
  }
  .title {
    flex: 1;
    font-weight: var(--war-dash-title-weight, 600);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grip {
    cursor: grab;
    touch-action: none;
    min-inline-size: var(--war-dash-handle-hit-size);
    min-block-size: var(--war-dash-handle-hit-size);
    color: var(--war-dash-handle-color);
    visibility: var(--war-dash-handle-visibility);
  }
  @media (pointer: coarse) {
    :host([editable]) {
      --war-dash-handle-hit-size: 2.75rem;
    }
  }
  .grip:hover {
    color: var(--war-dash-handle-color-hover);
  }
  .grip[aria-pressed='true'] {
    background: var(--war-dash-placeholder-bg);
  }
  :host(:not([editable])) .grip,
  :host(:not([editable])) .handle {
    display: none;
  }
  :host([handle-visibility='hover']) .tile:not(:hover):not(:focus-within) .grip,
  :host([handle-visibility='hover'])
    .tile:not(:hover):not(:focus-within)
    .handle {
    opacity: 0;
  }
  :host([handle-visibility='focus']) .tile:not(:focus-within) .grip,
  :host([handle-visibility='focus']) .tile:not(:focus-within) .handle {
    opacity: 0;
  }
  :host([handle-visibility='never']) .handle {
    display: none;
  }
  .body {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    padding: var(--war-dash-tile-padding);
  }
  .handle {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    inline-size: max(1.5rem, var(--war-dash-handle-hit-size));
    block-size: max(1.5rem, var(--war-dash-handle-hit-size));
    min-inline-size: 0;
    min-block-size: 0;
    border-radius: var(--war-dash-radius-handle);
    visibility: var(--war-dash-handle-visibility);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: nwse-resize;
    touch-action: none;
    color: var(--war-dash-handle-color);
  }
  .handle::after {
    content: '';
    position: absolute;
    inset-block-end: 2px;
    inset-inline-end: 2px;
    inline-size: var(--war-dash-handle-size);
    block-size: var(--war-dash-handle-size);
    border-inline-end: 2px solid currentcolor;
    border-block-end: 2px solid currentcolor;
  }
  .handle:hover {
    color: var(--war-dash-handle-color-hover);
  }
  .guides {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .guides i {
    position: absolute;
    inset-block: 0;
    left: var(--_x, 0);
    inline-size: var(--_w, 0);
    background: var(
      --war-dash-guide-bg,
      color-mix(in srgb, var(--_accent) 8%, transparent)
    );
  }
  .grid[data-unstyled] .tile {
    background: none;
    border: 0;
    box-shadow: none;
  }
  .lock {
    font-size: 0.75em;
    border: 1px solid var(--war-dash-locked-border, var(--war-dash-tile-border));
    border-radius: var(--war-dash-radius-tile);
    padding-inline: 0.25rem;
  }
  .hidden-menu {
    margin-block-start: 0.5rem;
  }
  .grid[data-stacked] .handle {
    display: none;
  }
  @media (prefers-contrast: more) {
    .tile {
      border-width: var(--war-dash-border-width-strong);
    }
  }
  @media (forced-colors: active) {
    .tile {
      border-color: CanvasText;
    }
  }
`;
