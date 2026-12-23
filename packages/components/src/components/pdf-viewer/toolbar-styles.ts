import { css } from 'lit';

export const toolbarStyles = css`
  .group {
    display: flex;
    align-items: center;
    gap: 0.125rem;
  }
  .position {
    display: flex;
    align-items: center;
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
    inline-size: 9rem;
    padding-inline: 0.25rem;
  }
  @container (max-width: 30rem) {
    .toolbar {
      column-gap: 0.25rem;
      padding-inline: 0.25rem;
    }
    .zoom-select {
      inline-size: 7rem;
    }
  }
`;
