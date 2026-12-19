import { css } from 'lit';

/** Styles (layout) for WarToastCenter. */
export const TOAST_CENTER_LAYOUT_STYLES = css`
    :host {
      display: block;
    }
    [part='panel'] {
      display: flex;
      flex-direction: column;
      max-block-size: var(--war-toast-center-height, 24rem);
      min-inline-size: 16rem;
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      border: var(--war-border-width) solid var(--war-color-border);
      border-radius: var(--war-radius-md);
    }
    :host([placement='popover']),
    :host([placement='drawer']) {
      position: relative;
      display: inline-block;
    }
    :host([placement='popover']) [part='panel'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-end: 0;
      z-index: 1;
    }
    :host([placement='drawer']) [part='panel'] {
      position: fixed;
      inset-block: 0;
      inset-inline-end: 0;
      max-block-size: none;
      z-index: 1;
    }
    :host(:not([open])[placement='popover']) [part='panel'],
    :host(:not([open])[placement='drawer']) [part='panel'] {
      display: none;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      gap: var(--war-space-sm);
      align-items: center;
      padding: var(--war-space-sm);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      overflow: auto;
    }
    [part='entry'] {
      display: flex;
      gap: var(--war-space-sm);
      align-items: center;
      padding: var(--war-space-sm);
      min-block-size: var(--war-toast-center-row, 3rem);
      box-sizing: border-box;
    }
    [part='entry'][data-unread] {
      font-weight: bold;
    }
    [part='entry'] .text {
      flex: 1;
      min-inline-size: 0;
    }
    [part='group'] {
      font-size: var(--war-font-size-sm);
      padding: var(--war-space-sm);
      opacity: 0.7;
    }
    .spacer-top {
      block-size: var(--war-toast-center-top, 0px);
    }
    .spacer-bottom {
      block-size: var(--war-toast-center-bottom, 0px);
    }
    [part='empty'] {
      padding: var(--war-space-md);
    }
    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    button {
      font: inherit;
      color: inherit;
      background: transparent;
      border: var(--war-border-width) solid currentColor;
      border-radius: var(--war-radius-md);
      cursor: pointer;
    }
`;
