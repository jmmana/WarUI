import { css } from 'lit';

/** Styles of the toggle group: layout, joined buttons and orientation. */
export const toggleGroupStyles = css`
      :host {
        display: inline-flex;
        flex-direction: row;
        gap: var(--war-space-xs);
        max-inline-size: 100%;
      }
      :host([wrap]) {
        flex-wrap: wrap;
        row-gap: var(--war-space-xs);
      }
      :host([orientation='vertical']) {
        flex-direction: column;
      }
      :host([equal-width]) {
        display: flex;
      }
      :host([equal-width]) ::slotted(*) {
        flex: 1 1 0;
        min-inline-size: 0;
        --war-toggle-button-inline-size: 100%;
      }
      :host([attached]) {
        gap: 0;
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(*:not(:first-child)) {
        margin-inline-start: calc(-1 * var(--war-border-width));
        --war-toggle-button-radius: 0;
      }
      :host([attached][orientation='vertical']) ::slotted(*:not(:first-child)) {
        margin-block-start: calc(-1 * var(--war-border-width));
        --war-toggle-button-radius: 0;
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(*:first-child:not(:last-child)) {
        --war-toggle-button-radius: var(--war-radius-md) 0 0
          var(--war-radius-md);
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(*:last-child:not(:first-child)) {
        --war-toggle-button-radius: 0 var(--war-radius-md) var(--war-radius-md)
          0;
      }
      :host([attached][orientation='vertical'])
        ::slotted(*:first-child:not(:last-child)) {
        --war-toggle-button-radius: var(--war-radius-md) var(--war-radius-md) 0
          0;
      }
      :host([attached][orientation='vertical'])
        ::slotted(*:last-child:not(:first-child)) {
        --war-toggle-button-radius: 0 0 var(--war-radius-md)
          var(--war-radius-md);
      }
    `;
