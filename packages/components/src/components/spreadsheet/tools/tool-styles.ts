import { css } from 'lit';

/** The floating panel of find, filter, format and rules. */
export const toolStyles = css`
  .panel {
    position: absolute;
    z-index: 10;
    inset-block-start: 4px;
    inset-inline-end: 4px;
    box-sizing: border-box;
    inline-size: min(280px, calc(100% - 8px));
    max-block-size: calc(100% - 8px);
    overflow: auto;
    padding: 8px;
    border: 1px solid var(--war-spreadsheet-border-color-strong);
    border-radius: var(--war-radius-md, 6px);
    background: var(--war-spreadsheet-background);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.2);
  }
  .panel-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .panel form,
  .panel fieldset {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-block-start: 8px;
  }
  .panel fieldset {
    max-block-size: 200px;
    overflow: auto;
    min-inline-size: 0;
  }
  .panel label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .panel fieldset label {
    justify-content: flex-start;
  }
  .panel input:not([type]),
  .panel input[type='text'],
  .panel input[type='number'],
  .panel select {
    min-block-size: 28px;
    max-inline-size: 100%;
    background: var(--war-spreadsheet-background);
    border: 1px solid var(--war-spreadsheet-border-color);
    border-radius: 4px;
  }
  .panel ul {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
  }
  .panel li {
    display: flex;
    justify-content: space-between;
    gap: 6px;
  }
`;
