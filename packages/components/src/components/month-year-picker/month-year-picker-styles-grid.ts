import { css } from 'lit';

/** Styles for the grid group of the bar chart. */
export const gridStyles = css`
  :host {
    display: inline-block;
    position: relative;
    --war-myp-surface: var(--_surface);
    --war-myp-text: var(--_text);
    --war-myp-border: var(--_border);
    --war-myp-accent: var(--_accent);
    --war-myp-radius: var(--_radius);
    --war-myp-gap: var(--_gap);
    --war-myp-target: var(--_target);
    --war-myp-danger: var(--war-color-danger, var(--_accent));
    --war-myp-cols: 4;
  }

  .myp-root {
    display: inline-flex;
    flex-direction: column;
    gap: var(--war-myp-gap);
    position: relative;
    min-inline-size: 14rem;
  }

  .myp-control {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: var(--war-myp-surface);
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    padding-inline: 0.5rem;
    min-block-size: var(--war-myp-target);
  }

  .myp-control[data-invalid='true'] {
    border-color: var(--war-myp-danger);
  }

  .myp-input {
    all: unset;
    flex: 1 1 auto;
    min-inline-size: 8rem;
    min-block-size: var(--war-myp-target);
    color: var(--war-myp-text);
    font: inherit;
    cursor: pointer;
  }

  .myp-input[data-editable='true'] {
    cursor: text;
  }

  .myp-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 1.75rem;
    min-inline-size: 1.75rem;
    padding: 0 0.35rem;
    border: 1px solid transparent;
    border-radius: var(--war-myp-radius);
    background: transparent;
    color: var(--war-myp-text);
    cursor: pointer;
  }

  .myp-icon-btn:hover:not(:disabled) {
    border-color: var(--war-myp-border);
  }

  .myp-icon-btn:focus-visible,
  .myp-cell:focus-visible,
  .myp-header-btn:focus-visible,
  .myp-mode-btn:focus-visible,
  .myp-nav-btn:focus-visible {
    outline: 2px solid var(--war-myp-accent);
    outline-offset: 1px;
  }

  .myp-popup {
    position: absolute;
    inset-block-start: calc(100% + 0.25rem);
    inset-inline-start: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    gap: var(--war-myp-gap);
    padding: 0.75rem;
    min-inline-size: 17rem;
    background: var(--war-myp-surface);
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    box-shadow: var(--war-shadow-md, 0 4px 16px var(--war-myp-border));
  }

  .myp-popup[data-inline='true'] {
    position: static;
    box-shadow: none;
  }

  .myp-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.25rem;
  }

  .myp-header-title {
    flex: 1 1 auto;
    text-align: center;
    font-weight: 600;
    padding: 0.25rem 0.5rem;
  }

  .myp-header-btn {
    flex: 1 1 auto;
    font-weight: 600;
    text-align: center;
    border-color: transparent;
  }

  .myp-header-btn:hover:not(:disabled) {
    border-color: var(--war-myp-border);
  }

  .myp-nav-btn {
    min-inline-size: var(--war-myp-target);
    min-block-size: var(--war-myp-target);
  }

  .myp-switcher {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.25rem;
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
  }

  .myp-mode-btn {
    flex: 1 1 auto;
    font-size: 0.85em;
    padding: 0.25rem 0.5rem;
    min-block-size: 1.75rem;
    min-inline-size: auto;
    border-color: transparent;
  }

  .myp-mode-btn[aria-pressed='true'] {
    border-color: var(--war-myp-accent);
    font-weight: 600;
  }

  .myp-grid {
    display: grid;
    grid-template-columns: repeat(var(--war-myp-cols), minmax(0, 1fr));
    gap: 0.35rem;
  }

  .myp-grid[data-cols='2'] {
    --war-myp-cols: 2;
  }

  .myp-grid[data-cols='3'] {
    --war-myp-cols: 3;
  }

  .myp-grid[data-cols='4'] {
    --war-myp-cols: 4;
  }

  .myp-grid[data-cols='6'] {
    --war-myp-cols: 6;
  }

  .myp-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.15rem;
    padding: 0.45rem 0.35rem;
    min-block-size: var(--war-myp-target);
    border: 1px solid var(--war-myp-border);
    border-radius: var(--war-myp-radius);
    background: var(--war-myp-surface);
    color: var(--war-myp-text);
    cursor: pointer;
    text-align: center;
  }

  .myp-cell[aria-selected='true'] {
    border-color: var(--war-myp-accent);
    outline: 2px solid var(--war-myp-accent);
    outline-offset: -2px;
    font-weight: 600;
  }

  .myp-cell[aria-disabled='true'] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .myp-cell-hint {
    font-size: 0.75em;
    opacity: 0.75;
  }

  .myp-error {
    font-size: 0.85em;
    color: var(--war-myp-danger);
  }

  .myp-panels {
    display: flex;
    flex-direction: row;
    gap: var(--war-myp-panel-gap, 0.75rem);
    align-items: flex-start;
  }

`;
