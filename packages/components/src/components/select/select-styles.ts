import { css } from 'lit';

export const selectStyles = css`
  :host {
    display: inline-block;
    position: relative;
    min-inline-size: 12rem;
    font-size: var(--war-font-size-md);
  }
  :host([hidden]),
  [hidden] {
    display: none !important;
  }
  :host([size='sm']) {
    font-size: var(--war-font-size-sm);
    --war-select-block-size: calc(var(--war-control-block-size) * 0.8);
  }
  :host([size='lg']) {
    font-size: var(--war-font-size-lg);
    --war-select-block-size: calc(var(--war-control-block-size) * 1.2);
  }
  :host([full-width]) {
    display: block;
    inline-size: 100%;
  }
  :host([label-position='inline']:not([hidden])) {
    display: inline-grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    column-gap: var(--war-space-xs);
  }
  :host([label-position='inline']) [part='label'] {
    margin: 0;
  }
  :host([label-position='inline']) :is([part='hint'], [part='error']) {
    grid-column: 2;
  }
  [part='label'] {
    display: block;
    margin-block-end: var(--war-space-xs);
  }
  .control {
    position: relative;
  }
  .box {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
  }
  [part='trigger'] {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-space-xs);
    min-inline-size: 0;
    min-block-size: var(--war-select-block-size, var(--war-control-block-size));
    padding-inline: var(--war-control-padding-inline);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  :host([variant='filled']) [part='trigger'] {
    background: var(--war-color-surface-subtle);
    border-color: transparent;
    border-block-end-color: var(--war-color-border);
  }
  :host([variant='borderless']) [part='trigger'] {
    border-color: transparent;
    background: transparent;
  }
  :host([status='warning']) [part='trigger'] {
    border-color: var(--war-color-warning);
  }
  :host([status='success']) [part='trigger'] {
    border-color: var(--war-color-success);
  }
  [part='trigger'][aria-invalid='true'] {
    border-color: var(--war-color-danger);
  }
  [part='trigger']:disabled {
    background: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
    cursor: not-allowed;
  }
  [part='value'],
  [part='placeholder'] {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='placeholder'] {
    color: var(--war-color-on-surface-muted);
  }
  [part='clear'],
  [part='retry'] {
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    min-inline-size: 1.75rem;
    min-block-size: 1.75rem;
    font: inherit;
    cursor: pointer;
  }
  [part='panel'] {
    position: absolute;
    inset-inline-start: 0;
    inset-block-start: 100%;
    z-index: 10;
    box-sizing: border-box;
    inline-size: 100%;
    margin-block: var(--war-select-offset, var(--war-space-xs));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    box-shadow: var(--war-elevation-md);
    animation: war-select-in 120ms ease-out;
  }
  [part='panel']:popover-open {
    position: fixed;
    margin: 0;
    padding: 0;
  }
  @keyframes war-select-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='panel'] {
      animation: none;
    }
  }
  [part='panel'][data-side='top'] {
    inset-block: auto 100%;
  }
  [part='panel'][data-align='end'] {
    inset-inline: auto 0;
  }
  [part='panel'][data-width='auto'] {
    inline-size: max-content;
    min-inline-size: 100%;
    max-inline-size: min(var(--war-select-max-width, 32rem), 100vw - 1rem);
  }
  [part='search'] {
    margin: var(--war-space-xs);
    min-block-size: var(--war-control-block-size);
    padding-inline: var(--war-control-padding-inline);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
  [part='listbox'] {
    min-block-size: 0;
    max-block-size: var(--war-select-max-height, 16rem);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  [part='message'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    color: var(--war-color-on-surface-muted);
  }
  [part='group-label'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    font-size: var(--war-font-size-sm);
    font-weight: var(--war-font-weight-semibold);
    color: var(--war-color-on-surface-muted);
  }
  :host([sticky-groups]) [part='group-label'],
  :host([sticky-group-headers]) [part='group-label'] {
    position: sticky;
    inset-block-start: 0;
    background: var(--war-color-surface);
  }
  [part~='option'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    cursor: pointer;
  }
  .text {
    white-space: pre-wrap;
  }
  mark {
    background: transparent;
    color: inherit;
    font-weight: var(--war-font-weight-semibold);
    text-decoration: underline;
  }
  [part~='option'][aria-selected='true'] {
    font-weight: var(--war-font-weight-semibold);
  }
  [part~='option'][data-active] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part~='option'][aria-disabled='true'] {
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [part='hint'],
  [part='error'] {
    margin-block-start: var(--war-space-xs);
    font-size: var(--war-font-size-sm);
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
  .announce {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
