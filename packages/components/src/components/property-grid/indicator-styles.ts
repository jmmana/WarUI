/** The category badge. */
import { css } from 'lit';

export const indicatorStyles = css`
  [part='badge'] {
    padding-inline: var(--war-space-2, 0.5rem);
    border: 1px solid var(--war-pg-nondefault-color, var(--war-color-primary));
    border-radius: 1rem;
    font-size: 0.8em;
  }
`;
