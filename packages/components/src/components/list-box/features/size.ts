import { css } from 'lit';

export const styles = css`
  .base[data-size='sm'] {
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .base[data-size='lg'] {
    font-size: var(--war-font-size-lg, 1.25rem);
  }
`;
