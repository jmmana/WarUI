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

  /* A reserved line keeps its height while empty. */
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
  /* Colour, a second ring and the icon of the message say it. */
  [data-war-form] [data-war-badge] {
    display: inline-block;
    min-width: 1.25em;
    margin-inline-start: 0.4em;
    border-radius: 1em;
    padding-inline: 0.3em;
    background: var(--war-form-error-color, var(--war-color-danger));
    color: var(--war-color-on-danger);
    font-size: 0.75em;
    text-align: center;
  }
  [data-war-form] [data-war-unseen] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [data-war-form] :where(input, select, textarea)[aria-invalid='true'] {
    border-color: var(--war-form-error-color, var(--war-color-danger));
  }
  /* Not while focused: the page may draw its focus ring with a shadow. */
  [data-war-form]
    :where(input, select, textarea)[aria-invalid='true']:not(:focus) {
    box-shadow: 0 0 0 var(--war-form-error-ring, 1px)
      var(--war-form-error-color, var(--war-color-danger));
  }
  @media (forced-colors: active) {
    [data-war-form] :where(input, select, textarea)[aria-invalid='true'] {
      border: 3px solid Mark;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    [data-war-animation='fade'] [data-war-error]:not(:empty) {
      animation: war-form-fade 0.2s ease-in;
    }
    [data-war-animation='shake']
      :where(input, select, textarea)[aria-invalid='true'] {
      animation: war-form-shake 0.3s ease-in-out;
    }
  }
  @keyframes war-form-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-form-shake {
    25% {
      transform: translateX(-4px);
    }
    75% {
      transform: translateX(4px);
    }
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
