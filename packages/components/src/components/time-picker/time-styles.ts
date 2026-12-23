import { css } from 'lit';

export const timeStyles = css`
  dialog {
    min-inline-size: 15rem;
  }
  .spinners {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs, 0.25rem);
  }
  .spinner {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  [part='spinbutton'] {
    min-inline-size: 2.75rem;
    padding: var(--war-space-xs, 0.25rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    text-align: center;
    font-size: 1.25rem;
    font-variant-numeric: tabular-nums;
  }
  dialog svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
  }
  .spinner button {
    border: 0;
    border-radius: var(--war-radius-md, 0.375rem);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  [part='listbox'] {
    max-block-size: 12rem;
    overflow: auto;
    margin-block-start: var(--war-space-sm, 0.5rem);
    padding: 2px;
    border-block: 1px solid var(--war-color-border);
  }
  [part='option'] {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border-radius: var(--war-radius-md, 0.375rem);
    text-align: center;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  [part='option']:hover {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  [part='option'][aria-selected='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part='footer'] button {
    border-radius: var(--war-radius-md, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
`;
