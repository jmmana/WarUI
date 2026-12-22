import { css } from 'lit';

/** Buttons and fields of the find bar, the problem list and the popups. */
export const codeEditorControlStyles = css`
  input,
  button {
    font: inherit;
    color: inherit;
  }
  input {
    box-sizing: border-box;
    min-inline-size: 0;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
  }
  button {
    min-block-size: 1.75rem;
    min-inline-size: 1.75rem;
    padding: 0.125rem 0.5rem;
    border: 1px solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
    cursor: pointer;
  }
  button:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  button[aria-pressed='true'] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
    border-color: var(--war-color-primary);
  }
  input:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 1px;
  }
`;
