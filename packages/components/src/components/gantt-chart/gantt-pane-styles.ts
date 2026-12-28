/** The splitter, column handles and the scrollbar of the split view. */
import { css } from 'lit';

export const paneStyles = css`
  .grip-col {
    position: absolute;
    inset-block: 8px;
    inset-inline-end: 0;
    inline-size: 6px;
    border-inline-end: 2px solid var(--war-color-border);
    cursor: col-resize;
    touch-action: none;
  }
  .grip-col:hover {
    background: color-mix(in srgb, var(--war-color-primary) 40%, transparent);
  }
  /* As tall as its rows; maxHeight shrinks it and the rows scroll. */
  :host([data-height='auto']) .root {
    flex: 0 1 auto;
  }
  :host([data-height='auto']) .frame {
    flex: 0 1 var(--war-gantt-content);
  }
  :host([data-vbar]) .frame {
    overflow: hidden;
  }
  /* Over the rows, under headers, their handles and bars: those keep a press. */
  .splitter {
    flex: none;
    position: relative;
    z-index: 1;
    inline-size: 1px;
    background: var(--war-color-border);
    cursor: col-resize;
    touch-action: none;
  }
  .splitter.fixed {
    cursor: auto;
  }
  .splitter:not(.fixed)::after {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline: -12px;
  }
  .splitter:hover:not(.fixed)::after {
    background: color-mix(in srgb, var(--war-color-primary) 20%, transparent);
  }
  .splitter:focus-visible {
    outline: 3px solid var(--war-color-primary);
    outline-offset: -1px;
  }
  .ghost {
    position: absolute;
    inset-block: 0;
    z-index: 8;
    border-inline-start: 2px dashed var(--war-color-primary);
    pointer-events: none;
  }
  :host([data-vbar]) .split > .grid-pane {
    overflow: hidden;
  }
  :host([data-vbar]) .split .grid-scroll {
    inline-size: 100%;
    overflow: auto;
    scrollbar-width: auto;
  }
  /* The timeline still scrolls; its own vertical bar is pushed out of view. */
  :host([data-vbar]) .split > .timeline-pane {
    margin-inline-end: calc(-1 * var(--war-gantt-vbar, 0px));
  }
`;
