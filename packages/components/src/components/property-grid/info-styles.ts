import { css } from 'lit';

/** The info button of a row; its tooltip looks like the other ones. */
export const infoStyles = css`
  .info {
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    margin-inline-start: var(--war-space-1, 0.25rem);
    padding: 0;
    border: 1px solid var(--war-color-outline, currentColor);
    border-radius: 50%;
    background: transparent;
    color: inherit;
    font: italic 0.75rem/1 serif;
    cursor: help;
  }
`;
