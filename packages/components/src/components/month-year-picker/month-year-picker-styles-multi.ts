import { css } from 'lit';

/** Styles for the multi group of the bar chart. */
export const multiStyles = css`
  .myp-multi-panels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: var(--war-myp-gap);
  }

  .myp-cell[data-state='out-of-range'] {
    opacity: 0.45;
    border-style: dotted;
  }

  .myp-cell[data-state='blackout'] {
    opacity: 0.55;
    text-decoration: line-through;
    border-style: dashed;
  }

  .myp-cell[data-state='read-only'] {
    border-style: double;
    cursor: default;
  }

  .myp-cell[data-state='invalid-selected'] {
    border-width: 2px;
    border-style: dashed;
    text-decoration: underline wavy;
  }

  .myp-cell-state-cue {
    font-size: 0.75em;
    margin-inline-start: 0.2rem;
  }

  .myp-reason-tooltip {
    font-size: 0.8em;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    background: var(--war-myp-surface);
  }

  .myp-availability-error {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.35rem 0.5rem;
    border: 1px dashed var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    font-size: 0.85em;
  }

  .myp-grid[aria-busy='true'] .myp-cell {
    opacity: 0.5;
    cursor: wait;
  }

  @media (forced-colors: active) {
    .myp-cell[data-state='blackout'] {
      text-decoration: line-through;
      border-style: dashed;
    }

    .myp-cell[data-state='read-only'] {
      border-style: double;
    }

    .myp-cell[data-state='out-of-range'] {
      border-style: dotted;
    }

    .myp-cell:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }
  }
`;
