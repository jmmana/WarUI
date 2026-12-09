import { css } from 'lit';

export const dropdownButtonStyles = css`
  :host {
    --_height: var(--war-dropdown-button-height, 2.25rem);
    --_radius: var(--war-dropdown-button-radius, var(--war-radius-md));
    --_pad: var(--war-dropdown-button-padding-inline, 0.875rem);
    line-height: var(--war-dropdown-button-line-height, 1.4);
  }
  :host([control-size='xs']) {
    --_height: var(--war-dropdown-button-height, 1.5rem);
    --_pad: var(--war-dropdown-button-padding-inline, 0.5rem);
  }
  :host([control-size='sm']) {
    --_height: var(--war-dropdown-button-height, 1.875rem);
    --_pad: var(--war-dropdown-button-padding-inline, 0.625rem);
  }
  :host([control-size='lg']) {
    --_height: var(--war-dropdown-button-height, 2.75rem);
    --_pad: var(--war-dropdown-button-padding-inline, 1.125rem);
  }
  :host([control-size='xl']) {
    --_height: var(--war-dropdown-button-height, 3.25rem);
    --_pad: var(--war-dropdown-button-padding-inline, 1.375rem);
  }
  :host([density='compact']) {
    --_height: var(--war-dropdown-button-height, 1.75rem);
    --war-dropdown-item-height: 1.5rem;
  }
  :host([density='spacious']) {
    --_height: var(--war-dropdown-button-height, 3rem);
    --war-dropdown-item-height: 2.75rem;
  }
  :host([touch-targets]) {
    --_height: var(--war-dropdown-button-height, 2.75rem);
    --war-dropdown-item-height: 2.75rem;
    --war-split-menu-item-min-height: 2.75rem;
  }
  [part~='base'] {
    font-size: calc(1em * var(--war-dropdown-button-font-scale, 1));
    font-family: var(--war-dropdown-button-font-family, inherit);
  }
  :host([data-icon-only]) [part='text'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    clip-path: inset(50%);
  }
  :host([data-icon-only]) [part='chevron'] {
    display: none;
  }
  :host([theme='high-contrast']) [part~='base'] button {
    background: Canvas;
    color: CanvasText;
    border: 2px solid CanvasText;
  }
  :host([writing-mode='vertical-rl']) [part~='base'] {
    writing-mode: vertical-rl;
  }
  [part='live'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
