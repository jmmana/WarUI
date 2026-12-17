import { css } from 'lit';

/** Styles for the cell editors, validation and batch bar of the tree grid. */
export const editingStyles = css`
    .editor {
      inline-size: 100%;
      min-inline-size: 0;
      box-sizing: border-box;
      font: inherit;
      color: inherit;
      background: var(--_surface);
      border: 1px solid var(--_accent);
      min-block-size: var(--_target, 1.5rem);
    }
    .editor[aria-invalid='true'] {
      border-color: var(--_danger);
    }
    .chk-editor {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 1.25rem;
      block-size: 1.25rem;
      border: 1px solid var(--_border);
    }
    .edit-error {
      color: var(--_danger);
      font-size: 0.8em;
      margin-inline-start: 0.5rem;
    }
    .edit-error[data-severity='warning'] {
      color: var(--_muted);
    }
    .edit-pending {
      inline-size: 0.75rem;
      block-size: 0.75rem;
      margin-inline-start: 0.5rem;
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
    .cell[data-dirty='true'] {
      box-shadow: inset 3px 0 0 var(--_accent);
    }
    .cell[data-batch-pending] {
      font-style: italic;
      text-decoration: underline dotted;
    }
    .row[data-dirty-descendant='true'] .tree-cell::after {
      content: '';
      inline-size: 0.5rem;
      block-size: 0.5rem;
      margin-inline-start: 0.5rem;
      border-radius: 50%;
      background: var(--_accent);
    }
    .row-actions {
      display: inline-flex;
      gap: 0.25rem;
      margin-inline-start: auto;
    }
    .batch-bar,
    .validation-summary {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding: 0.25rem 0.5rem;
      margin: 0;
      list-style: none;
    }
    .validation-summary {
      flex-direction: column;
      align-items: flex-start;
    }
    .validation-summary li[data-severity='error'] span {
      color: var(--_danger);
    }
`;
