import { css } from 'lit';

/** Styles for the selection markers, pager, empty state and spinner of the tree grid. */
export const selectionStyles = css`
    mark {
      background: color-mix(in srgb, var(--_accent) 35%, transparent);
      color: inherit;
      text-decoration: underline;
    }
    .row[data-active-match] mark {
      background: color-mix(in srgb, var(--_accent) 70%, transparent);
      outline: 1px solid var(--_accent);
    }
    .row[data-active-match] {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
    }
    .war-context-row {
      color: var(--_muted);
      font-style: italic;
    }
    .count-badge {
      margin-inline-start: 0.5rem;
      padding-inline: 0.4rem;
      border: 1px solid var(--_border);
      border-radius: 1em;
      font-size: 0.75em;
      color: var(--_muted);
    }
    .sel-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: max(24px, var(--_target, 0px));
      min-block-size: max(24px, var(--_target, 0px));
      cursor: pointer;
    }
    .sel-box[aria-disabled='true'] {
      cursor: not-allowed;
      opacity: 0.5;
    }
    .row.selected {
      background: color-mix(in srgb, var(--_accent) 18%, transparent);
    }
    .cell[aria-selected='true'] {
      background: color-mix(in srgb, var(--_accent) 25%, transparent);
      outline: 1px solid var(--_accent);
      outline-offset: -1px;
    }
    .sel-count,
    .sel-dot {
      margin-inline-start: 0.5rem;
      font-size: 0.75em;
      color: var(--_muted);
    }
    .sel-summary,
    .pager {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding-block: 0.25rem;
      color: var(--_muted);
    }
    .empty {
      padding: 1rem;
      color: var(--_muted);
    }
    .spin {
      inline-size: 0.8rem;
      block-size: 0.8rem;
      border: 2px solid var(--_border);
      border-block-start-color: var(--_accent);
      border-radius: 50%;
      animation: war-tree-spin 0.8s linear infinite;
    }
    @keyframes war-tree-spin {
      to {
        transform: rotate(360deg);
      }
    }
`;
