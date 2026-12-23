import { css } from 'lit';

/** Toolbar, stage and panel of a loaded editor. */
export const editorStyles = css`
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
  .editor {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }
  .toolbar {
    display: flex;
    box-sizing: border-box;
    block-size: 3.25rem;
    flex: none;
    gap: 0.375rem;
    align-items: center;
    padding: 0.5rem;
    overflow-x: auto;
    border-block-end: 1px solid var(--war-color-border);
    white-space: nowrap;
    scrollbar-width: thin;
  }
  .toolbar > * {
    flex: none;
  }
  .toolbar > .gap {
    flex: 1 0 0;
  }
  button[aria-pressed='true'] {
    border-color: var(--war-image-editor-accent, var(--war-color-primary));
    background: color-mix(
      in srgb,
      var(--war-image-editor-accent, var(--war-color-primary)) 18%,
      var(--war-color-surface)
    );
    font-weight: 600;
  }
  .stage {
    position: relative;
    flex: 1;
    min-block-size: 10rem;
    overflow: hidden;
    touch-action: none;
    user-select: none;
    background: var(
      --war-image-editor-stage,
      color-mix(
        in srgb,
        var(--war-color-on-surface) 8%,
        var(--war-color-surface)
      )
    );
  }
  .stage > .message {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
  }
  .sheet {
    position: absolute;
    /* A checkerboard shows transparent pixels. */
    color-scheme: light;
    background: repeating-conic-gradient(
        color-mix(in srgb, CanvasText 18%, Canvas) 0 25%,
        Canvas 0 50%
      )
      0 0 / 16px 16px;
  }
  canvas {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  .panel {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: flex-end;
    box-sizing: border-box;
    max-block-size: 45%;
    padding: 0.5rem;
    overflow: auto;
    border-block-start: 1px solid var(--war-color-border);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    align-items: flex-end;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  label.check {
    flex-direction: row;
    align-items: center;
    min-block-size: 2.25rem;
  }
  select,
  textarea,
  input[type='number'] {
    min-block-size: 2.25rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
  }
  input[type='number'] {
    inline-size: 6rem;
  }
  input[type='range'] {
    min-inline-size: 9rem;
    min-block-size: 2.25rem;
    accent-color: var(--war-image-editor-accent, var(--war-color-primary));
  }
  [data-handle] {
    position: absolute;
    box-sizing: border-box;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    min-inline-size: 0;
    min-block-size: 0;
    margin: -0.75rem;
    padding: 0;
    border: 0;
    background: transparent;
    pointer-events: auto;
    cursor: grab;
  }
  [data-handle]::after {
    content: '';
    position: absolute;
    inset: 0.375rem;
    border: 2px solid var(--war-image-editor-accent, var(--war-color-primary));
    border-radius: 50%;
    background: var(--war-color-surface);
  }
`;
