import { css } from 'lit';
import { chromeStyles } from './spreadsheet-chrome-styles.js';

const gridStyles = css`
  .body {
    position: relative;
    min-block-size: 0;
    flex: 1;
  }
  .scroller {
    position: absolute;
    inset: 0;
    overflow: auto;
    overscroll-behavior: contain;
    outline: none;
  }
  .scroller:focus-visible {
    outline: var(--war-focus-ring-width, 2px) solid
      var(--war-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: -2px;
  }
  .stage {
    position: sticky;
    top: 0;
    inset-inline-start: 0;
    overflow: hidden;
    user-select: none;
  }
  .row {
    position: absolute;
    inset-inline: 0;
  }
  .cell,
  .column-header,
  .row-header,
  .corner {
    position: absolute;
    box-sizing: border-box;
    display: flex;
    overflow: hidden;
    white-space: pre;
    border-inline-end: 1px solid var(--war-spreadsheet-border-color);
    border-block-end: 1px solid var(--war-spreadsheet-border-color);
    background: var(--war-spreadsheet-background);
  }
  .cell {
    align-items: flex-end;
    padding-inline: 4px;
    line-height: 20px;
  }
  .cell.number {
    justify-content: flex-end;
  }
  .cell.boolean,
  .cell.error {
    justify-content: center;
  }
  .cell.error {
    color: var(--war-color-danger);
  }
  .cell.last-frozen-row {
    border-block-end: 2px solid var(--war-spreadsheet-border-color-strong);
  }
  .cell.last-frozen-column {
    border-inline-end: 2px solid var(--war-spreadsheet-border-color-strong);
  }
  .cell.frozen-row,
  .cell.frozen-column {
    z-index: 2;
  }
  .cell.frozen-row.frozen-column {
    z-index: 3;
  }
  .cell.selected {
    box-shadow: inset 0 0 0 100vmax var(--war-spreadsheet-selection-color);
  }
  .cell.found {
    text-decoration: underline 2px var(--war-color-warning);
  }
  .cell.active {
    box-shadow: inset 0 0 0 2px var(--war-spreadsheet-accent-color);
  }
  .column-header,
  .row-header,
  .corner {
    align-items: center;
    justify-content: center;
    background: var(--war-spreadsheet-header-background);
    color: var(--war-spreadsheet-header-color);
    z-index: 6;
  }
  .column-header {
    block-size: 100%;
  }
  .column-header.frozen-column {
    z-index: 7;
  }
  .row-header {
    inset-inline-start: 0;
    inline-size: 48px;
    block-size: 100%;
    z-index: 4;
  }
  .row-header.frozen-row {
    z-index: 5;
  }
  .column-header.selected,
  .row-header.selected {
    font-weight: 700;
    color: var(--war-spreadsheet-accent-color);
  }
  .corner {
    inset-inline-start: 0;
    inline-size: 48px;
    block-size: 100%;
    z-index: 8;
  }
  .resizer {
    position: absolute;
    touch-action: none;
  }
  .resizer.column {
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 6px;
    cursor: col-resize;
  }
  .resizer.row {
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 5px;
    cursor: row-resize;
  }
  .outline {
    position: absolute;
    box-sizing: border-box;
    border: 2px solid var(--war-spreadsheet-accent-color);
    pointer-events: none;
    z-index: 3;
  }
  .outline.preview {
    border-style: dashed;
  }
  .fill-handle {
    position: absolute;
    inset-inline-end: -4px;
    inset-block-end: -4px;
    inline-size: 8px;
    block-size: 8px;
    background: var(--war-spreadsheet-accent-color);
    pointer-events: auto;
    cursor: crosshair;
    touch-action: none;
  }
  @media (pointer: coarse) {
    .fill-handle {
      inline-size: 16px;
      block-size: 16px;
      inset-inline-end: -8px;
      inset-block-end: -8px;
    }
  }
  .editor {
    position: absolute;
    box-sizing: border-box;
    z-index: 9;
    margin: 0;
    padding-inline: 3px;
    border: 2px solid var(--war-spreadsheet-accent-color);
    background: var(--war-spreadsheet-background);
    color: inherit;
    font: inherit;
    line-height: 20px;
    resize: none;
    overflow: hidden;
    field-sizing: content;
    white-space: pre;
  }
  .editor[aria-invalid='true'] {
    border-color: var(--war-color-danger);
  }
  .note-mark {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    border: 4px solid transparent;
    border-block-start-color: var(--war-color-warning);
    border-inline-end-color: var(--war-color-warning);
  }
  .note {
    position: absolute;
    z-index: 9;
    max-inline-size: 220px;
    padding: 6px 8px;
    white-space: pre-wrap;
    border: 1px solid var(--war-spreadsheet-border-color-strong);
    border-radius: 4px;
    background: var(--war-spreadsheet-background);
    box-shadow: 0 4px 12px rgb(0 0 0 / 0.18);
  }
  @media (forced-colors: active) {
    .cell.selected {
      background: Highlight;
      color: HighlightText;
    }
    .cell.active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;

export const spreadsheetStyles = [chromeStyles, gridStyles];
