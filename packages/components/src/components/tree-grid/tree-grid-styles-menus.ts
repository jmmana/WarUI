import { css } from 'lit';

/** Styles for the context menu, column menu and quick search of the tree grid. */
export const menuStyles = css`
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
    .menu {
      position: absolute;
      inset-block-start: 2.25rem;
      z-index: 5;
      display: grid;
      gap: 0.5rem;
      padding: 0.5rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
      min-inline-size: 14rem;
    }
    .menu .mbody {
      display: grid;
      gap: 0.25rem;
    }
    .menu .set {
      max-block-size: 10rem;
      overflow: auto;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .menu .mfoot {
      display: flex;
      gap: 0.25rem;
    }
    .qs {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding-block-end: 0.25rem;
    }
    .qs input {
      flex: 1;
      font: inherit;
    }
    .qs-count {
      color: var(--_muted);
      font-variant-numeric: tabular-nums;
    }
`;
