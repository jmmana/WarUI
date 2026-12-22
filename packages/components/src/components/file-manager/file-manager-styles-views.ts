import { css } from 'lit';

/** Rows of the list, and what tiles share with them. */
export const fileManagerViewStyles = css`
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 8rem 6rem 8rem 2.5rem;
    align-items: center;
    min-block-size: var(--war-file-manager-row-height, 2.25rem);
    border-block-end: 1px solid
      color-mix(in srgb, var(--fm-border) 60%, transparent);
    cursor: default;
    user-select: none;
  }
  .row.item:hover {
    background: var(--fm-hover);
  }
  .row[aria-selected='true'] {
    background: var(--fm-selected);
  }
  .head {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    background: var(--war-color-surface);
    font-size: 0.85em;
    color: var(--fm-muted);
  }
  .head button {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: none;
    border: 0;
    padding: 0.25rem 0;
    font-weight: 600;
  }
  .arrow .icon {
    inline-size: 0.8rem;
    block-size: 0.8rem;
  }
  .arrow.desc .icon {
    transform: rotate(180deg);
  }
  .cell {
    padding-inline: 0.5rem;
    min-inline-size: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .cell.name {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .cell.actions {
    padding: 0;
  }
  .row .label {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .row:not(.head) .type,
  .row:not(.head) .size,
  .row:not(.head) .modified {
    color: var(--fm-muted);
    font-size: 0.9em;
  }
  .check {
    margin: 0;
    accent-color: var(--fm-accent);
  }
  .editor {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-inline-size: 0;
    white-space: normal;
  }
  .editor input {
    min-inline-size: 0;
    padding: 0.15rem 0.35rem;
    background: var(--war-color-surface);
    border: 1px solid var(--fm-accent);
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  [part='name-error'] {
    color: var(--war-color-danger);
    font-size: 0.8em;
  }
  [data-drop] {
    outline: 2px dashed var(--fm-accent);
    outline-offset: -2px;
    background: var(--fm-selected);
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @container (max-width: 40rem) {
    .row {
      grid-template-columns: minmax(0, 1fr) 5rem 2.5rem;
    }
    .row .type,
    .row .modified {
      display: none;
    }
  }
`;
