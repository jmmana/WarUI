import { toneStyles } from '../../base/variants.js';
import { css } from 'lit';

/** Styles of the chip component: controls. */
export const chipControlStyles = css`
  [part='remove']:disabled,
  [part='pin']:disabled,
  [part='menu-button']:disabled {
    cursor: default;
  }
  [part='undo-text'] {
    padding-inline: var(--war-space-sm);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='undo'] {
    flex: none;
    align-self: stretch;
    padding-inline: var(--war-space-sm);
    border: 0;
    border-start-end-radius: inherit;
    border-end-end-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: var(--war-font-weight-semibold);
    text-decoration: underline;
    cursor: pointer;
  }
  [part='undo']:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
  :host([data-removing]) [part='base'] {
    opacity: 0;
    transform: scale(0.9);
    pointer-events: none;
    transition:
      opacity 160ms ease,
      transform 160ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-removing]) [part='base'] {
      transition: none;
    }
  }
  [part='base'] {
    position: relative;
  }
  [part='menu'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    min-inline-size: max-content;
    padding: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-lg);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  [part='menu'][hidden] {
    display: none;
  }
  [part='menu'][data-placement='top'] {
    inset-block-start: auto;
    inset-block-end: 100%;
  }
  [part='menu'][data-align='end'] {
    inset-inline-start: auto;
    inset-inline-end: 0;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :host([selected]) {
    --war-chip-fill: var(--war-color-primary-container);
    --war-chip-text: var(--war-color-on-primary-container);
    --war-chip-stroke: var(--war-color-primary);
  }
  :host([variant='suggestion']) {
    --war-chip-stroke: var(--war-color-border);
  }
  :host([status='active']),
  :host([status='success']) {
    --war-chip-fill: var(--war-color-success-container);
    --war-chip-text: var(--war-color-on-success-container);
    --war-chip-stroke: var(--war-color-success-container);
  }
  :host([status='pending']),
  :host([status='warning']) {
    --war-chip-fill: var(--war-color-warning-container);
    --war-chip-text: var(--war-color-on-warning-container);
    --war-chip-stroke: var(--war-color-warning-container);
  }
  :host([status='failed']),
  :host([status='error']) {
    --war-chip-fill: var(--war-color-danger-container);
    --war-chip-text: var(--war-color-on-danger-container);
    --war-chip-stroke: var(--war-color-danger-container);
  }
  :host([status='info']) {
    --war-chip-fill: var(--war-color-info-container);
    --war-chip-text: var(--war-color-on-info-container);
    --war-chip-stroke: var(--war-color-info-container);
  }
  :host([status='inactive']) {
    --war-chip-fill: var(--war-color-neutral-container);
    --war-chip-text: var(--war-color-on-neutral-container);
    --war-chip-stroke: var(--war-color-neutral-container);
  }
  ${toneStyles('chip')}
  :host([data-invalid]) {
    --war-chip-stroke: var(--war-color-danger);
  }
  :host([shape='pill']) [part='base'] {
    border-radius: calc(var(--war-radius-lg) * 100);
  }
  @media (pointer: coarse) {
    [part='base'] {
      min-block-size: var(--war-touch-target-size, 2.75rem);
    }
    [part='remove'],
    [part='pin'],
    [part='menu-button'],
    [part='undo'] {
      min-inline-size: var(--war-touch-target-size, 2.75rem);
    }
  }
  :host([touch-targets]) [part='base'] {
    min-block-size: var(--war-touch-target-size, 2.75rem);
  }
  :host([touch-targets]) [part='remove'],
  :host([touch-targets]) [part='pin'],
  :host([touch-targets]) [part='menu-button'],
  :host([touch-targets]) [part='undo'] {
    min-inline-size: var(--war-touch-target-size, 2.75rem);
  }
  :host([touch-targets]) [part='label'],
  :host([touch-targets]) [part='secondary'] {
    overflow-wrap: anywhere;
    white-space: normal;
  }
  [part='control']:focus-visible,
  [part='remove']:focus-visible,
  [part='pin']:focus-visible,
  [part='menu-button']:focus-visible,
  [part='undo']:focus-visible {
    outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
      var(--war-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: calc(var(--war-focus-width) * -1);
  }
  :host {
    position: relative;
  }
  [part='control'],
  [part='remove'] {
    transition: background-color 0.15s ease;
  }
  [part='tooltip'] {
    position: absolute;
    z-index: 1;
    inset-block-start: 100%;
    inset-inline-start: 0;
    min-inline-size: max-content;
    max-inline-size: min(20rem, 90vw);
    padding: var(--war-space-xs) var(--war-space-sm);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-lg);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font-size: var(--war-font-size-sm);
    overflow-wrap: anywhere;
    white-space: normal;
    transition: opacity 0.15s ease;
  }
`;
