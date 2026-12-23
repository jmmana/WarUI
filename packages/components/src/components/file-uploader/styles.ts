import { css } from 'lit';

/** Styles of WarFileUploader. */
export const uploaderStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  :host([required]) [id$='-label']::after {
    content: ' *' / '';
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
  [part='thumbnail'],
  [part='icon'] {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    object-fit: cover;
    border-radius: var(--war-radius-md);
  }
  [part='icon'] {
    display: grid;
    place-items: center;
    border: var(--war-border-width) solid var(--war-color-border);
    font-size: 0.7em;
  }
  [data-virtual] li {
    box-sizing: border-box;
    block-size: var(--war-uploader-row-height);
    flex-wrap: nowrap;
    overflow: hidden;
    padding-block: 0;
  }
  dialog {
    max-inline-size: min(90vw, 40rem);
    max-block-size: 90vh;
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
  }
  dialog header,
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    margin-block: var(--war-space-xs);
  }
  dialog header strong {
    flex: 1;
  }
  dialog img,
  dialog video {
    display: block;
    max-inline-size: 100%;
    max-block-size: 55vh;
    margin-inline: auto;
  }
  dialog img[data-zoom='true'] {
    max-inline-size: none;
    max-block-size: none;
  }
  dialog iframe {
    inline-size: min(80vw, 36rem);
    block-size: 55vh;
    border: 0;
  }
  dialog pre {
    max-block-size: 55vh;
    overflow: auto;
    white-space: pre-wrap;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
`;
