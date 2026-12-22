import { css } from 'lit';

/** Styles of the card itself; delta and loading bring their own. */
export const statStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--war-stat-gap, 0.25rem);
    padding: var(--war-stat-padding, 1rem);
    border: 1px solid var(--war-color-border, currentColor);
    border-radius: var(--war-stat-radius, var(--war-radius-md, 0.5rem));
    background: var(--war-stat-background, var(--war-color-surface, transparent));
  }
  [part='header'] {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  [part='label'] {
    color: var(--war-color-on-surface-subtle, inherit);
    font-size: 0.875rem;
    overflow-wrap: anywhere;
  }
  [part='value'] {
    font-size: var(--war-stat-value-size, 1.875rem);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
`;
