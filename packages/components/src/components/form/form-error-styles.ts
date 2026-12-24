/** Messages: the lines in the light DOM, and the summary in the shadow root. */
import { css } from 'lit';

export const lightErrorStyles = css`
  [data-war-form] [data-war-error]:not(:empty),
  [data-war-form] [data-war-error-for]:not(:empty) {
    display: block;
    color: var(--war-form-error-color, var(--war-color-danger));
    font-size: var(--war-form-error-size, 0.8125rem);
    font-weight: 400;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  [data-war-form] [data-war-note] {
    display: block;
    font-size: var(--war-form-error-size, 0.8125rem);
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  /* An icon per severity; the words are in the text or its alternative. */
  [data-war-form] [data-war-error]:not(:empty)::before {
    content: '✖ ';
    content: '✖ ' / 'Error: ';
  }
  [data-war-form] [data-war-severity='warning']::before {
    content: '⚠ ';
    content: '⚠ ' / '';
  }
  [data-war-form] [data-war-severity='info']::before {
    content: 'ℹ ';
    content: 'ℹ ' / '';
  }
  [data-war-form] :where(input, select, textarea)[aria-invalid='true'] {
    border-color: var(--war-form-error-color, var(--war-color-danger));
  }
`;

export const styles = css`
  .summary,
  .form-error {
    margin-block-end: var(--war-space-lg, 1rem);
    padding: var(--war-space-md, 0.75rem) var(--war-space-lg, 1rem);
    border: 1px solid var(--war-form-error-color, var(--war-color-danger));
    border-inline-start-width: 4px;
    border-radius: var(--war-radius-md, 8px);
    color: var(--war-color-on-surface);
    overflow-wrap: anywhere;
  }
  .summary:focus {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .summary-title {
    margin: 0 0 var(--war-space-xs, 0.25rem);
    font-weight: 600;
  }
  ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }
  li {
    margin-block: 0.125rem;
  }
  a {
    color: var(--war-form-error-color, var(--war-color-danger));
    text-underline-offset: 2px;
  }
  @media print {
    .summary {
      break-inside: avoid;
    }
  }
`;
