import { css } from 'lit';

/** Controls styles for WarButtonGroup. */
export const BUTTON_GROUP_CONTROLS_STYLES = css`
      [part='summary'],
      [part='state-message'],
      [part='feature-placeholder'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
      }
      [part='error'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm);
        margin-block-start: var(--war-space-xs);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-danger);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
      }
`;
