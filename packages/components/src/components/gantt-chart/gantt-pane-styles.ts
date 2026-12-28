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
    clip-path: inset(0 var(--war-gantt-vbar, 0px) 0 0);
  }
  :host([data-vbar]) .split > .timeline-pane:dir(rtl) {
    clip-path: inset(0 0 0 var(--war-gantt-vbar, 0px));
  }
  .split > .timeline-pane[inert],
  .split > .grid-pane[inert] {
    overflow: hidden;
  }
  .split > .timeline-pane[inert] {
    flex-grow: 0;
    flex-basis: 0;
  }
  .animate .split > .grid-pane {
    transition: flex-basis var(--motion);
  }
  .toggles {
    position: relative;
    z-index: 2;
    inline-size: 0;
  }
  .toggles button {
    position: absolute;
    inset-block-end: 24px;
    inline-size: 24px;
    block-size: 24px;
    padding: 0;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    cursor: pointer;
  }
  .toggles button::before {
    content: '\\2039';
  }
  .toggles .toggle-grid {
    inset-inline-end: 0;
  }
  .toggles .toggle-timeline {
    inset-inline-start: 0;
  }
  .toggles .toggle-timeline::before,
  .toggles [aria-expanded='false']::before {
    content: '\\203a';
  }
  /* Sticky needs the element that scrolls sideways: the inner one. */
  :host([data-frozen]) .split > .grid-pane {
    overflow: hidden;
  }
  :host([data-frozen]) .grid-scroll {
    inline-size: 100%;
    overflow: auto;
  }
  .grid-pane .frozen {
    position: sticky;
    z-index: 2;
    background: var(--war-color-surface);
  }
  :host([data-gutter]) .grid-pane,
  :host([data-gutter]) .timeline-pane {
    overflow-x: scroll;
  }
  :host([data-chain]) .grid-pane,
  :host([data-chain]) .grid-scroll,
  :host([data-chain]) .timeline-pane {
    overscroll-behavior: auto;
  }
  :host([data-tiers]) .tier,
  :host([data-tiers]) .tick {
    block-size: calc((var(--head) - 1px) / var(--tiers));
    line-height: calc((var(--head) - 1px) / var(--tiers));
  }
  /* The two rows of the first drawing give way to the rows asked for. */
  :host([data-tiers]) .scale > div:not(.tiers) {
    display: none;
  }
  :host([data-groups]) .grid-pane .head {
    flex-wrap: wrap;
  }
  :host([data-groups]) .grid-pane .head > * {
    block-size: 50%;
  }
  .groups {
    order: -1;
    display: flex;
    flex-basis: 100%;
  }
  .groups span.frozen {
    position: sticky;
    z-index: 1;
    background: var(--war-color-surface);
  }
  .groups span {
    flex: none;
    overflow: clip;
    padding-inline: 8px;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .cell.wrap .text {
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.5;
  }
  /* Drawn only while a bar or a name is being edited. */
  .rename {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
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
  .bar.origin {
    opacity: 0.35;
    pointer-events: none;
  }
  .dragging > i {
    opacity: 1;
  }
  .milestone[data-drag]::after {
    content: '';
    position: absolute;
    inset: 0 -10px;
  }
  @media (forced-colors: active) {
    .bar.dragging {
      outline-color: Highlight;
    }
  }
`;
