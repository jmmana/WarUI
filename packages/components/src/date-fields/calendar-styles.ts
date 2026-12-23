import { css } from 'lit';

/** The month grids of the date and date range pickers. */
export const calendarStyles = css`
  [part='header'] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-space-xs, 0.25rem);
  }
  :host(:dir(rtl)) [part='header'] svg {
    transform: scaleX(-1);
  }
  [part='header'] div {
    display: flex;
    gap: var(--war-space-xs, 0.25rem);
  }
  select {
    min-block-size: 2.25rem;
    padding-inline: var(--war-space-xs, 0.25rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    text-transform: capitalize;
  }
  .months {
    display: flex;
    gap: var(--war-space-md, 1rem);
  }
  table {
    border-collapse: separate;
    border-spacing: 0 2px;
  }
  caption {
    padding-block: var(--war-space-xs, 0.25rem);
    font-weight: 600;
  }
  caption::first-letter {
    text-transform: uppercase;
  }
  th {
    inline-size: 2.5rem;
    font-size: var(--war-font-size-sm, 0.875rem);
    font-weight: 500;
    opacity: 0.75;
    text-transform: capitalize;
  }
  td {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    padding: 0;
    border-radius: var(--war-radius-md, 0.375rem);
    text-align: center;
    cursor: pointer;
    user-select: none;
  }
  td:hover:not([aria-disabled='true'], [aria-selected='true'], :empty) {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  td:empty {
    cursor: default;
  }
  td[aria-current='date'] {
    box-shadow: inset 0 0 0 1px currentColor;
  }
  td[data-mark='inside'] {
    border-radius: 0;
    background: color-mix(in srgb, var(--war-color-primary) 18%, transparent);
  }
  td[aria-selected='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  td[aria-disabled='true'] {
    cursor: default;
    opacity: 0.35;
    text-decoration: line-through;
  }
  @media (forced-colors: active) {
    td[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
    }
    td[data-mark='inside'] {
      border-block: 2px solid Highlight;
    }
  }
`;

/** The quick ranges beside the calendar and the guidance under it. */
export const asideStyles = css`
  .layout {
    display: flex;
    gap: var(--war-space-md, 1rem);
  }
  [part='presets'] {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
    padding-inline-end: var(--war-space-sm, 0.5rem);
    border-inline-end: 1px solid var(--war-color-border);
  }
  [part='preset'] {
    text-align: start;
  }
  [part='preset'][aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .status {
    margin: var(--war-space-xs, 0.25rem) 0 0;
    max-inline-size: 18rem;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .status:empty {
    margin: 0;
  }
  @media (max-width: 40rem) {
    .layout {
      flex-direction: column;
      gap: var(--war-space-xs, 0.25rem);
    }
    [part='presets'] {
      flex-direction: row;
      flex-wrap: wrap;
      max-inline-size: 18rem;
      padding: 0;
      border: 0;
    }
    [part='preset'] {
      border: 1px solid var(--war-color-border);
    }
  }
`;
