import { css } from 'lit';

export const searchStyles = css`
  .search {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.25rem 0.5rem;
    padding: 0.375rem 0.5rem;
    border-block-end: 1px solid var(--_border);
  }
  .search input {
    flex: 1 1 10rem;
    max-inline-size: 20rem;
    min-inline-size: 0;
  }
  .count {
    min-inline-size: 6rem;
    font-size: 0.8125rem;
    text-align: center;
  }
  .search .group {
    display: flex;
    gap: 0.125rem;
  }
  .toggle {
    font-size: 0.8125rem;
    font-weight: 600;
  }
`;
