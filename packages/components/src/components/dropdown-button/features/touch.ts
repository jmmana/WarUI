/**
 * Larger touch targets of the control and its menu items.
 * Roadmap IDs: none in source (touchTargets).
 */
import { css } from 'lit';

export const styles = css`
  :host([touch-targets]) {
    --_height: var(--war-dropdown-button-height, 2.75rem);
    --war-dropdown-item-height: 2.75rem;
    --war-split-menu-item-min-height: 2.75rem;
  }
`;
