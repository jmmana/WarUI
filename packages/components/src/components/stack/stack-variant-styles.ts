import { css } from 'lit';

/** Card and toolbar variant styles of the stack. */
export const stackVariantStyles = css`
      :host([variant='card']) {
        box-sizing: border-box;
        padding: var(--war-space-md, 1rem);
        border: 1px solid var(--war-color-border-subtle, currentColor);
        border-radius: var(--war-radius-md, 0.5rem);
        background: var(--war-color-surface, transparent);
      }
      :host([variant='toolbar']) {
        padding-inline: var(--war-space-sm, 0.5rem);
      }
      .base {
        position: relative;
        --_w: var(
          --war-stac-divider-width,
          var(--war-stack-divider-width, 1px)
        );
      }
`;
