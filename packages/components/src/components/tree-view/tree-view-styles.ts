import { css } from 'lit';

/** Rows, expander, icons and the states of a node. */
export const treeViewStyles = css`
  :host {
    display: block;
    color: var(--war-color-on-surface);
    font-family: var(--war-font-family);
  }
  [part='tree'] {
    min-block-size: 0;
    outline: none;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    box-sizing: border-box;
    min-block-size: var(--war-tree-view-row-height, 2rem);
    padding-inline: calc(
        var(--war-tree-view-indent, 1.25rem) * var(--war-tree-level, 0) +
          0.25rem
      )
      0.5rem;
    border-radius: var(--war-radius-sm, 0.25rem);
    cursor: pointer;
    user-select: none;
  }
  .row:hover {
    background: var(
      --war-tree-view-hover,
      color-mix(in srgb, var(--war-color-on-surface) 8%, transparent)
    );
  }
  .row:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: -2px;
  }
  .row[aria-selected='true'] {
    background: var(
      --war-tree-view-selected,
      var(--war-color-primary-container)
    );
    color: var(--war-color-on-primary-container);
    box-shadow: inset 0 0 0 1px var(--war-color-primary);
  }
  .row[aria-disabled='true'] {
    color: color-mix(in srgb, var(--war-color-on-surface) 45%, transparent);
    cursor: default;
  }
  svg {
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    fill: none;
    stroke: currentcolor;
    stroke-width: 1.4;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  [part='expander'] {
    display: inline-flex;
    flex: none;
    justify-content: center;
    align-items: center;
    inline-size: 1.25rem;
    align-self: stretch;
  }
  [part='expander'] svg {
    transition: rotate 120ms ease;
  }
  .row:dir(rtl) [part='expander'] svg {
    rotate: 180deg;
  }
  .row[aria-expanded='true'] [part='expander'] svg {
    rotate: 90deg;
  }
  .busy::after {
    content: '';
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border: 2px solid var(--war-color-border);
    border-block-start-color: var(--war-color-primary);
    border-radius: 50%;
    animation: spin 700ms linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  [part='icon'] {
    display: inline-flex;
    flex: none;
  }
  [part='icon']:empty {
    display: none;
  }
  [part~='label'] {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  a[part~='label'] {
    color: var(--war-color-primary);
  }
  mark {
    background: var(
      --war-tree-view-match,
      color-mix(in srgb, var(--war-color-warning) 40%, transparent)
    );
    color: inherit;
  }
  [part='status'],
  [part='error'] {
    margin-inline-start: auto;
    font-size: 0.875em;
    color: color-mix(in srgb, var(--war-color-on-surface) 65%, transparent);
    white-space: nowrap;
  }
  .row[aria-selected='true'] a[part~='label'] {
    color: inherit;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
  button {
    font: inherit;
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    padding: 0 0.5rem;
    cursor: pointer;
  }
  [part='empty'],
  [part='load-error'] {
    padding: 0.5rem;
    color: color-mix(in srgb, var(--war-color-on-surface) 65%, transparent);
  }
  @media (pointer: coarse) {
    .row {
      min-block-size: var(--war-tree-view-row-height, 2.75rem);
    }
    [part='expander'] {
      inline-size: 2rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='expander'] svg {
      transition: none;
    }
    .busy::after {
      animation-duration: 2s;
    }
  }
  @media (forced-colors: active) {
    .row[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }
    .row[aria-disabled='true'] {
      color: GrayText;
    }
  }
`;
