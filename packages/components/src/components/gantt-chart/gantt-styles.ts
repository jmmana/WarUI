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
  .root:focus {
    outline: none;
  }
  .root {
    flex: 1;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
  }
  .frame {
    position: relative;
    flex: 1;
    min-block-size: 0;
    display: flex;
  }
  .grid-pane {
    flex: 1;
    min-inline-size: 0;
    overflow: scroll hidden;
  }
  .split > .grid-pane {
    flex: 0 0 var(--table);
  }
  .grid-scroll {
    block-size: 100%;
    inline-size: max-content;
    min-inline-size: 100%;
    overflow: hidden auto;
    overscroll-behavior: contain;
  }
  /* The timeline shows the only vertical scrollbar of a split chart. */
  .split .grid-scroll {
    scrollbar-width: none;
  }
  .timeline-pane {
    flex: 1;
    min-inline-size: 0;
    overflow: scroll auto;
    overscroll-behavior: contain;
  }
  .splitter {
    flex: none;
    position: relative;
    z-index: 5;
    inline-size: 1px;
    background: var(--war-color-border);
    cursor: col-resize;
    touch-action: none;
  }
  .splitter::after {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline: -4px;
  }
  .splitter:hover::after,
  .splitter:focus-visible::after {
    background: color-mix(in srgb, var(--war-color-primary) 40%, transparent);
  }
  .canvas {
    position: relative;
  }
  .head,
  .row {
    display: flex;
    inline-size: max-content;
  }
  .toolbar {
    flex: none;
    display: flex;
    align-items: center;
    gap: 4px;
    block-size: 45px;
    padding-inline: 6px;
    overflow: auto hidden;
    white-space: nowrap;
    border-block-end: 1px solid var(--war-color-border);
  }
  .head .cell {
    position: relative;
  }
  .rename {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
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
  .row[aria-selected='true'] {
    background: color-mix(in srgb, var(--war-color-primary) 10%, transparent);
  }
  .row[aria-selected='true'] .name::after {
    content: '\\2713';
    margin-inline-start: auto;
    font-weight: 700;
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
  :dir(rtl) .twisty[data-toggle]::before {
    rotate: 0deg;
  }
  .twisty.open::before {
    rotate: 90deg;
  }
  :dir(rtl) .twisty.open::before {
    rotate: -90deg;
  }
  .lane {
    overflow: clip;
    position: relative;
    flex: none;
  }
  .lane:focus-visible {
    outline-offset: -2px;
  }
  .scale {
    position: relative;
    flex: none;
    overflow: clip;
  }
  .tier {
    position: relative;
    block-size: 24px;
  }
  .tick {
    position: absolute;
    inset-block: 0;
    overflow: clip;
    border-inline-start: 1px solid var(--war-color-border);
    padding-inline-start: 4px;
    line-height: 24px;
    white-space: nowrap;
    font-weight: 400;
  }
  .upper .tick {
    font-weight: 600;
  }
  .upper .tick span {
    position: sticky;
    inset-inline-start: 4px;
  }
  .backdrop {
    position: absolute;
    inset-block-start: 0;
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
  @media (forced-colors: active) {
    .today {
      border-color: Highlight;
    }
    .row[aria-selected='true'] .cell {
      border-block: 2px solid Highlight;
    }
    .cell:focus-visible,
    .lane:focus-visible {
      outline-color: Highlight;
    }
  }
`;
