import { css } from 'lit';

/** Styles of the FAB tooltip, confirm, undo, text alternative and reduced-motion parts. */
export const FAB_OVERLAY_STYLES = css`
    :host([data-permission-hidden]) {
      display: none;
    }
    :host([motion='reduce']) * {
      transition: none !important;
      animation: none !important;
    }
    [part='tooltip'] {
      pointer-events: auto;
    }
    /* Bridges the gap so the pointer can move onto the tooltip. */
    [part='tooltip']::before {
      content: '';
      position: absolute;
      z-index: -1;
      inset: -10px;
    }
    [part='confirm'],
    [part='undo'],
    [part='text-alternative'] {
      position: absolute;
      z-index: 4;
      inset-inline-end: 0;
      inline-size: max-content;
      max-inline-size: 16rem;
      border: var(--war-border-width, 1px) solid var(--war-color-border);
      border-radius: var(--war-radius-sm, 4px);
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      font-size: var(--war-font-size-sm);
    }
    [part='confirm'],
    [part='undo'] {
      inset-block-end: calc(100% + 8px);
      padding: var(--war-space-sm, 8px);
    }
    [part='text-alternative'] {
      inset-block-start: calc(100% + 8px);
      padding: var(--war-space-xs, 4px);
    }
    [part='confirm'] button,
    [part='undo'] {
      font: inherit;
      cursor: pointer;
    }
    [part='confirm'] button {
      min-block-size: 32px;
      margin-inline-end: 6px;
    }
    :host([writing-mode^='vertical']) [part='base'][data-extended] {
      flex-direction: column;
      block-size: auto;
      min-block-size: var(--war-fab-size-effective);
      inline-size: var(--war-fab-size-effective);
      padding: var(--war-space-md, 16px) 0;
    }
    :host([writing-mode='vertical-rl']) [part='label'] {
      writing-mode: vertical-rl;
    }
    :host([writing-mode='vertical-lr']) [part='label'] {
      writing-mode: vertical-lr;
    }
    :host([writing-mode^='vertical']) [part='label'] {
      max-inline-size: var(--war-fab-label-max-inline-size, 16rem);
      line-height: var(--war-fab-line-height, 1.6);
    }
    [part='base'][data-error] {
      outline: 3px solid var(--war-color-danger);
      outline-offset: 2px;
    }
`;
