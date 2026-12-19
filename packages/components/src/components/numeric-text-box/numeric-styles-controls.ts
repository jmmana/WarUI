import { css } from 'lit';

/** Spinner, clear button, range bar, sign/band, and status styles for WarNumericTextBox. */
export const numericControlStyles = css`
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
`;
