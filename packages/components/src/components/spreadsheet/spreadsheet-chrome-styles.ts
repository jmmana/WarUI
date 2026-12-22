import { css } from 'lit';

/** The frame, the toolbar, the formula bar, the tabs and the status bar. */
export const chromeStyles = css`
  :host {
    --war-spreadsheet-background: var(--war-color-surface);
    --war-spreadsheet-color: var(--war-color-on-surface);
    --war-spreadsheet-border-color: var(--war-color-border-subtle);
    --war-spreadsheet-border-color-strong: var(--war-color-border);
    --war-spreadsheet-header-background: color-mix(
      in srgb,
      var(--war-color-on-surface) 7%,
      var(--war-color-surface)
    );
    --war-spreadsheet-header-color: var(--war-color-on-surface);
    --war-spreadsheet-accent-color: var(--war-color-primary);
    --war-spreadsheet-selection-color: color-mix(
      in srgb,
      var(--war-color-primary) 14%,
      transparent
    );
    display: flex;
    flex-direction: column;
    block-size: var(--war-spreadsheet-height, 480px);
    min-inline-size: 0;
    overflow: hidden;
    border: 1px solid var(--war-spreadsheet-border-color);
    border-radius: var(--war-radius-md, 6px);
    background: var(--war-spreadsheet-background);
    color: var(--war-spreadsheet-color);
    font-size: 13px;
  }
  :host([hidden]) {
    display: none;
  }
  button,
  select,
  input {
    font: inherit;
    color: inherit;
  }
  button,
  select,
  input[type='text'],
  .rename,
  .colour {
    box-sizing: border-box;
    min-block-size: 28px;
    border: 1px solid var(--war-spreadsheet-border-color);
    border-radius: 4px;
    background: var(--war-spreadsheet-background);
  }
  button {
    min-inline-size: 28px;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  button[aria-pressed='true'],
  [role='tab'][aria-selected='true'] {
    border-color: var(--war-spreadsheet-accent-color);
    color: var(--war-spreadsheet-accent-color);
    font-weight: 700;
  }
  :is(button, select, input):focus-visible,
  .colour:focus-within {
    outline: var(--war-focus-ring-width, 2px) solid
      var(--war-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: 1px;
  }
  .toolbar,
  .tabs,
  .tablist,
  .status,
  .bar {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .toolbar.expanded {
    flex-wrap: wrap;
    max-block-size: 50%;
    overflow-y: auto;
  }
  .toolbar,
  .bar,
  .tabs,
  .status {
    padding: 4px 6px;
    flex: none;
    border-block-end: 1px solid var(--war-spreadsheet-border-color);
  }
  .toolbar {
    container-type: inline-size;
    overflow-x: auto;
  }
  .group {
    display: flex;
    flex: none;
    align-items: center;
    gap: 2px;
  }
  .separator {
    align-self: stretch;
    margin-inline: 3px;
    border-inline-start: 1px solid var(--war-spreadsheet-border-color-strong);
  }
  .toolbar button {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding-inline: 5px;
  }
  .toolbar svg {
    inline-size: 16px;
    block-size: 16px;
  }
  .toolbar:dir(rtl) [data-command$='do'] svg {
    transform: scaleX(-1);
  }
  .toolbar .more {
    display: none;
    margin-inline-start: auto;
  }
  @container (max-width: 720px) {
    .toolbar .more {
      display: inline-flex;
      position: sticky;
      inset-inline-end: 0;
      background: var(--war-spreadsheet-background);
    }
    .toolbar:not(.expanded) .extra {
      display: none;
    }
  }
  .colour {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding-inline: 4px;
  }
  .colour input {
    inline-size: 20px;
    block-size: 20px;
    padding: 0;
    border: 0;
    background: none;
  }
  .name-box {
    inline-size: 84px;
    min-inline-size: 0;
  }
  .fx {
    font-style: italic;
    color: var(--war-spreadsheet-header-color);
  }
  .formula-input {
    flex: 1;
    min-inline-size: 0;
  }
  .tabs {
    border-block-start: 1px solid var(--war-spreadsheet-border-color);
  }
  .tablist {
    overflow-x: auto;
    min-inline-size: 0;
  }
  [role='tab'],
  .rename {
    flex: none;
    padding-inline: 10px;
    white-space: nowrap;
  }
  .rename {
    inline-size: 120px;
  }
  .status {
    justify-content: flex-end;
    flex-wrap: wrap;
    min-block-size: 20px;
    border: 0;
    color: var(--war-spreadsheet-header-color);
  }
  .message {
    margin-inline-end: auto;
  }
  [role='alert'] {
    color: var(--war-color-danger);
    padding: 4px 8px;
  }
  @media (pointer: coarse) {
    button,
    select,
    input[type='text'] {
      min-block-size: 36px;
    }
    button {
      min-inline-size: 36px;
    }
  }
`;
