import { css } from 'lit';

/** Styles (field) for WarTextBox. */
export const TEXT_BOX_FIELD_STYLES = css`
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
`;
