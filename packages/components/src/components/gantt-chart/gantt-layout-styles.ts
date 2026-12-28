/** Wrapping, growing rows and the stacked layout. */
import { css } from 'lit';

export const layoutStyles = css`
  :host([data-layout]) {
    position: relative;
    block-size: auto;
    min-block-size: var(--war-gantt-height, 420px);
  }
  .root.reflow .frame {
    flex: 0 0 var(--war-gantt-height, 420px);
    --tier: max(24px, 2em);
  }
  .root.reflow .frame.stacked {
    flex-basis: max(var(--war-gantt-height, 420px), 36em);
    flex-direction: column;
  }
  .root.reflow .frame.stacked > .grid-pane,
  .root.reflow .frame.stacked > .timeline-pane {
    flex: 1 1 0;
    min-block-size: 0;
  }
  .root.reflow .frame.stacked > .grid-pane {
    overflow-x: hidden;
    border-block-end: 1px solid var(--war-color-border);
  }
  .root.reflow .toolbar {
    flex-wrap: wrap;
    block-size: auto;
    min-block-size: 45px;
    padding-block: 4px;
    overflow: visible;
  }
  .root.reflow .toolbar button,
  .root.reflow .toolbar select {
    max-inline-size: 100%;
    white-space: normal;
  }
  .root.reflow .head {
    block-size: var(--head, calc(2 * var(--tier)));
  }
  .root.reflow .head .cell .text {
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.5;
  }
  .root.reflow .tier {
    block-size: var(--tier);
  }
  .root.reflow .tick {
    line-height: var(--tier);
  }
  .probe {
    position: absolute;
    visibility: hidden;
    inline-size: 1em;
    block-size: 1.5em;
  }
  .full-text {
    position: absolute;
    z-index: 10;
    max-inline-size: calc(100% - 8px);
    padding: 4px 8px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  .full-text[hidden] {
    display: none;
  }
`;
