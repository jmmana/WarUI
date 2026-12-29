import { css } from 'lit';

/** Admonition, table, raw island and divider styles, loaded with the views that draw them. */
export const mdPanelStyles = css`
  .war-admonition {
    margin-block: 0.75rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--_border);
    border-inline-start: 4px solid var(--_accent, currentColor);
    border-radius: var(--_radius);
  }
  .war-admonition-title {
    margin: 0 0 0.25rem;
    font-weight: 600;
  }
  .war-admonition-icon {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: 0.4em;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.6;
  }
  .table-scroll {
    overflow-x: auto;
    max-inline-size: 100%;
  }
  /* Words stay whole in a cell, so a wide table scrolls instead of shredding them. */
  .table-scroll :is(th, td) {
    overflow-wrap: break-word;
  }
  :host([sticky-table-first-column]) .table-scroll :is(th, td):first-child {
    position: sticky;
    inset-inline-start: 0;
    background: var(--_surface);
  }
  .table-scroll:focus-visible {
    outline: 2px solid var(--_accent, currentColor);
    outline-offset: 2px;
  }
  .align-left {
    text-align: left;
  }
  .align-center {
    text-align: center;
  }
  .align-right {
    text-align: right;
  }
  .preview th,
  .preview td,
  .rich th,
  .rich td {
    border: 1px solid var(--_border);
    padding: 0.25rem 0.5rem;
  }
  .raw-island {
    font-family: var(--_code-font);
    white-space: pre-wrap;
    border: 1px dashed var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem;
    color: var(--_muted);
    user-select: all;
  }
  .base[data-virtualized] .preview > * {
    content-visibility: auto;
    contain-intrinsic-size: auto 3rem;
  }
  .stale {
    position: absolute;
    inset-block-start: 0.25rem;
    inset-inline-end: 0.5rem;
    font-size: 0.75rem;
    color: var(--_muted);
  }
  .divider {
    background: var(--_border);
    cursor: col-resize;
    touch-action: none;
  }
  .panes[data-layout='stacked'] > .divider {
    cursor: row-resize;
  }
  /* A finger needs 24px: a clear strip around the thin line, over the pane edges. */
  @media (pointer: coarse) {
    .divider {
      position: relative;
    }
    .divider::after {
      content: '';
      position: absolute;
      inset: 0 -9px;
      z-index: 1;
    }
    .panes[data-layout='stacked'] > .divider::after {
      inset: -9px 0;
    }
  }
  .divider:focus-visible {
    outline: 2px solid var(--_accent);
  }
  .divider[aria-disabled='true'] {
    cursor: not-allowed;
  }
`;
