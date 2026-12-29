import { css } from 'lit';

/** The matched text of the filter and of the search. */
export const treeViewMatchStyles = css`
  mark {
    background: var(
      --war-tree-view-match,
      color-mix(in srgb, var(--war-color-warning) 40%, transparent)
    );
    color: inherit;
  }
`;
