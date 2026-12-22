import { css } from 'lit';

/** The closed field: label, inputs, the popup button and the message. */
export const fieldStyles = css`
  :host {
    display: inline-block;
    max-inline-size: 100%;
    text-align: start;
  }
  :host([hidden]) {
    display: none;
  }
  .label {
    display: block;
    margin-block-end: var(--war-space-xs, 0.25rem);
  }
  [part='control'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    padding-inline-end: var(--war-space-xs, 0.25rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
  }
  input {
    flex: 1 1 8rem;
    inline-size: 8rem;
    min-inline-size: 0;
    min-block-size: 2.5rem;
    padding-inline: var(--war-space-sm, 0.5rem);
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: max(1rem, var(--war-font-size-md, 1rem));
  }
  input::placeholder {
    color: inherit;
    opacity: 0.65;
  }
  button {
    display: inline-grid;
    place-items: center;
    min-inline-size: 2rem;
    min-block-size: 2rem;
    padding: 0;
    border: 0;
    border-radius: var(--war-radius-md, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  button:disabled {
    cursor: default;
    opacity: 0.4;
  }
  svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
  }
  :host([disabled]) [part='control'],
  .is-disabled [part='control'] {
    opacity: 0.55;
  }
  .is-invalid [part='control'] {
    border-color: var(--war-color-danger, #b42318);
  }
  [part='message'] {
    margin: var(--war-space-xs, 0.25rem) 0 0;
    color: var(--war-color-danger, #b42318);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='message'] button {
    display: inline;
    text-decoration: underline;
  }
`;
