import { css } from 'lit';

/** Admonition, table, raw island, divider and status styles of the markdown editor. */
export const mdBlockStyles = css`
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
    flex: 0 0 auto;
    inline-size: 6px;
    background: var(--_border);
    cursor: col-resize;
    touch-action: none;
  }
  .panes[data-layout='stacked'] > .divider {
    inline-size: auto;
    block-size: 6px;
    cursor: row-resize;
  }
  .divider:focus-visible {
    outline: 2px solid var(--_accent);
  }
  .divider[aria-disabled='true'] {
    cursor: not-allowed;
  }
  .status {
    padding: 0.125rem 0.5rem;
    color: var(--_muted);
    font-size: 0.75rem;
  }
  .help {
    padding: var(--_pad);
    border-block-start: 1px solid var(--_border);
  }
  .help dt {
    font-weight: 600;
  }
`;
