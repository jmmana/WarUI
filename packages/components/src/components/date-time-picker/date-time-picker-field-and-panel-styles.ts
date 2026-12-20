import { css } from 'lit';

/** Field, popup and calendar panel styles for WarDateTimePicker. */
export const dateTimePickerFieldAndPanelStyles = css`
      :host {
        display: inline-block;
      }
      :host([hidden]) {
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
      .panel {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      .panel[data-layout='side-by-side'] .body {
        display: flex;
        gap: var(--war-space-sm);
      }
      .panel[data-layout='stacked'] .body {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      .panel[data-variant='mobile'] .cell,
      .panel[data-variant='mobile'] button {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs);
      }
      .dropdowns {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      .dropdowns select {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
      }
      .title {
        font-weight: var(--war-font-weight-semibold);
      }
      .row {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: 1fr;
        text-align: center;
      }
      .cells {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: var(--war-space-xs);
      }
      .cell {
        border: var(--war-border-width) solid transparent;
        border-radius: var(--war-radius-md);
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs);
        cursor: pointer;
      }
      .cell[data-outside] {
        opacity: 0.6;
      }
      .cell[data-today] {
        border-color: var(--war-color-border);
      }
      .cell[data-selected],
      .column [data-selected],
      .modes [aria-pressed='true'],
      .tabs [aria-selected='true'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      .cell:disabled {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      .row[data-hidden-header] {
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        position: absolute;
      }
      .cell[data-today] {
        font-weight: var(--war-font-weight-semibold);
      }
      .cell.placeholder {
        pointer-events: none;
      }
      button.week-number {
        border: 0;
        background: transparent;
        font: inherit;
        cursor: pointer;
      }
      @media (hover: hover) {
        .cell:hover:not(:disabled):not([data-selected]) {
          background: var(
            --war-color-surface-hover,
            color-mix(in srgb, currentColor 10%, transparent)
          );
        }
      }
      .cell:focus-visible {
        outline: 2px solid var(--war-color-focus-ring, currentColor);
        outline-offset: 1px;
      }
      @media (forced-colors: active) {
        .cell[data-selected] {
          forced-color-adjust: none;
          background: var(--war-color-primary);
          color: var(--war-color-on-primary);
        }
        .cell[data-today] {
          outline: 2px solid var(--war-color-on-surface);
        }
      }
      .week-number {
        color: var(--war-color-on-disabled);
        font-size: var(--war-font-size-sm);
      }
      .time {
        display: flex;
        gap: var(--war-space-xs);
      }
      .column {
        display: flex;
        flex-direction: column;
        max-block-size: 14rem;
        overflow-y: auto;
      }
      .column button {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs);
        cursor: pointer;
      }
      .modes,
      .tabs,
      .footer {
        display: flex;
        gap: var(--war-space-xs);
      }
      .footer {
        justify-content: flex-end;
      }
      :focus-visible {
        outline: var(--war-focus-ring-width) solid var(--war-focus-ring-color);
        outline-offset: var(--war-focus-ring-offset);
      }
`;
