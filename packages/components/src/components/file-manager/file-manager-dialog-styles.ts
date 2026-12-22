import { css } from 'lit';

export const styles = css`
  [part='picker'] {
    display: block;
    min-inline-size: min(20rem, 100%);
    max-block-size: 50vh;
    overflow: auto;
  }
  p {
    margin-block: 0 0.75rem;
  }
  .all {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  [part~='button'] {
    font: inherit;
    padding: 0.4rem 0.9rem;
    border-radius: var(--war-radius-md, 0.375rem);
    border: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    cursor: pointer;
  }
  [part~='primary'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part~='button'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
`;
