import { css } from 'lit';

/** Styles (states) for WarTextBox. */
export const TEXT_BOX_STATES_STYLES = css`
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
  .error ul {
    margin: 0;
    padding-inline-start: 1.2em;
  }
`;
