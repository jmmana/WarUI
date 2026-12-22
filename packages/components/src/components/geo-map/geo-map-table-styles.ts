import { css } from 'lit';

export const tableStyles = css`
  .table-box {
    max-block-size: var(--war-geo-table-height, 16rem);
    overflow: auto;
    margin-block-start: 0.35rem;
  }
  .table-box th:first-child {
    text-align: start;
  }
  .table-box thead th {
    position: sticky;
    inset-block-start: 0;
    background: var(--war-color-surface);
  }
  .table-box thead button {
    border-color: transparent;
    font-weight: 600;
    white-space: nowrap;
  }
`;
