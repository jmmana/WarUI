import { css } from 'lit';

/** Presets row and buttons; adopted when the feature downloads. */
export const presetsStyles = css`
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs, 0.25rem);
    margin-block-start: var(--war-space-xs, 0.25rem);
  }

  .preset-btn {
    font: inherit;
    font-size: var(--war-font-size-xs, 0.75rem);
    line-height: 1.25;
    padding: 0.2rem 0.55rem;
    border-radius: var(--war-radius-sm, 0.25rem);
    border: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
    color: var(--war-color-text, currentColor);
    cursor: pointer;
  }

  .preset-btn:hover:not(:disabled) {
    background: var(--war-color-surface-subtle, var(--war-color-surface));
    border-color: var(--war-color-primary);
  }

  .preset-btn[data-active] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-primary-contrast, var(--war-color-surface));
    font-weight: 600;
  }

  .preset-btn:focus-visible {
    outline: 2px solid var(--_focus-ring);
    outline-offset: 2px;
  }

  .preset-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
