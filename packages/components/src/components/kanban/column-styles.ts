import { css } from 'lit';

/** Resize handles, pinned columns, snapping and the collapse animation. */
export const columnOptionStyles = css`
  .war-kanban-resizer {
    position: absolute;
    z-index: 3;
    inset-block: 0;
    inset-inline-end: -4px;
    inline-size: 8px;
    cursor: col-resize;
    touch-action: none;
  }
  .war-kanban-resizer:hover,
  .war-kanban-resizer:focus-visible {
    background: color-mix(in srgb, var(--war-color-primary) 45%, transparent);
  }
  .war-kanban-column[data-pinned] {
    position: sticky;
    z-index: 3;
  }
  .war-kanban-column[data-pinned='start'] {
    inset-inline-start: var(--_kanban-pin-offset, 0px);
  }
  .war-kanban-column[data-pinned='end'] {
    inset-inline-end: var(--_kanban-pin-offset, 0px);
  }
  [data-scrolled-inline] .war-kanban-column[data-pinned] {
    box-shadow: 0 0 8px var(--war-color-border);
  }
  :host([snap-to-columns]) .war-kanban-shell > .war-kanban {
    scroll-snap-type: inline mandatory;
    /* The padding of the board, so a snapped column sits where the first one does. */
    scroll-padding-inline: 4px;
  }
  :host([snap-to-columns]) .war-kanban-column {
    scroll-snap-align: start;
  }
  .war-kanban-column[data-collapsible] {
    transition:
      flex-basis 0.2s ease,
      inline-size 0.2s ease;
  }
  @media (prefers-reduced-motion: reduce) {
    .war-kanban-column[data-collapsible] {
      transition: none;
    }
  }
`;
