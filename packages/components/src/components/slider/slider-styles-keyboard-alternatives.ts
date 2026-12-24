import { css } from 'lit';

/** Keyboard alternatives and keymap panel; adopted when the feature downloads. */
export const keyboardAlternativesStyles = css`
  .keymap-panel {
    margin: 0;
    padding: var(--war-space-xs, 0.4rem) var(--war-space-sm, 0.6rem);
    border-radius: var(--war-radius-sm, 0.25rem);
    border: 1px solid var(--war-color-border);
    background: var(--war-color-surface-subtle, var(--war-color-surface));
    font-size: var(--war-font-size-xs, 0.75rem);
  }

  .keymap-title {
    margin: 0 0 var(--war-space-xs, 0.25rem) 0;
    font-weight: 600;
  }

  .keymap-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 2px;
  }

  .keymap-item {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--war-space-xs, 0.35rem);
  }

  .keymap-key {
    font-family: var(--war-font-mono, ui-monospace, monospace);
    padding: 1px 4px;
    border-radius: var(--war-radius-xs, 2px);
    border: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
  }

  .keyboard-alternatives {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs, 0.35rem);
  }
`;
