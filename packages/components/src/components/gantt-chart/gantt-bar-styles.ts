import { css } from 'lit';

export const ganttBarStyles = css`
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    padding: 6px;
    border-block-end: 1px solid var(--war-color-border);
  }
  button,
  select {
    min-block-size: 32px;
    min-inline-size: 32px;
    padding-inline: 10px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    border-color: var(--war-color-primary);
    background: color-mix(
      in srgb,
      var(--war-color-primary) 14%,
      var(--war-color-surface)
    );
  }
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
  .bar[data-drag='move'] {
    cursor: grab;
    touch-action: none;
  }
  .bar.dragging {
    cursor: grabbing;
    opacity: 0.85;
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
  .bar.critical {
    --bar: var(--war-gantt-critical-color, var(--war-color-danger));
    box-shadow: inset 0 0 0 2px var(--war-color-on-surface);
  }
  .milestone.critical {
    box-shadow: none;
  }
  .critical .diamond {
    outline: 2px solid var(--war-color-on-surface);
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
    * {
      transition: none !important;
    }
  }
  @media (forced-colors: active) {
    .bar,
    .done,
    .diamond {
      forced-color-adjust: none;
    }
  }
`;
