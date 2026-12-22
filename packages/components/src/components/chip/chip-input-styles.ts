import { css, type CSSResultGroup } from 'lit';
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';

/** Styles of the chip input component. */
export const chipInputStyles: CSSResultGroup = [
  WarElement.styles,
  reducedMotion,
  css`
    :host {
      display: block;
      position: relative;
      --war-chip-input-min-inline-size: 8rem;
    }
    :host([hidden]) {
      display: none;
    }
    [part='base'] {
      display: flex;
      flex-direction: column;
      gap: var(--war-space-xs);
      min-inline-size: 0;
    }
    [part='label'] {
      font-size: var(--war-font-size-sm);
      font-weight: var(--war-font-weight-semibold);
    }
    [part='field'] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--war-space-xs);
      padding: var(--war-space-xs);
      border: var(--war-border-width) solid var(--war-color-border);
      border-radius: var(--war-radius-lg);
      background: var(--war-color-surface);
      cursor: text;
    }
    [part='field']:focus-within {
      outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
        var(--war-focus-ring-color, var(--war-color-focus-ring));
      outline-offset: var(--war-focus-ring-offset, 2px);
    }
    :host([disabled]) [part='field'] {
      background: var(--war-color-disabled);
      color: var(--war-color-on-disabled);
      cursor: default;
    }
    [part='chips'] {
      display: contents;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    [part='item'] {
      display: inline-flex;
      max-inline-size: 100%;
      min-inline-size: 0;
    }
    [part='item'][data-dragging] {
      opacity: 0.5;
    }
    [part='item'][draggable='true'] {
      cursor: grab;
    }
    [part='input'],
    [part='edit'] {
      flex: 1 1 var(--war-chip-input-min-inline-size);
      min-inline-size: var(--war-chip-input-min-inline-size);
      min-block-size: var(--war-control-block-size);
      padding-inline: var(--war-space-xs);
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
    }
    [part='edit'] {
      flex: none;
      border: var(--war-border-width) solid var(--war-color-primary);
      border-radius: var(--war-radius-lg);
    }
    [part='input']:focus-visible {
      outline: none;
    }
    [part='counter'] {
      margin-inline-start: auto;
      font-size: var(--war-font-size-sm);
      font-variant-numeric: tabular-nums;
    }
    [part='counter'][data-full] {
      color: var(--war-color-danger);
      font-weight: var(--war-font-weight-semibold);
    }
    [part='clear'] {
      min-block-size: var(--war-control-block-size);
      padding-inline: var(--war-space-sm);
      border: 0;
      border-radius: var(--war-radius-lg);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--war-font-size-sm);
      text-decoration: underline;
      cursor: pointer;
    }
    [part='clear']:hover {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
    [part='message'] {
      min-block-size: 1lh;
      font-size: var(--war-font-size-sm);
      color: var(--war-color-danger);
    }
    [part='popup'] {
      position: absolute;
      inset-inline: 0;
      z-index: 10;
      margin-block-start: var(--war-space-xs);
      border: var(--war-border-width) solid var(--war-color-border);
      border-radius: var(--war-radius-lg);
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
    }
    [part='popup'] ul {
      margin: 0;
      padding: var(--war-space-xs);
      list-style: none;
    }
    [part='option'] {
      padding: var(--war-space-xs) var(--war-space-sm);
      border-radius: var(--war-radius-lg);
      cursor: pointer;
    }
    [part='option']:hover {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
    [part='option'][aria-selected='true'] {
      background: var(--war-color-primary-container);
      color: var(--war-color-on-primary-container);
    }
    [part='empty'] {
      padding: var(--war-space-xs) var(--war-space-sm);
      font-size: var(--war-font-size-sm);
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
    @media (forced-colors: active) {
      [part='field'],
      [part='popup'] {
        border-color: ButtonText;
      }
      [part='option'][aria-selected='true'] {
        outline: 2px solid Highlight;
      }
    }
  `,
];
