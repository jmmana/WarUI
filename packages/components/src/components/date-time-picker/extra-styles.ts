import { css } from 'lit';

export const extraStyles = css`
  .cell[aria-disabled='true'] {
    opacity: 0.45;
    text-decoration: line-through;
    cursor: not-allowed;
  }

  .cell[data-range='middle'],
  .cell[data-preview] {
    background: color-mix(in srgb, currentcolor 14%, transparent);
    border-radius: 0;
  }

  .cell[data-range='start'] {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .cell[data-range='end'] {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 0.5rem;
  }

  .actions button,
  [part='retry'] {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid currentcolor;
    border-radius: 0.25rem;
    padding: 0.25rem 0.75rem;
    min-block-size: 2rem;
  }

  .actions details {
    flex-basis: 100%;
  }

  @media (forced-colors: active) {
    .cell[data-range],
    .cell[data-preview] {
      outline: 1px solid Highlight;
    }
  }
`;
