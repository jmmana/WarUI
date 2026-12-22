import { css } from 'lit';

export const styles = css`
  [part='picker'] {
    display: block;
    min-inline-size: min(20rem, 100%);
    max-block-size: 50vh;
    overflow: auto;
  }
  [part~='button'] {
    font: inherit;
    padding: 0.4rem 0.9rem;
    border-radius: var(--war-radius-md, 0.375rem);
    border: 1px solid var(--war-color-border, #d0d5dd);
    background: var(--war-color-surface, #fff);
    color: var(--war-color-on-surface, #1f2937);
    cursor: pointer;
  }
  [part~='primary'] {
    background: var(--war-color-primary, #2563eb);
    border-color: var(--war-color-primary, #2563eb);
    color: var(--war-color-on-primary, #fff);
  }
  [part~='button'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
`;
