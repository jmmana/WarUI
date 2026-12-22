import { css } from 'lit';

/** Field, popup and sheet styles for WarDateTimePicker. */
export const dateTimePickerFieldAndPanelStyles = css`
      :host {
        display: inline-block;
      }
      :host([hidden]),
      :host([data-panel-pending]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding: 0 var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      :host([disabled]) [part='base'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='label'] {
        display: block;
        margin-block-end: var(--war-space-xs);
      }
      [part='description'] {
        font-size: 0.875em;
      }
      [part='base'][data-invalid] {
        border-color: var(--war-color-danger);
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 8rem;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='clear'],
      [part='trigger'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part~='segments'] {
        display: inline-flex;
        flex: 1;
        align-items: center;
      }
      [part='segment'] {
        padding: 0 1px;
        border-radius: var(--war-radius-md);
        outline: none;
        font-variant-numeric: tabular-nums;
      }
      [part='segment'][data-empty] {
        color: var(--war-color-on-disabled);
      }
      [part='segment']:focus {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part='hint'] {
        font-size: var(--war-font-size-sm);
      }
      [part='error'] {
        color: var(--war-color-danger);
        font-size: var(--war-font-size-sm);
      }
      [part='live'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      [part='clear'][data-visibility='hoverOrFocus'] {
        opacity: 0;
      }
      [part='base']:hover [part='clear'],
      [part='base']:focus-within [part='clear'] {
        opacity: 1;
      }
      [part='popup'] {
        position: fixed;
        margin: 0;
        padding: var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
        inline-size: max-content;
        max-inline-size: var(--war-overlay-available-width, 100vw);
      }
      [part='popup'][hidden],
      [part='sheet'][hidden] {
        display: none;
      }
      [part='sheet'] {
        inline-size: 100%;
        max-inline-size: 100%;
        margin: auto 0 0;
        padding: var(--war-space-sm);
        border: 0;
        border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='sheet'][data-presentation='fullscreen'] {
        block-size: 100%;
        max-block-size: 100%;
        border-radius: 0;
      }
      [part='inline'] {
        display: inline-block;
      }
      :focus-visible {
        outline: var(--war-focus-ring-width) solid var(--war-focus-ring-color);
        outline-offset: var(--war-focus-ring-offset);
      }
`;
