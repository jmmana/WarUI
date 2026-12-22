import { css } from 'lit';

export const ganttStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    block-size: var(--war-gantt-height, 420px);
    min-block-size: 160px;
    min-inline-size: 0;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 8px);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font-size: var(--war-gantt-font-size, 0.8125rem);
    overflow: hidden;
  }
  .frame {
    position: relative;
    flex: 1;
    min-block-size: 0;
    display: flex;
  }
  .scroller {
    flex: 1;
    overflow: auto;
    overscroll-behavior: contain;
  }
  .canvas {
    position: relative;
  }
  .head,
  .row {
    display: flex;
    inline-size: max-content;
  }
  .head {
    position: sticky;
    inset-block-start: 0;
    z-index: 4;
    block-size: 48px;
    background: var(--war-color-surface);
    border-block-end: 1px solid var(--war-color-border);
    font-weight: 600;
  }
  .row {
    position: absolute;
    inset-inline-start: 0;
    block-size: var(--row);
  }
  .table {
    position: sticky;
    inset-inline-start: 0;
    z-index: 3;
    display: flex;
    flex: none;
    inline-size: var(--table);
    overflow: hidden;
    background: var(--war-color-surface);
    border-inline-end: 1px solid var(--war-color-border);
  }
  .cell {
    flex: none;
    display: flex;
    align-items: center;
    gap: 2px;
    padding-inline: 8px;
    overflow: hidden;
    white-space: nowrap;
  }
  .row .cell {
    border-block-end: 1px solid
      color-mix(in srgb, var(--war-color-border) 55%, transparent);
  }
  .cell:focus-visible {
    outline-offset: -2px;
  }
  .text {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .name {
    padding-inline-start: calc(4px + var(--level, 0) * 16px);
  }
  .row[aria-expanded] .name {
    font-weight: 600;
  }
  .row[aria-selected='true'] .table,
  .row[aria-selected='true'] .lane {
    background: color-mix(in srgb, var(--war-color-primary) 10%, transparent);
  }
  .row[aria-selected='true'] .table {
    background: color-mix(
      in srgb,
      var(--war-color-primary) 10%,
      var(--war-color-surface)
    );
  }
  .twisty {
    flex: none;
    inline-size: 18px;
    block-size: 100%;
    display: grid;
    place-content: center;
  }
  .twisty[data-toggle] {
    cursor: pointer;
  }
  .twisty[data-toggle]::before {
    content: '';
    border-block: 4px solid transparent;
    border-inline-start: 6px solid currentColor;
    transition: rotate 120ms;
  }
  :host(:dir(rtl)) .twisty[data-toggle]::before {
    rotate: 0deg;
  }
  .twisty.open::before {
    rotate: 90deg;
  }
  :host(:dir(rtl)) .twisty.open::before {
    rotate: -90deg;
  }
  .lane {
    position: relative;
    flex: none;
  }
  .lane:focus-visible {
    outline-offset: -2px;
  }
  .scale {
    position: relative;
    flex: none;
    overflow: hidden;
  }
  .tier {
    position: relative;
    block-size: 24px;
  }
  .tick {
    position: absolute;
    inset-block: 0;
    overflow: hidden;
    border-inline-start: 1px solid var(--war-color-border);
    padding-inline-start: 4px;
    line-height: 24px;
    white-space: nowrap;
    font-weight: 400;
  }
  .upper .tick {
    overflow: visible;
    font-weight: 600;
  }
  .upper .tick span {
    position: sticky;
    inset-inline-start: calc(var(--table) + 4px);
  }
  .backdrop {
    position: absolute;
    inset-block-start: 48px;
    overflow: hidden;
    pointer-events: none;
  }
  .backdrop i {
    position: absolute;
    inset-block: 0;
  }
  .off {
    background: var(
      --war-gantt-off-background,
      color-mix(in srgb, var(--war-color-on-surface) 6%, transparent)
    );
  }
  .line {
    border-inline-start: 1px solid
      color-mix(in srgb, var(--war-color-border) 55%, transparent);
  }
  .today {
    border-inline-start: 2px solid
      var(--war-gantt-today-color, var(--war-color-danger));
  }
  .body {
    position: relative;
  }
  .divider {
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--table) - 4px);
    inline-size: 8px;
    z-index: 5;
    cursor: col-resize;
    touch-action: none;
  }
  .divider:hover,
  .divider:focus-visible {
    background: color-mix(in srgb, var(--war-color-primary) 40%, transparent);
  }
  .empty,
  .failed {
    padding: 16px;
    text-align: center;
  }
  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
