import { css } from 'lit';

/** Styles of WarFileUploader. */
export const uploaderStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  .dropzone {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--war-space-xs);
    inline-size: 100%;
    min-block-size: 6rem;
    justify-content: center;
    padding: var(--war-control-padding-inline);
    border: var(--war-border-width) dashed
      var(--war-uploader-border-color, var(--war-color-border));
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .dropzone[data-dragging] {
    border-style: solid;
    border-color: var(--war-color-focus-ring);
  }
  .dropzone:disabled {
    background: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  ul {
    list-style: none;
    margin: var(--war-space-xs) 0;
    padding: 0;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    padding-block: var(--war-space-xs);
  }
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    display: grid;
    place-items: center;
    background: var(--war-color-surface);
    opacity: 0.92;
    border: var(--war-border-width) dashed var(--war-color-focus-ring);
    pointer-events: none;
  }
  progress {
    flex: 1;
    accent-color: var(--war-uploader-accent, var(--war-color-focus-ring));
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
`;
