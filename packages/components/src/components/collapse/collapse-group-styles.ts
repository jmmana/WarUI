import { css } from 'lit';

/** Styles of the accordion group. */
export const collapseGroupStyles = css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='group'],
      .items {
        display: grid;
        gap: var(--war-space-sm, 0.5rem);
      }
      [part='controls'],
      .actions {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
        flex-wrap: wrap;
        align-items: center;
      }
      [part='controls'] {
        margin-block-end: var(--war-space-sm, 0.5rem);
      }
      .item {
        min-inline-size: 0;
      }
      .item[hidden] {
        display: none;
      }
      :host([variant='bordered']) [part='group'],
      :host([variant='card']) .item,
      :host([variant='card']) ::slotted(war-collapse) {
        border: 1px solid var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md, 0.25rem);
        padding: var(--war-space-xs, 0.25rem);
      }
      :host([variant='flush']) [part='group'],
      :host([variant='flush']) .items {
        gap: 0;
      }
      :host([ghost]) [part='group'],
      :host([ghost]) .item,
      :host([ghost]) ::slotted(war-collapse) {
        border-color: transparent;
      }
      :host([ghost]) war-collapse,
      :host([ghost]) ::slotted(war-collapse),
      :host([variant='flush']) war-collapse,
      :host([variant='flush']) ::slotted(war-collapse) {
        --war-collapse-trigger-border: 0;
        --war-collapse-trigger-background: transparent;
      }
      @media (forced-colors: active) {
        mark {
          forced-color-adjust: none;
          color: HighlightText;
          background: Highlight;
        }
      }
    `;
