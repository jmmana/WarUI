import { css } from 'lit';

export const monthYearPickerStyles = css`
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
