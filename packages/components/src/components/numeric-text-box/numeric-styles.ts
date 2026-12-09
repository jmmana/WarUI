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
      font-size: calc(1em * var(--war-numeric-text-box-font-scale, 1));
      color: var(--war-numeric-text-box-color, inherit);
      background: color-mix(
        in srgb,
        var(--war-numeric-text-box-scale-color, transparent)
          var(--war-numeric-text-box-scale-mix, 0%),
        var(--war-numeric-text-box-background, var(--war-color-surface, Canvas))
      );
      border: 1px solid
        var(--war-numeric-text-box-border, var(--war-color-border, GrayText));
      border-radius: var(
        --war-numeric-text-box-radius,
        var(--war-radius-sm, 4px)
      );
      padding: var(--war-numeric-text-box-padding, 0.4em 0.55em);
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
    label.low {
      opacity: 0.7;
    }
    :host([label-position='hidden']) label {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    :host([label-position='start']) {
      display: inline-grid;
      grid-template-columns: auto 1fr;
      align-items: center;
      column-gap: 0.6em;
    }
    :host([label-position='start']) .row,
    :host([label-position='start']) .note,
    :host([label-position='start']) .caption {
      grid-column: 2;
    }
    :host([label-position='floating']) {
      position: relative;
      padding-block-start: 0.9em;
    }
    :host([label-position='floating']) label {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0.6em;
      font-size: 0.75em;
      background: var(--war-color-surface, Canvas);
      padding-inline: 0.25em;
      transition: transform var(--war-duration-fast, 120ms);
    }
    :host([label-position='floating']) label.low {
      transform: translateY(1.6em) scale(1.3);
      transform-origin: left;
      pointer-events: none;
    }
    slot[name='start'],
    slot[name='end'] {
      display: flex;
      align-items: center;
      opacity: 0.8;
    }
    .spin {
      display: inline-flex;
      gap: 0.25em;
    }
    :host([spinner-style='stacked']) .spin {
      flex-direction: column;
      gap: 1px;
    }
    :host([spinner-style='stacked']) .spin button {
      font-size: 0.6em;
      min-block-size: 0;
      flex: 1;
    }
    :host([width='full']) {
      display: block;
    }
    :host([width='content']) input,
    :host([width='content']) .row {
      inline-size: auto;
    }
    :host([inline]) {
      display: inline-flex;
      vertical-align: middle;
    }
    :host([inline]) input {
      min-block-size: 24px;
      padding: 0.1em 0.3em;
      border-color: transparent;
    }
    :host([inline]) .note,
    :host([inline]) label {
      display: none;
    }
    :host([sign='positive']) input {
      color: var(--war-color-success, currentColor);
    }
    :host([sign='negative']) input {
      color: var(--war-color-danger, currentColor);
    }
    :host([band='1']) input {
      color: var(--war-color-warning, currentColor);
    }
    :host([band='2']) input,
    :host([band='3']) input {
      color: var(--war-color-danger, currentColor);
    }
    input {
      caret-color: var(--war-numeric-text-box-caret-color, auto);
    }
    :host([focused]) input {
      outline: 2px solid
        var(
          --war-numeric-text-box-focus-ring,
          var(--war-numeric-text-box-accent, Highlight)
        );
      outline-offset: 1px;
      background: var(
        --war-numeric-text-box-focus-background,
        var(--war-color-surface, Canvas)
      );
    }
    input:hover {
      border-color: var(
        --war-numeric-text-box-hover-border,
        var(--war-color-border, GrayText)
      );
    }
    :host([density='compact']) input {
      min-block-size: 28px;
      padding-block: 0.15em;
    }
    :host([density='spacious']) input {
      min-block-size: 56px;
      padding-block: 0.7em;
    }
    .caption {
      font-size: 0.8em;
      opacity: 0.8;
    }
    .tip {
      font-size: 0.8em;
      padding: 0.2em 0.5em;
      border-radius: var(--war-radius-sm, 4px);
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--war-color-border, GrayText);
    }
    .tip[hidden] {
      display: none;
    }
    :host([touch]) input {
      min-block-size: 48px;
    }
    :host([touch]) .row button {
      min-inline-size: 48px;
      min-block-size: 48px;
    }
    @media (forced-colors: active) {
      input,
      .row button {
        border-color: ButtonText;
        forced-color-adjust: none;
        color: CanvasText;
        background: Canvas;
      }
      :host([focused]) input {
        outline-color: Highlight;
      }
      :host([invalid]) input {
        border-width: 3px;
      }
      :host([disabled]) input,
      :host([disabled]) .row button,
      .row button:disabled {
        border-color: GrayText;
        color: GrayText;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      label {
        transition: none;
      }
    }
    :host([data-effective-theme='high-contrast']) input,
    :host([data-effective-theme='high-contrast']) .row button {
      color: CanvasText;
      background: Canvas;
      border: 2px solid CanvasText;
      forced-color-adjust: none;
    }
    :host([data-effective-theme='high-contrast'][disabled]) input,
    :host([data-effective-theme='high-contrast'][disabled]) .row button {
      border-color: GrayText;
      color: GrayText;
    }
    :host([data-effective-theme='high-contrast'][focused]) input {
      outline: 3px solid Highlight;
    }
    :host([data-effective-theme='high-contrast']) .note {
      color: CanvasText;
      text-decoration: underline;
    }
    .empty {
      font-size: 0.85em;
      opacity: 0.7;
    }
    :host([isolate]) input {
      unicode-bidi: isolate;
    }
    .loading {
      align-self: center;
      inline-size: 1em;
      block-size: 1em;
      border: 2px solid var(--war-color-border, GrayText);
      border-top-color: var(--war-color-primary, Highlight);
      border-radius: 50%;
      animation: war-numeric-spin 0.8s linear infinite;
    }
    @keyframes war-numeric-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .loading {
        animation: none;
      }
    }
    :host([resize-mode='fluid']) {
      display: block;
      inline-size: 100%;
    }
    :host([compact]) .spin,
    :host([compact]) slot[name='start'],
    :host([compact]) slot[name='end'] {
      display: none;
    }
  `,
];
