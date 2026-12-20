import { css } from 'lit';

export const styles = css`
    .status-bar {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.25rem 0.5rem;
      border-block-start: 1px solid var(--_border);
    }
    .sb-group {
      display: flex;
      gap: 1rem;
    }
    .sb-label {
      opacity: 0.7;
      margin-inline-end: 0.25rem;
    }
`;
