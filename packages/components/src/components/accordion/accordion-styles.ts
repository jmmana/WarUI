import { css } from 'lit';

export const accordionStyles = css`
  :host {
    display: block;
    --war-accordion-pad-block: var(--war-space-sm);
    --war-accordion-pad-inline: var(--war-space-md);
  }
  :host([density='compact']) {
    --war-accordion-pad-block: var(--war-space-2xs);
    --war-accordion-pad-inline: var(--war-space-sm);
  }
  :host([density='spacious']) {
    --war-accordion-pad-block: var(--war-space-md);
    --war-accordion-pad-inline: var(--war-space-lg);
  }
  :host([variant='bordered']) {
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    overflow: hidden;
  }
  :host([variant='bordered']) war-accordion-item:last-of-type,
  :host([variant='bordered']) ::slotted(war-accordion-item:last-of-type) {
    border-block-end: 0;
  }
  :host([variant='separated']) {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-sm);
    --war-accordion-item-border: var(--war-border-width) solid
      var(--war-color-border);
    --war-accordion-item-radius: var(--war-radius-md);
  }
  :host([variant='flush']) {
    --war-accordion-item-border-block: 0;
  }
  :host([variant='ghost']) {
    --war-accordion-item-border-block: 0;
    --war-accordion-item-hover: var(--war-color-surface-subtle);
  }
  :host([elevation='1']) {
    box-shadow: var(--war-elevation-sm);
  }
  :host([elevation='2']) {
    box-shadow: var(--war-elevation-md);
  }
  :host([elevation='3']) {
    box-shadow: var(--war-elevation-lg);
  }
  :host([unstyled]) {
    --war-accordion-item-border-block: 0;
    --war-accordion-pad-block: 0;
    --war-accordion-pad-inline: 0;
  }
  :host([orientation='horizontal']) .item-list {
    display: flex;
    flex-direction: row;
    min-inline-size: 0;
    overflow: auto;
  }
  :host([orientation='horizontal']) > slot {
    display: flex;
  }
  :host([orientation='horizontal']) war-accordion-item,
  :host([orientation='horizontal']) ::slotted(war-accordion-item) {
    min-inline-size: 0;
    flex-shrink: 1;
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
  .section {
    font-weight: 600;
    padding-block: var(--war-space-sm);
  }
  :host([sticky-sections]) .section {
    position: sticky;
    top: var(--war-accordion-top, 0px);
    z-index: 2;
    background: var(--war-color-surface);
  }
  :host([sticky-sections][sticky-stacking='replace'])
    .section-block[data-item-stuck]
    .section {
    position: static;
  }
  .section button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
  }
  war-accordion-item[data-section-collapsed] {
    display: none;
  }
  .print-toc {
    display: none;
  }
  @media print {
    .print-toc {
      display: block;
      break-after: page;
    }
    [data-print-break] {
      break-before: page;
    }
    .drag-handle,
    .select-box,
    .section-select,
    .bulk-bar,
    .search {
      display: none;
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

export { accordionItemStyles } from './accordion-item-styles.js';
