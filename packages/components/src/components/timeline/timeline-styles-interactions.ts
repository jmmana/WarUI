import { css } from 'lit';

/** Styles (interactions) for WarTimeline. */
export const TIMELINE_INTERACTIONS_STYLES = css`
  [part~='meta'] dt {
    display: inline;
    opacity: 0.75;
    margin-inline-end: 0.25em;
  }
  progress {
    inline-size: 100%;
    accent-color: var(--_accent);
  }
  [part~='actions'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin-block-start: 0.25rem;
  }
  a {
    color: var(--war-color-primary);
  }

  /* Horizontal, even spacing */
  :host([orientation='horizontal']) ol.even {
    display: flex;
    gap: 0;
  }
  :host([orientation='horizontal']) ol.even > li {
    flex: 0 0 var(--war-timeline-item-width, 12rem);
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto var(--_marker) auto;
    padding: 0 var(--_gap) 0 0;
    align-content: start;
  }
  :host([orientation='horizontal']) ol.even [part~='opposite'] {
    grid-area: 1 / 1;
    text-align: start;
  }
  :host([orientation='horizontal']) ol.even [part~='rail'] {
    grid-area: 2 / 1;
    flex-direction: row;
  }
  :host([orientation='horizontal']) ol.even [part~='body'] {
    grid-area: 3 / 1;
    margin-block-start: 0.5rem;
  }
  :host([orientation='horizontal']) ol.even [part~='marker'] {
    margin: 0;
  }
  :host([orientation='horizontal']) ol.even [part~='connector'] {
    inline-size: auto;
    block-size: var(--war-timeline-line-width, 2px);
    margin: 0 calc(-1 * var(--_gap)) 0 0;
  }

  /* Proportional placement along a time axis */
  ol.scaled {
    position: relative;
  }
  ol.scaled > li {
    display: block;
    position: absolute;
    padding: 0;
  }
  ol.scaled [part~='event'] {
    block-size: 100%;
    overflow: hidden;
    padding: 0.125rem 0.375rem;
    white-space: nowrap;
    touch-action: none;
    position: relative;
  }
  [part~='baseline'] {
    position: absolute;
    block-size: 4px;
    inset-block-end: -5px;
    background: var(--_line);
    z-index: 1;
  }
  [part~='window'] {
    position: absolute;
    inset-block: 0;
    background: color-mix(in srgb, var(--_accent) 18%, transparent);
    pointer-events: none;
  }
  [part~='bar'] {
    position: absolute;
    inset-inline-start: 0;
    inset-block-end: 0;
    block-size: 3px;
    background: var(--_accent);
  }
  [part~='handle'] {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 8px;
    cursor: ew-resize;
    background: var(--_line);
  }
  [part~='axis'] {
    position: relative;
    block-size: 1.5rem;
    border-block-end: 1px solid var(--_line);
    font-size: 0.75em;
    white-space: nowrap;
  }
  [part~='tick'] {
    position: absolute;
    border-inline-start: 1px solid var(--_line);
    padding-inline-start: 2px;
    block-size: 100%;
  }
  [part~='band'] {
    position: absolute;
    inset-block: 0;
    background: color-mix(
      in srgb,
      var(--_color, var(--war-color-warning)) 18%,
      transparent
    );
    font-size: 0.75em;
    pointer-events: none;
  }
  [part~='now'] {
    position: absolute;
    inset-block: 0;
    inline-size: 2px;
    background: var(--war-color-danger);
    z-index: 2;
    pointer-events: none;
  }
  [part~='now-row'] {
    color: var(--war-color-danger);
    border-block-start: 2px solid var(--war-color-danger);
    font-size: 0.8em;
    margin-block-end: var(--_gap);
  }
  [part~='links'] {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
    overflow: visible;
    fill: none;
    stroke: var(--_line);
    stroke-width: 2;
  }
  [part~='links'] [data-critical] {
    stroke: var(--war-color-danger);
  }
  [part~='overview'] {
    position: relative;
    block-size: 2rem;
    border: 1px solid var(--_line);
    margin-block-start: 0.5rem;
    cursor: pointer;
  }
  [part~='overview'] span {
    position: absolute;
    inset-block: 25%;
    min-inline-size: 3px;
    background: var(--_accent);
  }
  [part~='lens'] {
    position: absolute;
    inset-block: 0;
    border: 2px solid var(--war-color-focus-ring);
  }
  [part~='popover'],
  [part~='panel'] {
    border: 1px solid var(--_line);
    border-radius: 0.5rem;
    background: var(--war-color-surface);
    padding: 0.5rem 0.75rem;
    margin-block-start: 0.5rem;
  }
  [part~='popover'] {
    position: absolute;
    z-index: 5;
    margin: 0;
    max-inline-size: 18rem;
    box-shadow: 0 4px 12px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  .with-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(10rem, 16rem);
    gap: 0.75rem;
  }
  :host([data-narrow]) .with-panel {
    grid-template-columns: minmax(0, 1fr);
  }
  :host([data-narrow]) [part~='item'] {
    grid-template-columns: var(--_marker) minmax(0, 1fr);
  }
  :host([data-narrow]) [part~='opposite'] {
    grid-area: 1 / 2;
    text-align: start;
  }
  :host([data-narrow]) [part~='rail'] {
    grid-area: 1 / 1 / span 2;
  }
  :host([data-narrow]) [part~='body'] {
    grid-area: 2 / 2;
  }
  :host([pattern='feed']) [part~='item'] {
    grid-template-columns: var(--_marker) minmax(0, 1fr);
  }
  :host([pattern='feed']) [part~='opposite'] {
    display: none;
  }
  :host([pattern='feed']) [part~='rail'] {
    grid-column: 1;
  }
  :host([pattern='feed']) [part~='body'] {
    grid-column: 2;
  }
  table {
    border-collapse: collapse;
    inline-size: 100%;
    font-size: 0.9em;
  }
  th,
  td {
    border: 1px solid var(--_line);
    padding: 0.25rem 0.5rem;
    text-align: start;
  }
  [part~='state'] {
    padding: 1.5rem;
    text-align: center;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .animate [part~='item'] {
    transition:
      inset var(--war-timeline-duration, 300ms),
      inline-size var(--war-timeline-duration, 300ms);
  }
`;
