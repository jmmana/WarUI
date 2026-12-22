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
  .bar {
    flex: none;
    block-size: 3.25rem;
    border-block-end: 1px solid var(--war-color-border);
  }
`;
