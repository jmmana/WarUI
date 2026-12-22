import { css } from 'lit';

export const toolbarStyles = css`
  .group {
    display: flex;
    align-items: center;
    gap: 0.125rem;
  }
  .page-input {
    inline-size: 3.25rem;
    text-align: center;
  }
  .total {
    padding-inline: 0.25rem;
    font-size: 0.875rem;
    white-space: nowrap;
  }
  .zoom-select {
    inline-size: 8.5rem;
  }
  @container (max-width: 30rem) {
    .toolbar {
      column-gap: 0.25rem;
    }
    .zoom-select {
      inline-size: 6.5rem;
    }
  }
`;
