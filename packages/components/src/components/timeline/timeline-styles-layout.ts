import { css } from 'lit';

/** Styles (layout) for WarTimeline. */
export const TIMELINE_LAYOUT_STYLES = css`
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
`;
