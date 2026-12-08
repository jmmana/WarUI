import { css } from 'lit';
import { WarElement } from '../../base/war-element.js';

/** Styles of WarNumericTextBox. */
export const numericStyles = [
  WarElement.styles,
  css`
    :host {
      display: inline-block;
    }
    label {
      display: block;
    }
    input {
      font: inherit;
      color: inherit;
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--war-color-border, GrayText);
      border-radius: var(--war-radius-sm, 4px);
      padding: 0.4em 0.55em;
      inline-size: 100%;
      min-block-size: 44px;
    }
    input:disabled {
      opacity: 0.6;
    }
    :host([size='sm']) input {
      min-block-size: 32px;
      font-size: 0.875em;
    }
    :host([size='lg']) input {
      min-block-size: 56px;
      font-size: 1.2em;
    }
    :host([align='center']) input {
      text-align: center;
    }
    :host([align='end']) input {
      text-align: end;
    }
    :host([tabular-nums]) input {
      font-variant-numeric: tabular-nums;
    }
    :host([invalid]) input {
      border-color: var(--war-color-danger, currentColor);
    }
    :host([warning]) input {
      border-color: var(--war-color-warning, currentColor);
    }
    .row {
      display: flex;
      align-items: stretch;
      gap: 0.25em;
    }
    .row button {
      font: inherit;
      color: inherit;
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--war-color-border, GrayText);
      border-radius: var(--war-radius-sm, 4px);
      min-inline-size: 32px;
      cursor: pointer;
    }
    .note {
      font-size: 0.85em;
    }
    .note.error {
      color: var(--war-color-danger, currentColor);
    }
    .note.warning {
      color: var(--war-color-warning, currentColor);
    }
    .live {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    :host([plaintext]) input {
      border-color: transparent;
      background: transparent;
      padding-inline: 0;
    }
    .valid {
      align-self: center;
      color: var(--war-color-success, currentColor);
    }
    .bar {
      block-size: 4px;
      margin-block-start: 0.25em;
      border-radius: var(--war-radius-sm, 4px);
      background: var(--war-color-border, GrayText);
      overflow: hidden;
    }
    .fill {
      block-size: 100%;
      background: var(--war-color-primary, Highlight);
    }
    .range {
      inline-size: 100%;
      margin: 0.25em 0 0;
    }
    .converted {
      font-size: 0.85em;
      opacity: 0.8;
    }
    :host([cell]) input {
      border-radius: 0;
      min-block-size: 32px;
      padding: 0.2em 0.4em;
    }
    :host([cell]:not(:focus-within)) input {
      border-color: transparent;
    }
  `,
];
