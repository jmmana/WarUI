import { css } from 'lit';

/** Styles (layout) for WarIconButtonGroup. */
export const ICON_BUTTON_GROUP_LAYOUT_STYLES = css`
      :host {
        display: inline-flex;
        position: relative;
        max-inline-size: 100%;
      }
      [part='items'] {
        display: inline-flex;
        flex-direction: inherit;
        gap: var(--war-space-xs);
      }
      :host([orientation='vertical']),
      :host([orientation='vertical']) [part='items'] {
        flex-direction: column;
      }
      :host([attached]),
      :host([attached]) [part='items'] {
        gap: 0;
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(:not(:first-child)),
      :host([attached]:not([orientation='vertical'])) .item:not(:first-child) {
        margin-inline-start: calc(-1 * var(--war-border-width));
        --war-icon-button-radius: 0;
      }
      :host([attached][orientation='vertical']) ::slotted(:not(:first-child)),
      :host([attached][orientation='vertical']) .item:not(:first-child) {
        margin-block-start: calc(-1 * var(--war-border-width));
        --war-icon-button-radius: 0;
      }
      [hidden] {
        display: none !important;
      }
      [part='menu'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-end: 0;
        z-index: 10;
        display: grid;
        min-inline-size: 8rem;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid
          var(--war-color-outline, currentColor);
        border-radius: var(--war-radius-md);
      }
      [part='menu'] button {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: var(--war-space-xs) var(--war-space-sm);
        text-align: start;
        cursor: pointer;
      }
`;
