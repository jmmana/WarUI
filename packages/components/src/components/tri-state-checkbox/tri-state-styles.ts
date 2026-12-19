import { css } from 'lit';

/** Box, mark, label and state look of the tri-state checkbox. */
export const triStateStyles = css`
  :host {
    display: inline-block;
    --_size: var(--war-tris-size, 1em);
    --_gap: var(--war-tris-gap, 0.5em);
    --_error: var(--war-tris-error-color, var(--war-color-danger, LinkText));
  }
  .base {
    display: contents;
  }
  .box {
    display: inline-flex;
  }
  [part='label'],
  [part='description'],
  [part='error'] {
    unicode-bidi: isolate;
    text-align: start;
  }
  [part='label'] {
    font-family: var(--war-tris-font-family, inherit);
    line-height: var(--war-tris-line-height, 1.5);
    overflow-wrap: anywhere;
  }
  [part='error'] {
    color: var(--_error);
  }
  [part='description'],
  [part='error'] {
    font-size: 0.875em;
  }
  :host([invalid]) [part='indicator'] {
    border-color: var(--_error);
  }
  :host([readonly]) [part='indicator'] {
    border-style: dashed;
  }
  @media print {
    [part='indicator'] {
      border-color: CanvasText;
      background: none;
      print-color-adjust: exact;
    }
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: var(--_gap);
    min-block-size: 24px;
    min-inline-size: 24px;
    padding: 0.125em;
    background: transparent;
    border: 0;
    font: inherit;
    color: inherit;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  button:focus-visible {
    outline: 2px solid var(--war-tris-focus-ring-color, Highlight);
    outline-offset: 2px;
  }
  button:not(:disabled):not([aria-readonly='true']) {
    cursor: pointer;
  }
  [part='indicator'] {
    display: inline-grid;
    place-items: center;
    border: 1px solid var(--war-tris-border-color, currentColor);
    color: var(--war-tris-indicator-color, inherit);
    border-radius: 0.2em;
    inline-size: var(--_size);
    block-size: var(--_size);
    border-radius: var(--war-tris-radius, 0.2em);
    background: var(--war-tris-unchecked-bg, transparent);
    font-weight: bold;
  }
  button:not(:disabled):not([aria-readonly='true']):hover [part='indicator'] {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  button:not(:disabled):not([aria-readonly='true']):active [part='indicator'] {
    transform: scale(0.92);
  }
  button[aria-checked='true'] [part='indicator'],
  button[aria-checked='mixed'] [part='indicator'] {
    background: var(--war-tris-checked-bg, transparent);
  }
  button[aria-checked='mixed'] [part='indicator'] {
    background: var(--war-tris-indeterminate-bg, var(--war-tris-checked-bg, transparent));
  }
  @media (prefers-reduced-motion: reduce) {
    :host([respect-reduced-motion]) [part='indicator'] {
      transition: none !important;
    }
  }
  @media (forced-colors: active) {
    [part='indicator'] {
      border-color: ButtonText;
      forced-color-adjust: none;
      background: ButtonFace;
      color: ButtonText;
    }
    button:disabled [part='indicator'] {
      border-color: GrayText;
      color: GrayText;
    }
    button:focus-visible {
      outline-color: Highlight;
    }
  }
  @media (pointer: coarse) {
    button {
      min-block-size: 44px;
      min-inline-size: 44px;
    }
  }
  button:disabled {
    color: GrayText;
  }
`;
