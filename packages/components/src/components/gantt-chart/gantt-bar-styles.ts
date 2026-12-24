import { css } from 'lit';

export const ganttBarStyles = css`
  .bar {
    --bar: var(--own, var(--war-gantt-bar-color, var(--war-color-primary)));
    position: absolute;
    inset-block-start: calc(var(--row) / 2 - 9px);
    block-size: 18px;
    z-index: 1;
    border-radius: var(--war-radius-sm, 4px);
    background: color-mix(in srgb, var(--bar) 35%, var(--war-color-surface));
    box-shadow: inset 0 0 0 1px var(--bar);
  }
  .bar:focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 2px;
  }
  .bar[data-drag='move'] {
    cursor: grab;
    touch-action: none;
  }
  .bar.dragging {
    cursor: grabbing;
    opacity: 0.85;
    outline: 1px dashed var(--war-color-on-surface);
  }
  .done {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: var(--bar);
    pointer-events: none;
  }
  .bar.summary {
    --bar: var(
      --own,
      var(--war-gantt-summary-color, var(--war-color-on-surface))
    );
    inset-block-start: calc(var(--row) / 2 - 7px);
    block-size: 9px;
    border-radius: 2px;
  }
  .summary::before,
  .summary::after {
    content: '';
    position: absolute;
    inset-block-start: 100%;
    border-block-start: 5px solid var(--bar);
    border-inline: 4px solid transparent;
  }
  .summary::before {
    inset-inline-start: 0;
  }
  .summary::after {
    inset-inline-end: 0;
  }
  .bar.milestone {
    background: none;
    box-shadow: none;
  }
  .diamond {
    position: absolute;
    inset-block-start: 2px;
    inset-inline-start: -7px;
    inline-size: 14px;
    block-size: 14px;
    rotate: 45deg;
    background: var(--bar);
    pointer-events: none;
  }
  .milestone[data-drag]::after {
    content: '';
    position: absolute;
    inset: 0 -10px;
  }
  .bar.critical.fill,
  .bar.critical.both {
    --bar: var(--war-gantt-critical-color, var(--war-color-danger));
  }
  .bar.critical.outline,
  .bar.critical.both {
    outline: 2px solid var(--war-gantt-critical-color, var(--war-color-danger));
    outline-offset: 1px;
  }
  .milestone.critical {
    outline: none;
  }
  /* A second sign besides colour. */
  .bar.critical:not(.milestone) {
    border: 3px double var(--war-color-on-surface);
  }
  .critical-stripes .bar.critical:not(.milestone) {
    border: 0;
  }
  .critical.outline .diamond,
  .critical.both .diamond {
    outline: 2px solid var(--war-color-on-surface);
  }
  /* Stripes, so that colour is not the only sign. */
  .mark {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: repeating-linear-gradient(
      45deg,
      transparent 0 4px,
      color-mix(in srgb, var(--war-color-on-surface) 45%, transparent) 4px 6px
    );
  }
  .milestone .mark {
    inset: 5px -4px;
    inset-inline-end: auto;
    inline-size: 8px;
  }
  .bar.origin {
    opacity: 0.35;
    pointer-events: none;
  }
  .bar.narrow > .grip {
    display: none;
  }
  .after {
    position: absolute;
    inset-block-start: 0;
    line-height: var(--row);
    white-space: nowrap;
    pointer-events: none;
    z-index: 1;
  }
  .after small {
    opacity: 0.75;
    margin-inline-start: 6px;
  }
  .grip,
  .knob,
  .dot {
    position: absolute;
    display: block;
  }
  .grip {
    inset-block: 0;
    inline-size: 7px;
    cursor: ew-resize;
    touch-action: none;
  }
  .grip.start {
    inset-inline-start: 0;
  }
  .grip.end {
    inset-inline-end: 0;
  }
  .knob {
    inset-block-end: -5px;
    margin-inline-start: -5px;
    border-inline: 5px solid transparent;
    border-block-end: 7px solid var(--war-color-on-surface);
    cursor: col-resize;
    touch-action: none;
  }
  .dot {
    inset-block-start: 4px;
    inline-size: 10px;
    block-size: 10px;
    border-radius: 50%;
    border: 2px solid var(--bar);
    background: var(--war-color-surface);
    cursor: crosshair;
    touch-action: none;
  }
  .dot.start {
    inset-inline-start: -13px;
  }
  .dot.end {
    inset-inline-end: -13px;
  }
  .milestone .dot.start {
    inset-inline-start: -20px;
  }
  .milestone .dot.end {
    inset-inline-end: -20px;
  }
  .grip,
  .knob,
  .dot {
    opacity: 0;
  }
  .dot.always,
  .bar:hover > i,
  .lane:focus .bar > i,
  .dragging > i {
    opacity: 1;
  }
  @media (pointer: coarse) {
    .grip {
      inline-size: 14px;
    }
    .bar > i {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host .root:not(.animate) * {
      transition: none !important;
    }
  }
  /* System colours, so that no state disappears in forced colors. */
  @media (forced-colors: active) {
    .bar,
    .done,
    .diamond,
    .mark {
      forced-color-adjust: none;
    }
    .bar {
      --bar: CanvasText;
      background: Canvas;
      border: 1px solid CanvasText;
      box-shadow: none;
    }
    .done,
    .bar.summary {
      background: Highlight;
    }
    .diamond {
      background: CanvasText;
    }
    .bar.critical .diamond {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
    .bar.milestone {
      background: none;
      border: 0;
    }
    .bar.critical:not(.milestone) {
      border: 4px double CanvasText;
    }
    .bar:focus-visible,
    .bar.dragging {
      outline-color: Highlight;
    }
    .dot {
      background: Canvas;
      border-color: CanvasText;
    }
    .knob {
      border-block-end-color: CanvasText;
    }
  }
`;
