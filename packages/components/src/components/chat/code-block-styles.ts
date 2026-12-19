import { css } from 'lit';

export const codeBlockStyles = css`
  :host {
    display: block;
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    overflow: hidden;
  }
  [part='header'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    background: var(
      --war-chat-code-background,
      var(--war-color-surface-variant, transparent)
    );
  }
  [part='title'] {
    flex: 1;
    min-inline-size: 0;
  }
  button[part='toggle'] {
    font: inherit;
    color: inherit;
    background: transparent;
    border: var(--war-border-width, 1px) solid currentColor;
    border-radius: var(--war-radius-md, 0.5rem);
    min-block-size: 1.5rem;
    padding: 0 var(--war-space-sm, 0.5rem);
    cursor: pointer;
  }
  button[part='toggle']:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  pre {
    margin: 0;
    padding: var(--war-space-sm, 0.5rem);
    overflow: auto;
    font-family: var(--war-font-family-mono, monospace);
    font-size: 0.9em;
  }
`;
