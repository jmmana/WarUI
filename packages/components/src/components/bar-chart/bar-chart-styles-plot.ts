/** Plot, axes, bars and motion styles of `war-bar-chart`. */
import { css } from 'lit';

export const plotStyles = css`
  :host {
    display: block;
    position: relative;
    min-width: 0;
    font-size: 0.75rem;
  }
  :host([hidden]) {
    display: none;
  }
  svg {
    display: block;
    overflow: visible;
    direction: ltr;
  }
  text {
    unicode-bidi: plaintext;
    fill: var(--war-color-on-surface);
  }
  .grid-line {
    stroke: var(--war-color-border-subtle);
  }
  @media print {
    :host(:not([data-paginate])) {
      break-inside: avoid;
    }
  }
  :host([data-morphing]) .bar,
  :host([data-morphing]) .overlays {
    opacity: 0;
  }
  .bar[data-hit] {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
  }
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :host([data-touch-scrub]) svg {
    touch-action: none;
  }
  .axis {
    stroke: var(--war-barchart-axis-line-color, var(--war-color-border));
  }
  .axis-break {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
    pointer-events: none;
  }
  @media (forced-colors: active) {
    .axis-break {
      stroke: CanvasText;
    }
  }
  .value-tick,
  .category-tick {
    fill: var(--war-barchart-axis-label-color, var(--war-color-on-surface));
    font-size: var(--war-barchart-axis-label-size, inherit);
  }
  .axis-title {
    fill: var(--war-barchart-axis-title-color, var(--war-color-on-surface));
    font-weight: 600;
  }
  .level-label text {
    fill: var(--war-barchart-axis-label-color, var(--war-color-on-surface));
  }
  .category-tick.active {
    font-weight: 700;
  }
  .category-tick.faded {
    opacity: 0.75;
  }
  .interactive {
    cursor: pointer;
  }
  .interactive:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
  }
  .label.interactive {
    cursor: pointer;
  }
  .label.emphasis text {
    font-weight: 700;
  }
  .bar {
    transform-box: view-box;
    transition: var(--war-bar-update, opacity 150ms);
    animation: var(--war-bar-motion, war-bar-in 300ms ease-out);
  }
  .bar:focus-visible {
    outline: none;
    stroke: var(--war-color-focus-ring);
    stroke-width: 3;
  }
  .bar.dim {
    opacity: var(--war-barchart-dim-opacity, 0.55);
  }
  .bar.selected {
    stroke: var(--war-bar-selected-stroke, var(--war-color-on-surface));
    stroke-width: 2;
  }
  .pattern-ink {
    fill: var(--war-color-surface);
    opacity: 0.45;
  }
  svg {
    background: var(--war-barchart-background, transparent);
  }
  th button {
    display: inline;
    font-weight: 600;
  }
  .table-toggle {
    margin-top: 0.5rem;
    text-decoration: underline;
  }
  .inside {
    fill: var(--war-color-surface);
  }
  @keyframes war-bar-in {
    from {
      opacity: 0;
    }
  }
  @keyframes war-grow-y {
    from {
      transform: scaleY(0);
    }
  }
  @keyframes war-grow-x {
    from {
      transform: scaleX(0);
    }
  }
  @keyframes war-slide-y {
    from {
      transform: translateY(2rem);
      opacity: 0;
    }
  }
  @keyframes war-slide-x {
    from {
      transform: translateX(-2rem);
      opacity: 0;
    }
  }
  .stripe {
    fill: var(--war-color-border-subtle);
    fill-opacity: 0.35;
  }
  .minor-grid {
    opacity: 0.5;
  }
  .zero-line {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
  }
  .stat-line {
    stroke-dasharray: 4 3;
    pointer-events: none;
  }
  .reference-hit {
    stroke: transparent;
    stroke-width: 10;
  }
  .reference.draggable {
    cursor: ns-resize;
    touch-action: none;
  }
  .annotation.draggable {
    cursor: move;
    touch-action: none;
  }
  .annotation.passive {
    pointer-events: none;
  }
  .annotation-text,
  .offscreen {
    fill: var(--war-color-on-surface);
    font-size: 12px;
  }
  .callout-box {
    fill: var(--war-color-surface);
  }
  .leader,
  .shape {
    stroke-width: 1.5;
  }
  .bar.outlier {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
  }
  .handle {
    cursor: ns-resize;
    touch-action: none;
  }
  .handle.sideways {
    cursor: ew-resize;
  }
  .handle-hit {
    fill: transparent;
  }
  .handle-mark {
    fill: var(--war-bar-handle-color, var(--war-color-on-surface));
    opacity: 0.6;
  }
  .handle:hover .handle-mark,
  .handle.active .handle-mark {
    opacity: 1;
  }
  .ghost {
    stroke: var(--war-color-on-surface);
    stroke-dasharray: 3 2;
    stroke-width: 2;
    pointer-events: none;
  }
  .drag-value {
    fill: var(--war-color-on-surface);
    font-weight: 600;
    pointer-events: none;
  }
  .insertion {
    fill: var(--war-color-primary);
    fill-opacity: 0.15;
    pointer-events: none;
  }
  .category-tick.movable {
    cursor: grab;
    touch-action: none;
  }
  .category-tick.picked {
    font-weight: 700;
    text-decoration: underline;
  }
`;
