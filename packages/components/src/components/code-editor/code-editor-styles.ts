import { css } from 'lit';

/** Core styles: frame, the textarea, the status bar and hidden announcements. */
export const codeEditorStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
    --war-code-editor-font:
      ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  }
  :host([hidden]),
  [hidden] {
    display: none !important;
  }
  .base {
    display: flex;
    flex-direction: column;
    position: relative;
    border: 1px solid
      var(--war-code-editor-border-color, var(--war-color-border-subtle));
    border-radius: var(--war-code-editor-radius, var(--war-radius-md, 0.375rem));
    background: var(--war-code-editor-background, var(--war-color-surface));
    color: var(--war-code-editor-color, var(--war-color-on-surface));
  }
  .base:focus-within {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 1px;
  }
  .surface {
    position: relative;
    display: flex;
    overflow: hidden;
    direction: ltr;
    text-align: left;
    --gutter: 0ch;
  }
  :host([line-numbers]) .surface {
    --gutter: calc(var(--digits) * 1ch + 1.25rem);
    font: 0.875rem / 1.25rem var(--war-code-editor-font);
  }
  textarea,
  .row {
    font: 0.875rem / 1.25rem var(--war-code-editor-font);
    font-variant-ligatures: none;
    letter-spacing: 0;
    white-space: pre;
    tab-size: var(--tab);
  }
  textarea {
    box-sizing: border-box;
    flex: 1;
    min-inline-size: 0;
    min-block-size: var(--min-height, 6rem);
    max-block-size: var(--max-height, 24rem);
    block-size: var(--height, auto);
    margin: 0;
    padding: 0.5rem 0.75rem;
    padding-inline-start: calc(var(--gutter) + 0.75rem);
    border: 0;
    outline: 0;
    resize: none;
    background: transparent;
    color: inherit;
    caret-color: currentColor;
  }
  textarea::placeholder {
    color: var(--war-color-neutral);
    opacity: 1;
  }
  textarea:disabled {
    cursor: not-allowed;
  }
  :host([disabled]) .base {
    opacity: 0.6;
  }
  :host([wrap]) textarea,
  :host([wrap]) .row {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  :host([wrap]) textarea {
    field-sizing: content;
  }
  .status {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 1rem;
    padding: 0.125rem 0.75rem;
    border-block-start: 1px solid
      var(--war-code-editor-border-color, var(--war-color-border-subtle));
    font-size: var(--war-font-size-xs, 0.75rem);
    color: var(--war-color-neutral);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .load-error {
    padding: 0.25rem 0.75rem;
  }
`;
