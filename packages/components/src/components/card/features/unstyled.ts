/** Drops the default surface skin (fill, border, radius, shadow). */
import { css } from 'lit';

export const styles = css`
  :host([unstyled]) article {
    background: var(--war-card-background, transparent);
    border-color: var(--war-card-border-color, transparent);
    border-radius: var(--war-card-radius, 0);
    box-shadow: none !important;
  }
`;
