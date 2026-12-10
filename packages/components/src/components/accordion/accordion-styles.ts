import { css } from 'lit';

export const accordionStyles = css`
  :host {
    display: block;
  }
  .skeleton {
    block-size: 2.75rem;
    margin-block-end: var(--war-space-2xs);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface-subtle);
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.5;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
    }
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .empty,
  .no-results {
    padding: var(--war-space-md);
  }
  .search {
    display: flex;
    gap: var(--war-space-xs);
    padding-block-end: var(--war-space-sm);
  }
  .search input {
    flex: 1;
    min-block-size: 2.5rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
  .search input:focus-visible,
  .search button:focus-visible,
  .no-results button:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .search button,
  .no-results button {
    min-block-size: 2.5rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    cursor: pointer;
  }
  .search button:disabled {
    cursor: default;
    opacity: 0.5;
  }
  .summary {
    color: var(--war-color-on-surface-muted);
    font-size: 0.875em;
  }
  .summary:empty {
    display: none;
  }
`;

export const accordionItemStyles = css`
  :host {
    display: block;
    border-block-end: var(--war-border-width) solid var(--war-color-border);
  }
  :host([hidden]) {
    display: none;
  }
  .heading {
    display: flex;
  }
  button {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--war-space-sm);
    min-block-size: 2.75rem;
    padding: var(--war-space-sm) var(--war-space-md);
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  button:disabled,
  button[aria-disabled='true'] {
    cursor: default;
  }
  button:disabled {
    opacity: 0.55;
  }
  .text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-inline-size: 0;
  }
  .text.inline {
    flex-direction: row;
    align-items: baseline;
    gap: var(--war-space-sm);
  }
  .subtitle {
    font-size: 0.875em;
    opacity: 0.8;
  }
  .inline .subtitle {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    min-inline-size: 0;
  }
  .indicator {
    inline-size: 0.5em;
    block-size: 0.5em;
    flex: none;
    border-inline-end: 2px solid currentColor;
    border-block-end: 2px solid currentColor;
    transform: rotate(45deg);
    transition: transform var(--war-accordion-indicator-duration, 200ms);
  }
  @media (prefers-reduced-motion: reduce) {
    .indicator {
      transition: none;
    }
  }
  button[aria-expanded='true'] .indicator {
    transform: rotate(225deg);
  }
  .panel {
    padding: var(--war-space-sm) var(--war-space-md) var(--war-space-md);
  }
  .panel[hidden] {
    display: none;
  }
  .spinner,
  .error {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm);
  }
  .ring {
    inline-size: var(--war-spinner-size, 1rem);
    block-size: var(--war-spinner-size, 1rem);
    border: 2px solid var(--war-color-border);
    border-block-start-color: var(--war-color-primary);
    border-radius: var(--war-radius-full);
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ring {
      animation-duration: 3s;
    }
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .footer {
    display: flex;
    gap: var(--war-space-sm);
    margin-block-start: var(--war-space-sm);
    justify-content: var(--war-accordion-footer-justify, flex-start);
  }
  .footer.divider {
    border-block-start: var(--war-border-width) solid var(--war-color-border);
    padding-block-start: var(--war-space-sm);
  }
  .footer[hidden] {
    display: none;
  }
`;
