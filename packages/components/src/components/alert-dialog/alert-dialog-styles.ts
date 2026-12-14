import { css } from 'lit';

export const alertDialogStyles = css`
  :host {
    display: contents;
    --_accent: var(--war-alert-dialog-accent, var(--war-color-primary));
    --_on-accent: var(--war-color-on-primary);
    --_gap: var(--war-alert-dialog-gap, 0.75rem);
  }
  :host([intent='info']) {
    --_accent: var(--war-alert-dialog-accent, var(--war-color-info));
    --_on-accent: var(--war-color-on-info);
  }
  :host([intent='success']) {
    --_accent: var(--war-alert-dialog-accent, var(--war-color-success));
    --_on-accent: var(--war-color-on-success);
  }
  :host([intent='warning']) {
    --_accent: var(--war-alert-dialog-accent, var(--war-color-warning));
    --_on-accent: var(--war-color-on-warning);
  }
  :host([intent='danger']) {
    --_accent: var(--war-alert-dialog-accent, var(--war-color-danger));
    --_on-accent: var(--war-color-on-danger);
  }
  :host([density='compact']) {
    --_gap: 0.25rem;
  }
  :host([density='spacious']) {
    --_gap: 1.25rem;
  }
  war-modal::part(dialog) {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-alert-dialog-radius, var(--war-radius-md));
    background: var(--war-alert-dialog-background, var(--war-color-surface));
    color: var(--war-alert-dialog-color, var(--war-color-on-surface));
  }
  :host([header-style='accent']) war-modal::part(dialog) {
    border-block-start: 4px solid var(--_accent);
  }
  :host([header-style='tint']) war-modal::part(header) {
    background: color-mix(in srgb, var(--_accent) 18%, transparent);
  }
  :host([elevated]) war-modal::part(dialog),
  :host([surface='elevated']) war-modal::part(dialog) {
    background: var(--war-color-surface-variant);
    box-shadow: var(--war-shadow-lg);
  }
  :host([surface='flat']) war-modal::part(dialog) {
    border-color: transparent;
    box-shadow: none;
  }
  :host([surface='glass']) war-modal::part(dialog) {
    background: color-mix(in srgb, var(--war-color-surface) 75%, transparent);
    backdrop-filter: blur(12px);
  }
  :host([density='compact']) war-modal::part(body) {
    padding-block: 0.25rem;
  }
  .icon {
    display: inline-block;
    color: var(--_accent);
    font-size: 1.75rem;
  }
  p,
  .description,
  .entry,
  .check,
  details,
  fieldset,
  progress {
    margin: 0 0 var(--_gap);
  }
  .status:empty,
  .error:empty {
    margin: 0;
  }
  .status {
    position: absolute;
    overflow: hidden;
    clip-path: inset(50%);
    inline-size: 1px;
    block-size: 1px;
  }
  .error:not(:empty),
  .callout {
    padding: 0.5rem 0.75rem;
    border-inline-start: 4px solid var(--_accent);
    background: var(--war-color-surface-variant);
  }
  .error:not(:empty) {
    border-color: var(--war-color-danger);
  }
  pre {
    overflow: auto;
    max-block-size: 8rem;
    white-space: pre-wrap;
  }
  fieldset {
    padding: 0.5rem;
    border: 1px solid var(--war-color-border);
  }
  .entry {
    display: grid;
    gap: 0.25rem;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.75rem;
  }
  .field {
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: 2.75rem;
    padding-inline: 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
  progress {
    inline-size: 100%;
    accent-color: var(--_accent);
  }
  .actions {
    display: flex;
    flex: 1 1 100%;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 0.5rem;
  }
  ::slotted([slot='footer-start']) {
    margin-inline-end: auto;
  }
  :host([button-order='start']) .actions {
    justify-content: flex-start;
  }
  :host([button-order='split']) .actions {
    justify-content: space-between;
  }
  :host([button-order='stacked']) .actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }
  button {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    min-block-size: var(--war-alert-dialog-target, 2.75rem);
    min-inline-size: 2.75rem;
    padding: 0 1rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button:focus-visible,
  input:focus-visible,
  summary:focus-visible {
    outline: 3px solid var(--war-color-focus, var(--war-color-primary));
    outline-offset: 2px;
  }
  button[hidden] {
    display: none;
  }
  button[data-variant='solid'] {
    border-color: var(--_accent);
    background: var(--_accent);
    color: var(--_on-accent);
  }
  button[data-variant='ghost'] {
    border-color: transparent;
  }
  button[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.6;
  }
  button[data-holding] {
    outline: 3px dashed var(--_accent);
  }
  kbd {
    font-size: 0.75em;
    opacity: 0.8;
  }
  .spinner {
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  .undo {
    position: fixed;
    inset-inline: 1rem;
    inset-block-end: 1rem;
    z-index: var(--war-z-modal, 1000);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    max-inline-size: 24rem;
    margin-inline: auto;
    padding: 0.5rem 1rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  war-modal[data-leaving]::part(dialog) {
    pointer-events: none;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    war-modal::part(dialog) {
      border: 2px solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }
    button {
      border-color: ButtonText;
    }
    button[data-variant='solid'] {
      border-width: 3px;
    }
    button:focus-visible {
      outline-color: Highlight;
    }
  }
`;
