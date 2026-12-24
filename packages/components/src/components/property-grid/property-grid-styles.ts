import { css } from 'lit';

/** Styles of the shell: the host and what it shows before the grid loads. */
export const propertyGridStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    background: var(--war-color-surface);
  }
  :host([hidden]) {
    display: none;
  }
  [part='status'],
  [part='error'] {
    margin: 0;
    padding: var(--war-space-3, 0.75rem);
  }
`;
