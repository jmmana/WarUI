import { css } from 'lit';

/** Styles for the column filter menu and quick search of the tree grid. */
export const menuStyles = css`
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
