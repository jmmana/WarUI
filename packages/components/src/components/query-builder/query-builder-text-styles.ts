import { css } from 'lit';

/** The read-only view: the condition as an indented list of sentences. */
export const queryBuilderTextStyles = css`
  .view {
    margin: 0;
    padding-inline-start: 1.25rem;
    overflow-wrap: anywhere;
  }
  p.view-join {
    margin: 0;
    color: var(--war-color-on-surface-subtle);
    font-weight: 600;
  }
`;
