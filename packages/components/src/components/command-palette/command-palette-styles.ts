import { css } from 'lit';

/** Only what shows while the rest of the palette is loading, or cannot load. */
export const commandPaletteStyles = css`
  :host {
    display: contents;
  }
  dialog {
    inline-size: min(36rem, calc(100vw - 2 * var(--war-space-md, 1rem)));
    margin: 12dvh auto auto;
    padding: 0;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-lg);
    box-shadow: var(--war-command-palette-shadow, none);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    overflow: hidden;
  }
  dialog::backdrop {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 50%,
      transparent
    );
  }
  input {
    display: block;
    inline-size: 100%;
    padding: var(--war-space-md, 1rem);
    border: 0;
    border-block-end: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: max(1rem, var(--war-font-size-md, 1rem));
  }
  input::placeholder {
    color: inherit;
    opacity: 0.7;
  }
  input:focus-visible {
    outline-offset: -2px;
  }
  [part='status'],
  [part='error'] {
    margin: 0;
    padding: var(--war-space-md, 1rem);
    text-align: center;
  }
  button {
    margin-block-start: var(--war-space-sm, 0.5rem);
    padding: 0.375rem 1rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
`;
