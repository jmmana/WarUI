/** The buttons, editors and dialog of the table view. */
import { css } from 'lit';

export const tableStyles = css`
  .root {
    position: relative;
  }
  .view-toggle {
    display: flex;
    gap: 4px;
  }
  .cell-editor {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
    color: inherit;
    background: var(--war-color-surface);
  }
  .cell-editor[aria-invalid='true'] {
    border: 2px solid var(--war-color-danger);
  }
  .link-picker {
    position: absolute;
    z-index: 11;
    inset-block-start: 8px;
    inset-inline-end: 8px;
    max-block-size: calc(100% - 16px);
    max-inline-size: calc(100% - 16px);
    overflow: auto;
    padding: 8px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 8px);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  .link-picker div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding-block: 2px;
  }
  .link-picker button,
  .link-picker select {
    font: inherit;
    min-block-size: 28px;
    margin-inline-end: 4px;
  }
`;
