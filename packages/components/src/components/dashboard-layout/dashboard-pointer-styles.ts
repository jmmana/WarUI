import { css } from 'lit';

/** The drop preview and the column guides, needed only once panels can be edited. */
export const styles = css`
  .tile[data-dragging],
  .tile[data-resizing] {
    transition: none;
    z-index: 3;
    opacity: var(--war-dash-drag-opacity, 0.9);
  }
  .tile[data-selected]:not(:focus-within) {
    outline: var(--war-dash-border-width, 1px) solid
      var(--war-dash-focus-color);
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
  :host([data-hide-locked-grips]) .grip:disabled {
    display: none;
  }
  .grip:hover {
    color: var(--war-dash-handle-color-hover);
  }
  .grip[aria-pressed='true'] {
    background: var(--war-dash-placeholder-bg);
  }
  .handle:hover {
    color: var(--war-dash-handle-color-hover);
  }
  .handle[data-edge*='n'] {
    inset-block: 0 auto;
  }
  .handle[data-edge*='n']::after {
    inset-block: 2px auto;
    border-block: var(--war-dash-handle-stroke, 2px) solid currentcolor;
    border-block-end: 0;
  }
  .handle[data-edge*='w'] {
    inset-inline: 0 auto;
  }
  .handle[data-edge*='w']::after {
    inset-inline: 2px auto;
    border-inline: var(--war-dash-handle-stroke, 2px) solid currentcolor;
    border-inline-end: 0;
  }
  .handle[data-edge='e'],
  .handle[data-edge='w'] {
    inset-block-end: calc(50% - var(--war-dash-handle-hit-size) / 2);
    cursor: ew-resize;
  }
  .handle[data-edge='n'],
  .handle[data-edge='s'] {
    inset-inline-end: calc(50% - var(--war-dash-handle-hit-size) / 2);
    cursor: ns-resize;
  }
  .handle[data-edge='e']::after,
  .handle[data-edge='w']::after {
    border-block: 0;
  }
  .handle[data-edge='n']::after,
  .handle[data-edge='s']::after {
    border-inline: 0;
  }
  .handle[data-edge='ne'],
  .handle[data-edge='sw'] {
    cursor: nesw-resize;
  }
  .handle[data-edge='ne']:dir(rtl),
  .handle[data-edge='sw']:dir(rtl),
  .handle[data-edge='nw'] {
    cursor: nwse-resize;
  }
  .handle[data-edge='nw']:dir(rtl) {
    cursor: nesw-resize;
  }
  .handle:not([data-edge]):dir(rtl) {
    cursor: nesw-resize;
  }
  .placeholder {
    position: absolute;
    box-sizing: border-box;
    inset-inline-start: var(--_x, 0);
    inset-block-start: var(--_y, 0);
    inline-size: var(--_w, 0);
    block-size: var(--_h, 0);
    background: var(--war-dash-placeholder-bg);
    outline: 2px dashed var(--war-dash-placeholder-outline);
    border-radius: var(
      --war-dash-radius-placeholder,
      var(--war-dash-radius-tile)
    );
    opacity: var(--war-dash-placeholder-opacity);
    animation: var(--war-dash-placeholder-animation);
    pointer-events: none;
  }
  .placeholder[data-invalid] {
    background: var(--war-dash-placeholder-invalid-bg);
    /* Not by colour alone. */
    outline-style: dotted;
    background-image: repeating-linear-gradient(
      45deg,
      transparent 0 6px,
      var(--war-dash-placeholder-invalid-bg) 6px 12px
    );
    outline-color: var(--war-dash-placeholder-invalid-outline);
  }
  .guides {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .guides i {
    position: absolute;
    inset-block: 0;
    inset-inline-start: var(--_x, 0);
    inline-size: var(--_w, 0);
    background: var(
      --war-dash-guide-bg,
      color-mix(in srgb, var(--_accent) 8%, transparent)
    );
  }
  @keyframes war-dash-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .placeholder {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .placeholder {
      outline-color: Highlight;
    }
    .grip[aria-pressed='true'] {
      outline: 2px solid Highlight;
    }
  }
`;
