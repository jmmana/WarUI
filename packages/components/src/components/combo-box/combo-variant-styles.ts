import { css } from 'lit';

/** Combo box size, variant, status and unstyled styles. */
export const comboVariantStyles = css`
  :host([size='sm']) {
    font-size: var(--war-font-size-sm);
    --war-control-block-size: 1.75rem;
  }
  :host([size='lg']) {
    font-size: 1.15em;
    --war-control-block-size: 3rem;
  }
  :host([variant='filled']) [part='input'] {
    border-color: transparent;
    background: var(--war-color-disabled);
    color: var(--war-color-on-surface);
  }
  :host([variant='underlined']) [part='input'] {
    border-width: 0 0 var(--war-border-width);
    border-radius: 0;
    background: transparent;
  }
  :host([variant='borderless']) [part='input'] {
    border-color: transparent;
    background: transparent;
  }
  :host([density='compact']) [part~='option'] {
    padding-block: 0;
  }
  :host([density='compact']) [part='chips'] {
    gap: 2px;
  }
  :host([density='comfortable']) [part~='option'] {
    padding-block: var(--war-space-sm);
  }
  :host([density='comfortable']) [part~='chip'] {
    padding-block: var(--war-space-xs);
  }
  :host([status='success']) [part='input'] {
    border-color: var(--war-color-success);
  }
  :host([status='warning']) [part='input'] {
    border-color: var(--war-color-warning);
  }
  :host([status='danger']) [part='input'] {
    border-color: var(--war-color-danger);
  }
  [part='status-message'] {
    display: block;
    font-size: var(--war-font-size-sm);
  }
  :host([floating-label]) [part='label'] {
    transform: translateY(2em);
    padding-inline: var(--war-control-padding-inline);
    font-weight: inherit;
    transition: transform var(--war-motion-duration, 160ms) ease;
    z-index: 1;
  }
  :host([floating-label]:focus-within) [part='label'],
  :host([floating-label][data-has-value]) [part='label'],
  :host([floating-label][data-has-text]) [part='label'] {
    transform: none;
    padding-inline: 0;
    font-size: var(--war-font-size-sm);
  }
  :host([unstyled]) [part] {
    border: revert;
    border-radius: 0;
    background: revert;
    box-shadow: none;
    font: inherit;
  }
  :host([unstyled]) [part='listbox'] {
    background: var(--war-color-surface);
  }
  :host([test-mode]) *,
  :host([test-mode]) *::before,
  :host([test-mode]) *::after {
    animation: none !important;
    transition: none !important;
    caret-color: transparent !important;
  }
`;
