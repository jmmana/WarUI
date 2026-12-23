import { css } from 'lit';

/** Color tokens, host appearance variants, sizes, and button focus/disabled styles. */
export const splitButtonButtonStyles = css`
  :host([color='primary']) {
    --_accent: var(--war-split-accent, var(--war-color-primary));
    --_on-accent: var(
      --war-split-accent-foreground,
      var(--war-color-on-primary)
    );
    --_soft: var(--war-color-primary-container);
    --_on-soft: var(--war-color-on-primary-container);
  }
  :host([color='neutral']) {
    --_accent: var(--war-split-accent, var(--war-color-neutral));
    --_on-accent: var(
      --war-split-accent-foreground,
      var(--war-color-on-neutral)
    );
    --_soft: var(--war-color-neutral-container);
    --_on-soft: var(--war-color-on-neutral-container);
  }
  :host([color='success']) {
    --_accent: var(--war-split-accent, var(--war-color-success));
    --_on-accent: var(
      --war-split-accent-foreground,
      var(--war-color-on-success)
    );
    --_soft: var(--war-color-success-container);
    --_on-soft: var(--war-color-on-success-container);
  }
  :host([color='warning']) {
    --_accent: var(--war-split-accent, var(--war-color-warning));
    --_on-accent: var(
      --war-split-accent-foreground,
      var(--war-color-on-warning)
    );
    --_soft: var(--war-color-warning-container);
    --_on-soft: var(--war-color-on-warning-container);
  }
  :host([color='danger']) {
    --_accent: var(--war-split-accent, var(--war-color-danger));
    --_on-accent: var(
      --war-split-accent-foreground,
      var(--war-color-on-danger)
    );
    --_soft: var(--war-color-danger-container);
    --_on-soft: var(--war-color-on-danger-container);
  }
  :host {
    --_height: var(--war-split-height, 2.25rem);
    --_pad: var(--war-split-padding-inline, 0.875rem);
    --_font: var(--war-font-size-sm);
    --_radius: var(--war-split-radius, var(--war-radius-md));
    display: inline-block;
    vertical-align: middle;
    max-inline-size: 100%;
    --war-popover-background: var(
      --war-split-menu-bg,
      var(--war-color-surface)
    );
    --war-popover-border-color: var(
      --war-split-menu-border,
      var(--war-color-border)
    );
    --war-popover-shadow: var(--war-split-menu-shadow, var(--war-elevation-md));
    --war-popover-z-index: var(--war-split-z-index, 1000);
  }
  :host([control-size='xs']) {
    --_height: var(--war-split-height, 1.5rem);
    --_pad: var(--war-split-padding-inline, 0.5rem);
    --_font: var(--war-font-size-xs);
  }
  :host([control-size='sm']) {
    --_height: var(--war-split-height, 1.875rem);
    --_pad: var(--war-split-padding-inline, 0.625rem);
  }
  :host([control-size='lg']) {
    --_height: var(--war-split-height, 2.75rem);
    --_pad: var(--war-split-padding-inline, 1.125rem);
    --_font: var(--war-font-size-md);
  }
  :host([control-size='xl']) {
    --_height: var(--war-split-height, 3.25rem);
    --_pad: var(--war-split-padding-inline, 1.375rem);
    --_font: var(--war-font-size-lg);
  }
  :host([shape='pill']) {
    --_radius: var(--war-split-radius, var(--war-radius-full));
  }
  :host([shape='square']) {
    --_radius: var(--war-split-radius, 0);
  }
  :host([full-width]) {
    display: block;
  }
  [part~='base'] {
    display: inline-flex;
    align-items: stretch;
    max-inline-size: 100%;
    border-radius: var(--_radius);
  }
  :host([full-width]) [part~='base'] {
    display: flex;
  }
  :host([full-width]) [part='primary-button'],
  :host([full-width]) [part~='base'] [part~='trigger'][data-solo] {
    flex: 1;
  }
  [part~='base'] button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs);
    box-sizing: border-box;
    min-block-size: var(--_height);
    padding-block: var(--war-space-2xs);
    padding-inline: var(--_pad);
    font: inherit;
    font-size: var(--_font);
    font-weight: var(--war-font-weight-semibold, 600);
    border: 1px solid var(--_accent);
    border-radius: 0;
    background: var(--_accent);
    color: var(--_on-accent);
    cursor: pointer;
    touch-action: manipulation;
  }
  [part~='base'] button:first-child {
    border-start-start-radius: var(--_radius);
    border-end-start-radius: var(--_radius);
  }
  [part~='base'] button:last-child {
    border-start-end-radius: var(--_radius);
    border-end-end-radius: var(--_radius);
  }
  [part~='base'] [part~='trigger']:not([data-solo]) {
    min-inline-size: var(--war-split-trigger-min-width, var(--_height));
    inline-size: var(--war-split-trigger-width, auto);
    padding-inline: var(--war-space-xs);
  }
  :host([appearance='outline']) [part~='base'] button,
  :host([appearance='ghost']) [part~='base'] button {
    background: transparent;
    color: var(--war-color-on-surface);
  }
  :host([appearance='ghost']) [part~='base'] button {
    border-color: transparent;
  }
  :host([appearance='soft']) [part~='base'] button {
    background: var(--_soft);
    border-color: var(--_soft);
    color: var(--_on-soft);
  }
  [part='divider'] {
    align-self: stretch;
    flex: none;
    inline-size: 1px;
    margin-block: var(--war-split-divider-inset, 0);
    background: var(
      --war-split-divider-color,
      color-mix(in srgb, var(--_on-accent) 55%, var(--_accent))
    );
  }
  :host(:not([appearance='solid'])) [part='divider'] {
    background: var(--war-split-divider-color, var(--_accent));
  }
  [part~='base'] button:not(:disabled):hover {
    filter: brightness(0.92);
    box-shadow: var(--war-elevation-sm);
  }
  :host(:is([appearance='outline'], [appearance='ghost']))
    [part~='base']
    button:not(:disabled):hover {
    filter: none;
    background: var(--_soft);
    color: var(--_on-soft);
  }
  [part~='base'] button:not(:disabled):active {
    filter: brightness(0.82);
    box-shadow: none;
    transform: translateY(1px);
  }
  [part~='base'] button:focus-visible,
  [part~='item']:focus-visible {
    position: relative;
    z-index: 1;
    outline: var(--war-focus-width, 2px) solid
      var(--war-split-focus-ring-color, var(--war-color-focus-ring, Highlight));
    outline-offset: var(--war-split-focus-ring-offset, 2px);
  }
  [part~='base'] button:disabled {
    cursor: not-allowed;
    background: var(--war-color-disabled);
    border-color: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
  }
  [part~='base'] button[aria-busy='true'] {
    cursor: progress;
  }
`;
