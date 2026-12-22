import { css } from 'lit';

/** The dialog and its footer buttons. */
export const popupStyles = css`
  dialog {
    position: fixed;
    inset: auto;
    margin: 0;
    max-inline-size: calc(100vw - 1rem);
    max-block-size: calc(100dvh - 1rem);
    overflow: auto;
    padding: var(--war-space-sm, 0.5rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-lg, 0.5rem);
    box-shadow: var(--war-date-picker-shadow, 0 0.5rem 1.5rem rgb(0 0 0 / 0.18));
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    text-align: start;
  }
  dialog::backdrop {
    background: transparent;
  }
  dialog button {
    border: 0;
    border-radius: var(--war-radius-md, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    min-inline-size: 2.5rem;
    min-block-size: 2.25rem;
    padding-inline: var(--war-space-sm, 0.5rem);
  }
  [part='footer'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--war-space-xs, 0.25rem);
    margin-block-start: var(--war-space-sm, 0.5rem);
  }
  dialog button:disabled {
    cursor: default;
    opacity: 0.4;
  }
  [part='footer'] button {
    border: 1px solid var(--war-color-border);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
