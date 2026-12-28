import { css } from 'lit';

/** Styles for the theme base group of the picker. */
export const themeBaseStyles = css`
  :host([color-scheme='light']),
  :host([color-scheme='dark']),
  :host([color-scheme='auto']) {
    --war-color-surface: var(--war-color-surface);
    --war-color-on-surface: var(--war-color-on-surface);
    --war-color-border: var(--war-color-on-disabled);
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
  }
  :host([color-scheme='light']) {
    color-scheme: light;
  }
  :host([color-scheme='dark']) {
    color-scheme: dark;
  }
  :host([color-scheme='auto']) {
    color-scheme: light dark;
  }
  [part='base'] {
    border-radius: var(--war-dtp-radius, var(--war-radius-md));
  }
  :host([appearance='filled']) [part='base'] {
    background: color-mix(in srgb, var(--war-color-on-surface) 8%, transparent);
    border-color: transparent;
  }
  :host([appearance='borderless']) [part='base'] {
    border-color: transparent;
  }
  :host([size='sm']) {
    font-size: 0.8125rem;
  }
  :host([size='lg']) {
    font-size: 1.125rem;
  }
  .cell {
    min-inline-size: var(--war-dtp-cell-size, 2rem);
    min-block-size: var(--war-dtp-cell-size, 2rem);
    border-radius: var(--war-dtp-radius, var(--war-radius-md));
  }
  :host([density='compact']) .cell {
    --war-dtp-cell-size: 1.5rem;
    padding: 0;
  }
  :host([density='comfortable']) .cell {
    --war-dtp-cell-size: 2.5rem;
  }
  .panel {
    font-family: var(--war-dtp-font-family, inherit);
    font-size: var(--war-dtp-font-size, inherit);
  }
  .title {
    font-weight: var(
      --war-dtp-title-weight,
      var(--war-font-weight-semibold, 600)
    );
  }
  .cell:focus-visible,
  [part='input']:focus-visible {
    outline: var(--war-dtp-focus-width, 2px) solid
      var(
        --war-dtp-focus-color,
        var(--war-color-focus-ring, var(--war-color-on-surface))
      );
    outline-offset: var(--war-dtp-focus-offset, 1px);
  }
  :host([focus-visible-only='false']) :is(button, [part='input']):focus {
    outline: var(--war-dtp-focus-width, 2px) solid
      var(
        --war-dtp-focus-color,
        var(--war-color-focus-ring, var(--war-color-on-surface))
      );
    outline-offset: var(--war-dtp-focus-offset, 1px);
  }
  :host([accent]) .cell[data-selected],
  :host([accent]) [part='confirm'] {
    color-scheme: light;
    background: var(--war-dtp-accent);
    color: var(--war-dtp-on-accent);
  }
  [part='base'][data-invalid] {
    border-color: var(--war-dtp-invalid-color, var(--war-color-danger));
  }
  [part='error'] {
    color: var(--war-dtp-invalid-color, var(--war-color-danger));
  }
  [part='popup'] {
    box-shadow: var(--war-dtp-elevation, var(--war-elevation-md));
    z-index: var(--war-dtp-z, 1000);
    border-radius: var(--war-dtp-radius, var(--war-radius-md));
  }
  [part='popup']:not([hidden]) .panel,
  [part='sheet']:not([hidden]) .panel {
    animation: war-dtp-in var(--war-dtp-motion, 160ms)
      var(--war-dtp-easing, ease-out);
  }
  @keyframes war-dtp-in {
    from {
      opacity: 0;
      transform: translateY(var(--war-dtp-motion-offset, 4px));
    }
  }
  :host([no-animation]) * {
    animation: none !important;
    transition: none !important;
  }
  .cell[data-weekend] {
    background: color-mix(in srgb, var(--war-color-on-surface) 7%, transparent);
  }
  .cell .second {
    display: block;
    font-size: 0.65em;
    opacity: 0.75;
  }
`;
