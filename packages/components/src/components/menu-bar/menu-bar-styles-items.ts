import { css } from 'lit';

export const menuBarStylesItems = css`
      [part~='item'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        font: inherit;
        color: inherit;
        background: transparent;
        border: 0;
        border-radius: var(--war-menu-bar-radius, var(--war-radius-sm));
        min-block-size: var(--war-menu-bar-item-height, 2rem);
        padding-inline: var(--war-space-sm);
        white-space: nowrap;
        cursor: pointer;
        text-decoration: none;
      }
      [part~='item']:hover,
      [part~='item'][aria-expanded='true'] {
        background: var(
          --war-menu-bar-highlight,
          var(--war-color-surface-subtle)
        );
      }
      [part~='item'][aria-current] {
        box-shadow: inset 0 -2px var(--war-color-primary);
        font-weight: var(--war-font-weight-semibold, 600);
      }
      [part~='item'][aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='badge'] {
        border-radius: 99px;
        padding-inline: var(--war-space-xs);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: var(--war-font-size-xs);
      }
      [part='description'] {
        font-size: var(--war-font-size-xs);
        color: var(--war-color-on-surface-muted);
      }
      [role='separator'] {
        border-inline-start: 1px solid var(--war-color-border);
        align-self: stretch;
      }
`;
