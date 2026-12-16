/**
 * Floating surface of the group.
 * Roadmap IDs: none in source (floating).
 */
import { css } from 'lit';

export const styles = css`
  :host([floating]) {
    padding: var(--war-button-group-padding-block, var(--war-space-xs));
    border-radius: var(--war-button-group-radius, var(--war-radius-md));
    background: var(--war-button-group-surface, var(--war-color-surface));
    box-shadow: var(
      --war-button-group-floating-shadow,
      var(--war-button-group-shadow, var(--war-elevation-md))
    );
  }
`;
