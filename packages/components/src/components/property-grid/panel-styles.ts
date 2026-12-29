import { css } from 'lit';

/** The splitter and the bar of a resizable or collapsible panel. */
export const panelStyles = css`
  .help-frame {
    display: flex;
    flex-direction: column;
    flex: 0 1 auto;
    min-block-size: 0;
    min-inline-size: 0;
  }
  .split > .help-frame {
    flex: 1 1 10rem;
    flex-direction: row;
    align-self: stretch;
  }
  .help-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-block-size: 0;
    min-inline-size: 0;
  }
  .help-frame [part='description'] {
    max-inline-size: 100%;
  }
  .help-frame [part='description'][hidden] {
    display: none;
  }
  [part='description-splitter'] {
    flex: none;
    block-size: 0.375rem;
    background: var(--war-color-border);
    cursor: row-resize;
    touch-action: none;
  }
  .split [part='description-splitter'] {
    block-size: auto;
    inline-size: 0.375rem;
    cursor: col-resize;
  }
  /* A finger needs 24px: a clear strip around the thin line. */
  @media (pointer: coarse) {
    [part='description-splitter'] {
      position: relative;
    }
    [part='description-splitter']::after {
      content: '';
      position: absolute;
      inset: -9px 0;
      z-index: 1;
    }
    .split [part='description-splitter']::after {
      inset: 0 -9px;
    }
  }
  [part='description-splitter']:focus-visible {
    outline: 2px solid var(--war-color-primary);
  }
  [part='validation'] {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  [part='validation'] [data-severity='error'] {
    color: var(--war-color-danger, inherit);
  }
  [part='description-toggle'] {
    inline-size: 100%;
    padding: var(--war-space-1, 0.25rem) var(--war-space-3, 0.75rem);
    border: 0;
    border-block-start: 1px solid var(--war-color-border);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
`;
