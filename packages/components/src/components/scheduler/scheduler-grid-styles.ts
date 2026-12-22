import { css } from 'lit';

/** The time grid and the look of events. */
export const schedulerGridStyles = css`
  .scroller {
    max-block-size: var(--war-scheduler-height, 36rem);
    overflow: auto;
    overscroll-behavior: contain;
  }
  .time-grid {
    --gutter: 4rem;
    --slot-height: var(--war-scheduler-slot-height, 1.75rem);
    min-inline-size: calc(
      var(--gutter) + var(--cols) * var(--war-scheduler-column-min, 5.5rem)
    );
  }
  .row {
    display: grid;
    grid-template-columns: var(--gutter) repeat(var(--cols), minmax(0, 1fr));
  }
  .head {
    position: sticky;
    inset-block-start: 0;
    z-index: 3;
    background: var(--war-color-surface);
    border-block-end: 1px solid var(--war-color-border);
  }
  .corner,
  .time-label {
    position: sticky;
    inset-inline-start: 0;
    z-index: 2;
    background: var(--war-color-surface);
    padding-inline: 0.25rem;
    text-align: end;
    color: var(--war-color-on-surface-subtle);
    font-size: 0.75rem;
  }
  .time-label span,
  .event .time {
    unicode-bidi: plaintext;
  }
  .column-head {
    padding-block: 0.375rem;
    text-align: center;
    font-weight: 600;
    border-inline-start: 1px solid var(--war-color-border-subtle);
  }
  .column-head.today {
    color: var(--war-color-primary);
    box-shadow: inset 0 -3px var(--war-color-primary);
  }
  .all-day {
    min-block-size: calc(var(--lanes) * 1.5rem + 0.5rem);
    border-block-start: 1px solid var(--war-color-border-subtle);
  }
  .all-day-cell {
    position: relative;
    border-inline-start: 1px solid var(--war-color-border-subtle);
  }
  .slots {
    position: relative;
  }
  .slots .row {
    block-size: var(--slot-height);
  }
  .slots .row.hour {
    border-block-start: 1px solid var(--war-color-border);
  }
  .slot {
    border-inline-start: 1px solid var(--war-color-border-subtle);
    border-block-start: 1px solid var(--war-color-border-subtle);
    cursor: pointer;
  }
  .hour .slot {
    border-block-start: 0;
  }
  .slot.off {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 6%,
      transparent
    );
  }
  .slot.blocked,
  .slot.skipped {
    background: repeating-linear-gradient(
      45deg,
      color-mix(in srgb, var(--war-color-on-surface) 16%, transparent) 0 4px,
      transparent 4px 8px
    );
    cursor: not-allowed;
  }
  [role='gridcell'][aria-selected='true'] {
    background: var(--war-color-primary-container);
  }
  .event {
    --event-color: var(--war-color-primary);
    display: flex;
    flex-wrap: wrap;
    align-content: start;
    column-gap: 0.375rem;
    min-inline-size: 0;
    padding: 0 0.25rem;
    border: 0;
    border-inline-start: 3px solid var(--event-color);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: color-mix(
      in srgb,
      var(--event-color) 22%,
      var(--war-color-surface)
    );
    color: var(--war-color-on-surface);
    text-align: start;
    font-size: 0.75rem;
    line-height: 1.35;
    overflow: hidden;
  }
  .event .title {
    max-inline-size: 100%;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .timed {
    position: absolute;
    z-index: 1;
    box-shadow: 0 0 0 1px var(--war-color-surface);
  }
  .bar {
    position: absolute;
    z-index: 1;
    inset-block-start: calc(var(--lane) * 1.5rem + 0.25rem);
    inset-inline-start: 1px;
    block-size: 1.35rem;
    inline-size: calc(var(--span) * 100% + var(--span) * 1px - 3px);
    flex-wrap: nowrap;
    white-space: nowrap;
  }
  .bar.before {
    border-inline-start-style: dashed;
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  .bar.after {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .event[data-editable] {
    cursor: grab;
  }
  .grip {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 0.5rem;
    cursor: ns-resize;
    touch-action: none;
  }
  .bar .grip {
    inset-block: 0;
    inset-inline: auto 0;
    inline-size: 0.5rem;
    block-size: auto;
    cursor: ew-resize;
  }
  .now {
    position: absolute;
    z-index: 1;
    border-block-start: 2px solid var(--war-color-primary);
    pointer-events: none;
  }
  @media (forced-colors: active) {
    .event {
      border: 1px solid CanvasText;
      border-inline-start-width: 3px;
    }
    [role='gridcell'][aria-selected='true'] {
      outline: 2px solid Highlight;
    }
  }
`;
