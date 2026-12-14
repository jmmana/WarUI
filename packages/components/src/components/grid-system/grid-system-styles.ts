import { css } from 'lit';

export const gridSystemStyles = css`
  :host {
    display: block;
    --war-grid-system-gap: 1rem;
    --war-grid-system-cell-bg: var(--_surface);
    --war-grid-system-cell-border: var(--_border);
    --war-grid-system-cell-radius: var(--_radius);
    --war-grid-system-cell-padding: 0.75rem;
    --war-grid-system-overlay: color-mix(
      in srgb,
      var(--_accent) 15%,
      transparent
    );
    --war-grid-system-focus: var(--_accent);
  }
  .kit {
    color: var(--_text);
  }
  .frame {
    position: relative;
    margin-inline: auto;
    box-sizing: border-box;
  }
  .grid {
    display: grid;
    inline-size: 100%;
    box-sizing: border-box;
  }
  ::slotted(*),
  .cell {
    box-sizing: border-box;
    min-inline-size: 0;
    padding: var(--war-grid-system-cell-padding);
    background: var(--war-grid-system-cell-bg);
    border: 1px solid var(--war-grid-system-cell-border);
    border-radius: var(--war-grid-system-cell-radius);
    overflow-wrap: anywhere;
  }
  ::slotted(*:focus-visible),
  .cell:focus-visible {
    outline: 2px solid var(--war-grid-system-focus);
    outline-offset: 2px;
  }
  :host([overflow='truncate']) ::slotted(*),
  :host([overflow='truncate']) .cell {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([overflow='scroll']) ::slotted(*),
  :host([overflow='scroll']) .cell {
    overflow: auto;
  }
  :host([virtual]) ::slotted(*),
  :host([virtual]) .cell {
    content-visibility: auto;
    contain-intrinsic-size: auto 10rem;
  }
  ::slotted([data-spacer]),
  .cell[data-spacer] {
    background: transparent;
    border-color: transparent;
  }
  ::slotted([data-divider]),
  .cell[data-divider] {
    padding: 0;
    min-block-size: 0;
    background: var(--war-grid-system-cell-border);
    border: 0;
  }
  ::slotted([data-sticky]),
  .cell[data-sticky] {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
  }
  ::slotted([hidden]),
  .cell[hidden] {
    display: none;
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    pointer-events: none;
  }
  .overlay span {
    background: var(--war-grid-system-overlay);
    min-block-size: 100%;
  }
  .badge {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 3;
    padding: 0.1rem 0.4rem;
    font: 0.75rem monospace;
    background: var(--_text);
    color: var(--_surface);
  }
  .cell[data-resizing] {
    outline: 2px dashed var(--war-grid-system-focus);
  }
  .cell[data-dragging] {
    opacity: 0.6;
  }
  .kit[data-density='compact'] {
    --war-grid-system-cell-padding: 0.4rem;
  }
  .kit[data-density='spacious'] {
    --war-grid-system-cell-padding: 1.2rem;
  }
  [data-touch='large'] ::slotted(*),
  [data-touch='large'] .cell {
    min-block-size: 44px;
    min-inline-size: 44px;
  }
  [data-forced='active'] ::slotted(*),
  [data-forced='active'] .cell {
    border: 2px solid CanvasText;
  }
  @media (forced-colors: active) {
    ::slotted(*),
    .cell {
      border: 2px solid CanvasText;
    }
  }
  [part='empty'],
  [part='loading'],
  [part='error'] {
    padding: 1rem;
    text-align: center;
  }
`;
