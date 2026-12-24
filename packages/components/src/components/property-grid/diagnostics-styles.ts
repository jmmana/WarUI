import { css } from 'lit';

export const diagnosticsStyles = css`
  [part='diagnostics'] {
    padding: var(--war-space-2, 0.5rem);
    border-block-start: 2px solid var(--war-color-warning, currentColor);
    background: var(--war-color-surface);
    font-size: 0.875em;
  }
  [part='diagnostics'] ul {
    margin: 0 0 var(--war-space-2, 0.5rem);
    padding-inline-start: 1.25rem;
  }
`;
