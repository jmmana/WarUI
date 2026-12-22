import { css } from 'lit';

/** The frame of the editor and what shows before its code has loaded. */
export const imageEditorStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    block-size: var(--war-image-editor-height, 36rem);
    min-inline-size: 0;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-lg);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    overflow: hidden;
  }
  :host([hidden]) {
    display: none;
  }
  .message {
    margin: auto;
    padding: var(--war-space-md, 1rem);
    text-align: center;
  }
  button {
    min-block-size: 2.25rem;
    min-inline-size: 2.25rem;
    padding-inline: 0.625rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
    opacity: 0.45;
  }
  :focus-visible {
    outline: 2px solid
      var(--war-image-editor-accent, var(--war-color-focus, Highlight));
    outline-offset: 1px;
  }
`;
