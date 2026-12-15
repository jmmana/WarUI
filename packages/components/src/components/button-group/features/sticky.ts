/**
 * Sticky placement of the group.
 * Roadmap IDs: none in source (sticky).
 */
import { css } from 'lit';

export const styles = css`
  :host([sticky='top']),
  :host([sticky='bottom']) {
    position: sticky;
    z-index: 1;
    background: var(--war-button-group-surface, var(--war-color-surface));
  }
  :host([sticky='top']) {
    inset-block-start: var(--war-button-group-offset, 0);
  }
  :host([sticky='bottom']) {
    inset-block-end: var(--war-button-group-offset, 0);
  }
`;
