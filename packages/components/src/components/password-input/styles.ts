import { css } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';

export const passwordInputStyles = [
  WarElement.styles,
  requiredLabelStyles,
  css`
    :host {
      display: inline-block;
    }
    label {
      display: block;
    }
    .controls {
      display: flex;
      align-items: center;
      gap: var(--war-space-xs, 4px);
    }
    .field {
      position: relative;
      min-inline-size: 0;
    }
    input,
    button {
      font: inherit;
      color: inherit;
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--war-color-border, GrayText);
      border-radius: var(--war-radius-sm, 4px);
      padding: 0.4em 0.55em;
    }
    input {
      inline-size: 100%;
    }
    button {
      min-block-size: 44px;
      min-inline-size: 44px;
    }
    .field[data-mask] input {
      color: transparent;
      caret-color: var(--war-color-on-surface, CanvasText);
    }
    .mask {
      position: absolute;
      display: flex;
      align-items: center;
      inset: 1px;
      padding-inline: 0.55em;
      overflow: hidden;
      pointer-events: none;
      white-space: pre;
    }
    .mask span {
      flex: none;
      inline-size: 1ch;
      text-align: center;
      overflow: hidden;
    }
    [part='error'] {
      color: var(--war-color-danger, CanvasText);
      font-size: var(--war-font-size-sm);
    }
    input[aria-invalid='true'] {
      border-color: var(--war-color-danger, CanvasText);
    }
    @media (forced-colors: active) {
      .field[data-mask] input {
        forced-color-adjust: none;
        background: Canvas;
        caret-color: CanvasText;
      }
      .mask {
        color: CanvasText;
      }
    }
  `,
  css`
    :host {
      container-type: inline-size;
      inline-size: var(--war-password-width, 18em);
      max-inline-size: 100%;
      font-family: var(--war-password-font, inherit);
      font-variant-numeric: tabular-nums;
    }
    .controls {
      flex-wrap: wrap;
      gap: var(--war-password-gap, var(--war-space-xs, 4px));
    }
    .field {
      flex: 1 1 9em;
    }
    input,
    button {
      border-radius: var(--war-password-radius, var(--war-radius-sm, 4px));
      padding: var(--war-password-padding, 0.4em 0.55em);
      box-sizing: border-box;
    }
    input[dir='rtl'] {
      text-align: end;
    }
    :host([density='compact']) button,
    :host([density='compact']) input {
      padding-block: 0.15em;
      min-block-size: 32px;
    }
    :host([density='spacious']) button,
    :host([density='spacious']) input {
      padding-block: 0.8em;
      min-block-size: 52px;
    }
    :host([vertical]) {
      writing-mode: vertical-rl;
      inline-size: auto;
      block-size: auto;
    }
    .meter {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      margin-block: var(--war-space-xs, 4px);
      block-size: var(--war-password-meter-size, 6px);
    }
    .meter[data-style='segments'] {
      gap: 4px;
    }
    .meter i {
      background: var(--war-color-border, GrayText);
      transition: background-color 0.2s;
    }
    .meter i[data-on] {
      background: var(
        --war-password-strength-weak,
        var(--war-color-danger, Highlight)
      );
    }
    .meter[data-score='2'] i[data-on] {
      background: var(
        --war-password-strength-fair,
        var(--war-color-warning, Highlight)
      );
    }
    .meter[data-score='3'] i[data-on],
    .meter[data-score='4'] i[data-on] {
      background: var(
        --war-password-strength-strong,
        var(--war-color-success, Highlight)
      );
    }
    ul {
      margin: 0;
      padding-inline-start: 1.5em;
    }
    li[data-met]::marker {
      content: '\u2713  ';
    }
    li:not([data-met])::marker {
      content: '\u2717  ';
    }
    .keyboard {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
      gap: 2px;
    }
    .confirm {
      inline-size: 100%;
    }
    .help {
      position: relative;
      display: inline-block;
    }
    [role='tooltip'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: 0;
      z-index: 1;
      inline-size: 14em;
      padding: 0.5em;
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--war-color-border, GrayText);
    }
    .sr {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    a {
      color: var(--war-color-primary, LinkText);
    }
    @container (max-width: 16em) {
      .controls > button {
        flex: 1 1 auto;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .meter i {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      .meter i {
        border: 1px solid CanvasText;
        background: Canvas;
      }
      .meter i[data-on] {
        forced-color-adjust: none;
        background: Highlight;
      }
    }
    :host-context([data-war-theme='high-contrast']) input,
    :host-context([data-war-theme='high-contrast']) button {
      border-width: 2px;
      border-color: var(--war-color-on-surface, CanvasText);
    }
  `,
];
