import { css } from 'lit';

/** Styles for the panel group of the bar chart. */
export const panelStyles = css`
  .myp-panel {
    display: flex;
    flex-direction: column;
    gap: var(--war-myp-gap);
    flex: 1 1 0;
  }

  .myp-cell[data-range-state='start'],
  .myp-cell[data-range-state='end'],
  .myp-cell[data-range-state='single'] {
    border-color: var(--war-myp-accent);
    outline: 2px solid var(--war-myp-accent);
    outline-offset: -2px;
    font-weight: 600;
  }

  .myp-cell[data-range-state='in-range'] {
    border-color: var(--war-myp-accent);
    background: var(--war-color-surface-variant, var(--war-myp-surface));
  }

  .myp-cell[data-range-preview='true'] {
    border-style: dashed;
    border-color: var(--war-myp-accent);
  }

  .myp-cell[data-reverse-hint='true'] {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .myp-range-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.85em;
  }

  .myp-span-indicator[data-limit-state='under-min'],
  .myp-span-indicator[data-limit-state='over-max'] {
    color: var(--war-myp-danger);
    font-weight: 600;
  }

  .myp-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }

  .myp-preset-btn {
    font-size: 0.85em;
    padding: 0.2rem 0.5rem;
    min-block-size: 1.75rem;
    min-inline-size: auto;
  }

  .myp-preset-btn[aria-pressed='true'] {
    border-color: var(--war-myp-accent);
    font-weight: 600;
  }

  .myp-range-inputs {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .myp-range-input {
    font: inherit;
    color: var(--war-myp-text);
    background: var(--war-myp-surface);
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    padding: 0.25rem 0.4rem;
    inline-size: 6.5rem;
  }

  .myp-range-input[aria-invalid='true'] {
    border-color: var(--war-myp-danger);
  }

  .myp-grid[data-drag='true'] {
    user-select: none;
    touch-action: none;
  }

  .myp-chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    flex: 1 1 auto;
    min-block-size: var(--war-myp-target);
    padding-block: 0.2rem;
  }

  .myp-chips[data-fixed-height='true'] {
    flex-wrap: nowrap;
    overflow: hidden;
  }

  .myp-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.1rem 0.45rem;
    border-radius: var(--war-myp-radius);
    border: 1px solid var(--war-myp-border);
    background: var(--war-myp-surface);
    font-size: 0.85em;
    white-space: nowrap;
  }

  .myp-chip[data-variant='filled'] {
    border-color: var(--war-myp-accent);
    font-weight: 600;
  }

`;
