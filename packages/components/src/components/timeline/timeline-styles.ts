import { css, unsafeCSS } from 'lit';

const forced = (scope: string) => `
  ${scope} [part~='event'] { border: 1px solid CanvasText; background: Canvas; }
  ${scope} [part~='event'][aria-pressed='true'] { outline: 3px solid Highlight; }
  ${scope} [part~='marker'] { background: CanvasText; forced-color-adjust: none; }
  ${scope} [part~='connector'], ${scope} [part~='now'] { background: CanvasText; forced-color-adjust: none; }
`;
const printed = (scope: string) => `
  ${scope} [part~='scroller'] { block-size: auto !important; max-block-size: none !important; overflow: visible !important; }
  ${scope} [part~='toolbar'], ${scope} [part~='overview'], ${scope} [part~='popover'] { display: none !important; }
  ${scope} [part~='item'] { break-inside: avoid; }
`;

export const timelineStyles = css`
  :host {
    display: block;
    position: relative;
    color: var(--war-timeline-color, var(--war-color-on-surface));
    font-family: var(--war-timeline-font-family, var(--war-font-family));
    font-size: calc(1em * var(--war-timeline-font-scale, 1));
    font-variant-numeric: tabular-nums;
    --_accent: var(--war-timeline-accent, var(--war-color-primary));
    --_line: var(
      --war-timeline-line-color,
      color-mix(in srgb, var(--war-color-on-surface) 30%, transparent)
    );
    --_gap: var(--war-timeline-gap, 0.75rem);
    --_marker: var(--war-timeline-marker-size, 0.875rem);
    --_pad: 0.5rem 0.75rem;
  }
  :host([hidden]) {
    display: none;
  }
  :host([data-density='compact']) {
    --_gap: 0.25rem;
    --_pad: 0.125rem 0.5rem;
  }
  :host([data-density='spacious']) {
    --_gap: 1.5rem;
    --_pad: 1rem 1.25rem;
  }
  :host([size='sm']) {
    font-size: 0.8em;
  }
  :host([size='lg']) {
    font-size: 1.15em;
  }
  [part~='toolbar'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin-block-end: 0.5rem;
  }
  button,
  input {
    font: inherit;
  }
  :host([data-touch]) button,
  :host([data-touch]) [part~='event'] {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  [part~='scroller'] {
    overflow: auto;
    position: relative;
  }
  :host([data-pan]) [part~='scroller'] {
    cursor: grab;
  }
  [part~='canvas'] {
    position: relative;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  [part~='lane-title'] {
    font-weight: 700;
    margin-block: var(--_gap) 0.25rem;
  }
  [part~='heading'] {
    position: sticky;
    inset-block-start: 0;
    background: var(--war-color-surface);
    font-weight: 700;
    z-index: 3;
    padding-block: 0.25rem;
  }

  /* Even spacing, vertical: opposite | marker | content */
  [part~='item'] {
    display: grid;
    grid-template-columns: auto var(--_marker) minmax(0, 1fr);
    gap: 0 0.75rem;
    padding-block-end: var(--_gap);
    position: relative;
  }
  [part~='opposite'] {
    grid-column: 1;
    grid-row: 1;
    min-inline-size: var(--war-timeline-opposite-width, 6.5rem);
    text-align: end;
    font-size: 0.85em;
    opacity: 0.85;
  }
  [part~='rail'] {
    grid-column: 2;
    grid-row: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  [part~='marker'] {
    flex: none;
    inline-size: var(--_marker);
    block-size: var(--_marker);
    border-radius: 50%;
    background: var(--_color, var(--_accent));
    color: var(--war-color-on-primary);
    display: grid;
    place-items: center;
    font-size: 0.65em;
    margin-block-start: 0.35em;
  }
  [part~='marker'][data-shape='square'] {
    border-radius: 2px;
  }
  [part~='marker'][data-shape='diamond'] {
    border-radius: 2px;
    transform: rotate(45deg);
  }
  [part~='marker'][data-shape='ring'] {
    background: var(--war-color-surface);
    border: 3px solid var(--_color, var(--_accent));
  }
  [part~='connector'] {
    flex: 1 1 auto;
    inline-size: var(--war-timeline-line-width, 2px);
    background: var(--_line);
    margin-block-end: calc(-1 * var(--_gap));
  }
  :host([connector='dashed']) [part~='connector'] {
    background: repeating-linear-gradient(
      var(--_line) 0 4px,
      transparent 4px 8px
    );
  }
  :host([connector='none']) [part~='connector'] {
    visibility: hidden;
  }
  li:last-child > [part~='rail'] > [part~='connector'] {
    visibility: hidden;
  }
  [part~='body'] {
    grid-column: 3;
    grid-row: 1;
    min-inline-size: 0;
  }
  :host([align='end']) [part~='item'] {
    grid-template-columns: minmax(0, 1fr) var(--_marker) auto;
  }
  :host([align='end']) [part~='opposite'] {
    grid-column: 3;
    text-align: start;
  }
  :host([align='end']) [part~='body'] {
    grid-column: 1;
  }
  :host([align='alternate']) [part~='item'] {
    grid-template-columns: minmax(0, 1fr) var(--_marker) minmax(0, 1fr);
  }
  :host([align='alternate']) li:nth-child(even) > [part~='opposite'] {
    grid-column: 3;
    text-align: start;
  }
  :host([align='alternate']) li:nth-child(even) > [part~='body'] {
    grid-column: 1;
  }
  [part~='event'] {
    display: block;
    inline-size: 100%;
    text-align: start;
    color: inherit;
    background: var(--war-timeline-event-bg, var(--war-color-surface));
    border: 1px solid var(--_line);
    border-inline-start: 3px solid var(--_color, var(--_accent));
    border-radius: var(--war-timeline-radius, 0.5rem);
    padding: var(--_pad);
    cursor: pointer;
    overflow-wrap: anywhere;
    line-height: var(--war-timeline-line-height, 1.4);
  }
  [part~='event']:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: 1px;
  }
  [part~='event'][aria-pressed='true'] {
    background: color-mix(
      in srgb,
      var(--_accent) 16%,
      var(--war-color-surface)
    );
    border-color: var(--_accent);
  }
  [part~='event'][data-state~='conflict'] {
    box-shadow: 0 0 0 2px var(--war-color-danger);
  }
  [part~='event'][data-state~='critical'] {
    border-color: var(--war-color-danger);
    border-width: 2px;
  }
  [part~='event'][data-state~='uncertain'],
  [part~='event'][data-state~='approximate'] {
    border-style: dashed;
  }
  [part~='event'][data-state~='dimmed'] {
    opacity: 0.45;
  }
  :host([data-variant='compact']) [part~='description'],
  :host([data-variant='compact']) [part~='meta'] {
    display: none;
  }
  :host([data-variant='minimal']) [part~='event'] {
    border: 0;
    background: transparent;
    padding: 0;
  }
  :host([data-variant='minimal']) [part~='description'],
  :host([data-variant='minimal']) [part~='meta'] {
    display: none;
  }
  [part~='title'] {
    font-weight: 600;
  }
  [part~='time'],
  [part~='meta'],
  [part~='description'],
  [part~='badge'] {
    font-size: 0.85em;
  }
  [part~='badge'] {
    display: inline-block;
    border: 1px solid currentColor;
    border-radius: 999px;
    padding: 0 0.4em;
    margin-inline-end: 0.25em;
  }
  [part~='meta'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0 0.75rem;
    margin: 0;
  }
  [part~='meta'] dd {
    display: inline;
    margin: 0;
  }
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
  .animate li {
    animation: appear var(--war-timeline-duration, 300ms);
  }
  @keyframes appear {
    from {
      opacity: 0;
      translate: 0 0.5rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) li {
      animation: none !important;
      transition: none !important;
    }
  }
  :host([motion='reduce']) li {
    animation: none !important;
    transition: none !important;
  }
  @media print {
    ${unsafeCSS(printed(''))}
  }
  ${unsafeCSS(printed(':host([print-preview])'))}
  @media (forced-colors: active) {
    ${unsafeCSS(forced(''))}
  }
  ${unsafeCSS(forced(':host([forced-colors])'))}
`;
