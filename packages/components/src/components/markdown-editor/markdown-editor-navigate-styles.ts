/** The look of the outline panel and the go to line bar. */
import { css } from 'lit';

export const navigateStyles = css`
  .outline {
    max-block-size: 14rem;
    overflow: auto;
    padding: 0.375rem var(--_pad);
    border-block-end: 1px solid var(--_border);
    color: var(--_text);
  }
  .outline ul {
    list-style: none;
    margin: 0 0 0.25rem;
    padding: 0;
  }
  .outline-item {
    inline-size: 100%;
    min-block-size: 1.75rem;
    text-align: start;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    border-inline-start: 3px solid transparent;
    cursor: pointer;
  }
  .outline-item[aria-current='location'] {
    border-inline-start-color: var(--_accent);
    font-weight: 600;
  }
  .outline-item[data-problem] {
    color: var(--war-color-danger);
  }
  .outline-item:focus-visible {
    outline: 2px solid var(--_accent);
    outline-offset: -2px;
  }
  .goto label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .goto-error {
    color: var(--war-color-danger);
  }
`;
