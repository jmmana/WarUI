import { css } from 'lit';

/** Styles for the controls group of the bar chart. */
export const controlsStyles = css`
  .myp-chip[data-variant='soft'] {
    background: var(--war-color-surface-variant, var(--war-myp-surface));
  }

  .myp-chip-remove {
    all: unset;
    cursor: pointer;
    padding-inline: 0.15rem;
    font-weight: 700;
  }

  .myp-chip-remove:focus-visible {
    outline: 2px solid var(--war-myp-accent);
  }

  .myp-overflow-badge {
    font-size: 0.85em;
    font-weight: 600;
    padding: 0.1rem 0.4rem;
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
  }

  .myp-summary {
    flex: 1 1 auto;
    padding-block: 0.35rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .myp-cell[data-limit-disabled='true'] {
    opacity: 0.55;
    border-style: dotted;
    cursor: not-allowed;
  }

  .myp-cell[data-locked='true'] {
    border-style: double;
  }

  .myp-cell-check {
    font-size: 0.75em;
    font-weight: 700;
  }

  .myp-bulk-bar,
  .myp-shortcuts-bar,
  .myp-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
  }

  .myp-counter {
    font-size: 0.85em;
    font-weight: 600;
  }

  .myp-year-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    font-size: 0.8em;
  }

  .myp-year-badge-btn {
    font-size: 0.8em;
    padding: 0.1rem 0.4rem;
    min-block-size: 1.5rem;
    min-inline-size: auto;
  }

  .myp-cell[data-today='true'] {
    border-width: 2px;
    border-style: solid;
    border-color: var(--war-myp-accent);
  }

  .myp-cell[data-adjacent='true'] {
    opacity: 0.55;
    border-style: dashed;
  }

  .myp-cell[data-partial='true'] {
    border-style: dotted;
  }

  .myp-cell-placeholder {
    visibility: hidden;
    pointer-events: none;
    min-block-size: var(--war-myp-target);
  }

  .myp-grid[data-cols='1'] {
    --war-myp-cols: 1;
  }

  .myp-grid[data-cols='5'] {
    --war-myp-cols: 5;
  }

  .myp-header-selects {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .myp-year-select {
    font: inherit;
    color: var(--war-myp-text);
    background: var(--war-myp-surface);
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    padding: 0.2rem 0.4rem;
    min-block-size: var(--war-myp-target);
  }

  .myp-nav-group {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
  }

  .myp-nav-btn[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .myp-today-btn {
    font: inherit;
    color: var(--war-myp-text);
    background: var(--war-myp-surface);
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    padding: 0.25rem 0.6rem;
    min-block-size: var(--war-myp-target);
    cursor: pointer;
  }

  .myp-today-btn[disabled],
  .myp-today-btn[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .myp-year-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-block-size: 16rem;
    overflow-y: auto;
    scroll-snap-type: y proximity;
  }

  .myp-year-list[data-mode='paged'] {
    scroll-snap-type: x mandatory;
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
  }

  .myp-year-list[data-mode='paged'][data-orientation='vertical'] {
    scroll-snap-type: y mandatory;
    flex-direction: column;
    overflow-x: hidden;
    overflow-y: auto;
  }

  .myp-year-block {
    scroll-snap-align: start;
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .myp-year-sticky {
    position: sticky;
    top: 0;
    background: var(--war-myp-surface);
    font-weight: 600;
    padding-block: 0.2rem;
    z-index: 1;
  }

  .myp-end-marker {
    font-size: 0.8em;
    opacity: 0.7;
    text-align: center;
    padding-block: 0.25rem;
  }

`;
