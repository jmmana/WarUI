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
  [data-war-form] [data-war-error] ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }

  /* The list says each message; one mark for all of them is enough. */
  [data-war-form] [data-war-reserve] {
    display: block;
    min-block-size: 1.4em;
    font-size: var(--war-form-error-size, 0.8125rem);
    line-height: 1.4;
  }

  [data-war-form] [data-war-error][data-war-place='inline-end']:not(:empty),
  [data-war-form] [data-war-reserve][data-war-place='inline-end'] {
    display: inline-block;
    vertical-align: middle;
    max-inline-size: 16rem;
    margin-inline-start: 0.5rem;
  }

  @media (max-width: 30rem) {
    [data-war-form] [data-war-error][data-war-place='inline-end']:not(:empty),
    [data-war-form] [data-war-reserve][data-war-place='inline-end'] {
      display: block;
      max-inline-size: none;
      margin-inline-start: 0;
    }
  }

  [data-war-form] [data-war-note] {
    display: block;
    font-size: var(--war-form-error-size, 0.8125rem);
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  /* A turning mark while a check is on its way; the words say the same. */
  [data-war-form] [data-war-pending]:not(:empty) {
    display: block;
    font-size: var(--war-form-error-size, 0.8125rem);
  }
  [data-war-form] [data-war-pending]:not(:empty)::before {
    content: '';
    display: inline-block;
    box-sizing: border-box;
    inline-size: 0.8em;
    block-size: 0.8em;
    margin-inline-end: 0.4em;
    border: 2px solid currentColor;
    border-block-start-color: transparent;
    border-radius: 50%;
    animation: war-form-spin 0.8s linear infinite;
  }
  @keyframes war-form-spin {
    to {
      transform: rotate(1turn);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [data-war-form] [data-war-pending]::before {
      animation: none;
    }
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
  :host([data-war-summary-below]) {
    display: flex;
    flex-direction: column;
  }
  .summary.bottom {
    order: 1;
    margin-block: var(--war-space-lg, 1rem) 0;
  }
  .summary:focus {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .summary-title {
    font-size: 1em;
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
