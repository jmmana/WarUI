import { css } from 'lit';

export const toolbarStyles = css`
  [part='toolbar'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-1, 0.25rem);
    padding: var(--war-space-2, 0.5rem);
    border-block-end: 1px solid var(--war-color-border);
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-1, 0.25rem);
  }
  [part='search'] {
    flex: 1 1 8rem;
    min-inline-size: 0;
    min-block-size: 2rem;
    padding-inline: var(--war-space-2, 0.5rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
  }
  [part='toolbar'] button {
    min-inline-size: 2rem;
    min-block-size: 2rem;
  }
  [part='toolbar'] button[data-toggle='true'][aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
    border-color: transparent;
  }
`;
