import { css } from 'lit';

export const alertDialogStyles = css`
  :host {
    display: contents;
    --_accent: var(--war-color-primary);
    --_on-accent: var(--war-color-on-primary);
  }
  :host([intent='info']) {
    --_accent: var(--war-color-info);
    --_on-accent: var(--war-color-on-info);
  }
  :host([intent='success']) {
    --_accent: var(--war-color-success);
    --_on-accent: var(--war-color-on-success);
  }
  :host([intent='warning']) {
    --_accent: var(--war-color-warning);
    --_on-accent: var(--war-color-on-warning);
  }
  :host([intent='danger']) {
    --_accent: var(--war-color-danger);
    --_on-accent: var(--war-color-on-danger);
  }
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--war-z-modal, 1000);
    display: grid;
    place-items: center;
    padding: 1rem;
    background: var(--war-color-scrim);
  }
  .panel {
    inline-size: min(28rem, 100%);
    max-block-size: 100%;
    overflow: auto;
    padding: 1.25rem;
    border: 1px solid var(--war-color-border);
    border-block-start: 4px solid var(--_accent);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  :host([elevated]) .panel {
    background: var(--war-color-surface-variant);
  }
  h2,
  p {
    margin: 0 0 0.5rem;
  }
  h2 {
    font-size: 1.125rem;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-block-start: 1rem;
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.5rem;
    padding: 0 1rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button[data-variant='solid'] {
    border-color: var(--_accent);
    background: var(--_accent);
    color: var(--_on-accent);
  }
  button[data-variant='ghost'] {
    border-color: transparent;
  }
  button[aria-disabled='true'] {
    cursor: progress;
    opacity: 0.7;
  }
  .spinner {
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 3s;
    }
  }
`;
