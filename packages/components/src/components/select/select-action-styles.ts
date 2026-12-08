import { css } from 'lit';

export const selectActionStyles = css`
  [part='panel-header'],
  [part='panel-footer'],
  [part='actions'] {
    flex: none;
  }
  [part='actions'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs) var(--war-control-padding-inline);
  }
  [part='actions'] button,
  [part='footer'] button {
    min-block-size: 1.75rem;
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    cursor: pointer;
  }
  [part='actions'] button:disabled,
  [part='footer'] button:disabled {
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [part='actions'] button[aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part='count'],
  [part='pending-count'] {
    margin-inline-start: auto;
    color: var(--war-color-on-surface-muted);
    font-size: var(--war-font-size-sm);
  }
  [part~='option'][data-action] {
    border-block-start: var(--war-border-width) solid var(--war-color-border);
  }
  [part='pending-mark'] {
    color: var(--war-color-warning);
  }
`;
