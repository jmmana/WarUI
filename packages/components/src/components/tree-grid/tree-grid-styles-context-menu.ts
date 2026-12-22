import { css } from 'lit';

/** Styles of the context menu and the column options menu, loaded with them. */
export const contextMenuStyles = css`
  .ctx-menu,
  .ctx-sub {
    position: fixed;
    z-index: 20;
    display: grid;
    padding: 0.25rem;
    min-inline-size: 11rem;
    background: var(--_surface);
    border: 1px solid var(--_border);
  }
  .ctx-sub {
    position: absolute;
    inset-inline-start: 100%;
    inset-block-start: 0;
  }
  .ctx-item {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    padding: 0.25rem 0.5rem;
    cursor: pointer;
    position: relative;
  }
  .ctx-item:focus-visible,
  .ctx-item:hover {
    outline: 2px solid var(--_focus, currentColor);
    outline-offset: -2px;
  }
  .ctx-item[aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
  .ctx-shortcut {
    margin-inline-start: auto;
    opacity: 0.7;
  }
  .ctx-sep {
    border-block-start: 1px solid var(--_border);
    margin-block: 0.25rem;
  }
`;
