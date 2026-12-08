import { css } from 'lit';

/** Every `--war-textbox-*` token falls back to the library token. */
export const textBoxStyles = css`
  :host {
    display: inline-block;
    min-inline-size: 0;
  }
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']) {
    color-scheme: dark;
  }
  :host {
    font-family: var(--war-textbox-font-family, inherit);
  }
  .root {
    display: grid;
    gap: var(--war-textbox-label-gap, var(--war-space-xs, 4px));
  }
  label {
    unicode-bidi: isolate;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-size: var(--war-textbox-label-font-size, inherit);
    font-weight: var(--war-textbox-label-font-weight, inherit);
  }
  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .field {
    display: flex;
    align-items: center;
    gap: var(--war-textbox-adornment-gap, var(--war-space-xs, 4px));
    min-block-size: calc(
      var(--war-textbox-height, 2.5rem) * var(--war-density-scale, 1)
    );
    padding-block: var(--war-textbox-padding-block, 0);
    padding-inline: var(
        --war-textbox-padding-inline-start,
        var(--war-textbox-padding-inline, var(--war-space-sm, 8px))
      )
      var(
        --war-textbox-padding-inline-end,
        var(--war-textbox-padding-inline, var(--war-space-sm, 8px))
      );
    background: var(--war-textbox-bg, var(--war-color-surface, Canvas));
    color: var(--war-textbox-fg, var(--war-color-on-surface, CanvasText));
    font-size: var(--war-textbox-font-size, inherit);
    line-height: var(--war-textbox-line-height, normal);
    border: 1px solid
      var(--war-textbox-border-color, var(--war-color-border, GrayText));
    border-inline-start-width: var(--war-textbox-border-start-width, 1px);
    border-radius: var(--war-textbox-radius, var(--war-radius-sm, 4px));
    transition:
      border-color
        calc(
          var(--war-motion-focus-duration, 120ms) * var(--war-motion-scale, 1)
        )
        var(--war-motion-focus-easing, ease),
      outline-color
        calc(
          var(--war-motion-focus-duration, 120ms) * var(--war-motion-scale, 1)
        )
        var(--war-motion-focus-easing, ease);
  }
  .field:hover {
    border-color: var(
      --war-textbox-hover-border-color,
      var(--war-textbox-border-color, var(--war-color-border, GrayText))
    );
  }
  .field:focus-within {
    outline: var(--war-textbox-focus-ring-width, var(--war-focus-width, 2px))
      var(--war-textbox-focus-ring-style, solid)
      var(
        --war-textbox-focus-ring-color,
        var(--war-color-focus-ring, Highlight)
      );
    outline-offset: var(--war-textbox-focus-ring-offset, 2px);
    border-color: var(
      --war-textbox-focus-border-color,
      var(--war-textbox-border-color, var(--war-color-border, GrayText))
    );
  }
  .field[data-invalid] {
    border-color: var(
      --war-textbox-invalid-border-color,
      var(--war-color-danger, Mark)
    );
    border-width: 2px;
  }
  input {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    outline: 0;
  }
  textarea {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
    line-height: 1.5;
    color: inherit;
    background: transparent;
    border: 0;
    outline: 0;
    padding-block: var(--war-space-xs, 4px);
    resize: none;
  }
  textarea[data-resize='vertical'] {
    resize: vertical;
  }
  textarea[data-resize='horizontal'] {
    resize: horizontal;
  }
  textarea[data-resize='both'] {
    resize: both;
  }
  textarea[data-wrap='anywhere'] {
    word-break: break-all;
  }
  textarea[data-wrap='off'] {
    white-space: pre;
    overflow-x: auto;
  }
  .grip {
    align-self: flex-end;
  }
  textarea::placeholder,
  input::placeholder,
  .helper {
    color: var(--war-color-on-surface-muted, GrayText);
    opacity: 1;
  }
  input:disabled {
    cursor: not-allowed;
  }
  .field[data-disabled] {
    opacity: 0.6;
    background: var(--war-textbox-disabled-bg, var(--war-textbox-bg));
    color: var(--war-textbox-disabled-fg, var(--war-textbox-fg));
  }
  .field[data-readonly] {
    background: var(--war-textbox-readonly-bg, var(--war-textbox-bg));
  }
  ::slotted(*) {
    color: var(--war-textbox-adornment-color, inherit);
    font-size: var(--war-textbox-adornment-size, inherit);
  }
  .affix {
    color: var(
      --war-textbox-adornment-color,
      var(--war-color-on-surface-muted, GrayText)
    );
    white-space: nowrap;
  }
  .optional,
  .counter {
    color: var(--war-color-on-surface-muted, GrayText);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .counter {
    text-align: end;
    font-variant-numeric: var(
      --war-textbox-counter-font-variant-numeric,
      tabular-nums
    );
  }
  .counter[data-state='warning'] {
    color: var(--war-color-warning, Mark);
  }
  .counter[data-state='over'] {
    color: var(--war-color-danger, Mark);
    font-weight: 600;
  }
  .group {
    display: flex;
    align-items: stretch;
    min-width: 0;
  }

  .group > .field {
    flex: 1;
    min-width: 0;
  }

  .field input {
    min-width: var(--war-textbox-min-input-width, 4ch);
    scroll-margin-block: var(--war-textbox-scroll-margin, 4rem);
  }

  .field {
    flex-wrap: nowrap;
    cursor: text;
  }

  ::slotted([slot='before']) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  ::slotted([slot='after']) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .action {
    min-inline-size: var(--war-textbox-adornment-size, 1.5rem);
    min-block-size: var(--war-textbox-adornment-size, 1.5rem);
  }

  .action {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    min-inline-size: var(--war-textbox-min-target-size, 1.5rem);
    min-block-size: var(--war-textbox-min-target-size, 1.5rem);
    cursor: pointer;
    border-radius: var(--war-radius-sm, 4px);
  }
  .action:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, Highlight);
  }
  .spinner {
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid var(--war-color-border, GrayText);
    border-top-color: var(--war-color-focus-ring, Highlight);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 3s;
    }
  }
  :host([full-width]) {
    display: block;
  }
  :host([variant='filled']) .field {
    background: var(--war-color-surface-muted, ButtonFace);
    border-color: transparent;
  }
  :host([variant='underlined']) .field,
  :host([variant='borderless']) .field {
    border-color: transparent;
    border-radius: 0;
  }
  :host([variant='underlined']) .field {
    border-block-end: 2px solid var(--war-color-border, GrayText);
  }
  :host([size='xs']) .field {
    min-block-size: 1.5rem;
    font-size: 0.75rem;
  }
  :host([size='sm']) .field {
    min-block-size: 2rem;
    font-size: 0.875rem;
  }
  :host([size='lg']) .field {
    min-block-size: 3rem;
    font-size: 1.125rem;
  }
  :host([size='xl']) .field {
    min-block-size: 3.5rem;
    font-size: 1.25rem;
  }
  .helper,
  .error {
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .helper {
    color: var(
      --war-textbox-helper-color,
      var(--war-color-on-surface-muted, GrayText)
    );
    font-size: var(
      --war-textbox-helper-font-size,
      var(--war-font-size-sm, 0.875rem)
    );
    margin-block-start: var(--war-textbox-helper-gap, 0);
    overflow-wrap: anywhere;
  }
  .error {
    color: var(--war-textbox-error-color, var(--war-color-danger, CanvasText));
  }
  input,
  textarea {
    font-family: var(--war-textbox-value-font-family, inherit);
    accent-color: var(--war-textbox-accent, auto);
    caret-color: var(--war-textbox-accent, auto);
  }
  input::placeholder,
  textarea::placeholder {
    color: var(
      --war-textbox-placeholder-color,
      var(--war-color-on-surface-muted, GrayText)
    );
  }
  :host([density='compact']) {
    --war-density-scale: 0.8;
  }
  :host([density='comfortable']) {
    --war-density-scale: 1.2;
  }
  .label-row {
    display: flex;
    align-items: baseline;
    gap: var(--war-space-xs, 4px);
    min-inline-size: 0;
  }
  .hint-text {
    font-size: var(--war-font-size-sm, 0.875rem);
    border: 1px solid var(--war-color-border, GrayText);
    padding: var(--war-space-xs, 4px);
  }
  .root[data-placement='left'],
  .root[data-placement='inline'] {
    grid-template-columns:
      var(--war-textbox-label-width, max-content)
      minmax(0, 1fr);
    column-gap: var(--war-space-sm, 8px);
    align-items: center;
  }
  .root[data-placement='inline'] {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .root[data-placement='left'] > :not(.label-row),
  .root[data-placement='inline'] > :not(.label-row) {
    grid-column: 2;
  }
  .root[data-placement='floating'] {
    position: relative;
  }
  .root[data-placement='floating'] .label-row {
    position: absolute;
    z-index: 1;
    inset-inline-start: var(--war-space-sm, 8px);
    inset-block-start: var(--war-textbox-label-float-offset, 0.55rem);
    pointer-events: none;
    transform-origin: 0 0;
    transition: transform
      calc(var(--war-motion-label-duration, 150ms) * var(--war-motion-scale, 1))
      var(--war-motion-label-easing, ease);
  }
  .root[data-floated] .label-row {
    transform: translateY(-1.1rem)
      scale(var(--war-textbox-label-float-scale, 0.8));
  }
  .root[data-placement='floating'] .field {
    margin-block-start: 0.6rem;
  }
  .root[data-placement='floating'] .label-row {
    margin-block-start: 0.6rem;
  }
  .root[data-placement='floating'] input::placeholder {
    opacity: 0;
  }
  .root[data-floated] input::placeholder {
    opacity: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .field,
    .label-row {
      transition: none;
    }
  }
  :host([theme='high-contrast']) .field {
    background: Canvas;
    color: CanvasText;
    border: var(--war-textbox-border-width-hc, 2px) solid CanvasText;
  }
  @media (forced-colors: active) {
    .field {
      border-color: CanvasText;
    }
    .field:focus-within {
      outline-color: Highlight;
    }
    .field[data-invalid] {
      border-style: dashed;
    }
  }
  .note {
    font-size: var(--war-font-size-sm, 0.875rem);
    color: var(--war-color-on-surface-muted, GrayText);
  }
  .note[data-severity='warning'] {
    color: var(--war-textbox-warning-color, var(--war-color-warning, Mark));
  }
  .note[data-severity='success'] {
    color: var(
      --war-textbox-success-color,
      var(--war-color-success, CanvasText)
    );
  }
  .note[data-severity='info'] {
    color: var(--war-textbox-info-color, var(--war-color-on-surface-muted));
  }
  :host([data-validation-state='warning']) .field {
    border-color: var(
      --war-textbox-warning-border-color,
      var(--war-color-warning, Mark)
    );
  }
  :host([data-validation-state='success']) .field {
    border-color: var(
      --war-textbox-valid-border-color,
      var(--war-color-success, GrayText)
    );
  }
  .error ul {
    margin: 0;
    padding-inline-start: 1.2em;
  }
  input:-webkit-autofill {
    animation: war-autofill-start 1ms;
    box-shadow: 0 0 0 100vmax var(--war-textbox-autofill-bg, Field) inset;
  }
  input:not(:-webkit-autofill) {
    animation: war-autofill-end 1ms;
  }
  @keyframes war-autofill-start {
    from {
      opacity: 1;
    }
  }
  @keyframes war-autofill-end {
    from {
      opacity: 1;
    }
  }
  :host([data-autofilled]) .field {
    background: var(--war-textbox-autofill-bg, Field);
    border-inline-start-width: 4px;
  }
`;
