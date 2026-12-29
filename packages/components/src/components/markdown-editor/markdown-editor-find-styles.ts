/** The look of the find bar and of the marked matches. */
import { css } from 'lit';

export const findStyles = css`
  .find {
    display: grid;
    gap: 0.25rem;
    padding: 0.375rem var(--_pad);
    border-block-end: 1px solid var(--_border);
    color: var(--_text);
  }
  .find-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
  }
  .find input {
    flex: 1 1 10rem;
    min-inline-size: 0;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--_border);
    border-radius: 4px;
    padding: 0.25rem 0.5rem;
  }
  .find input[aria-invalid='true'],
  .find-error {
    border-color: var(--war-color-danger);
  }
  .find-error {
    color: var(--war-color-danger);
  }
  .find-count {
    min-inline-size: 5em;
    font-variant-numeric: tabular-nums;
  }
  .find-button {
    min-inline-size: 2rem;
    min-block-size: 2rem;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--_border);
    border-radius: 4px;
    cursor: pointer;
  }
  .find-button[aria-pressed='true'] {
    background: var(--_accent);
    color: var(--_on-accent);
  }
  .find-button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .find-button:focus-visible,
  .find input:focus-visible {
    outline: 2px solid var(--_accent);
    outline-offset: 1px;
  }
  .find-marks {
    /* It must not size the pane: the textarea keeps scrolling itself. */
    contain: size;
    margin: 0;
    overflow: hidden;
    pointer-events: none;
    color: transparent;
    font-family: var(--_code-font);
    font-size: var(--war-markdown-editor-font-size, 0.875rem);
    line-height: 1.5;
    padding: var(--_pad);
    tab-size: 2;
    white-space: pre;
    box-sizing: border-box;
    inline-size: 100%;
  }
  .base[data-wrap] .find-marks {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .find-marks mark {
    color: transparent;
    border-radius: 2px;
    background: color-mix(in srgb, var(--_accent) 30%, transparent);
  }
  .find-marks mark[data-current] {
    background: color-mix(in srgb, var(--_accent) 55%, transparent);
    outline: 2px solid var(--_accent);
  }
  ::highlight(war-markdown-find) {
    background-color: color-mix(in srgb, var(--_accent) 30%, transparent);
  }
  ::highlight(war-markdown-find-current) {
    background-color: var(--_accent);
    color: var(--_on-accent);
  }
`;
