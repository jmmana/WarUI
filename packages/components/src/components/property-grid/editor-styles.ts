import { css } from 'lit';

export const editorStyles = css`
  textarea[part='editor'] {
    resize: vertical;
    padding-block: var(--war-space-1, 0.25rem);
  }
  .swatch {
    flex: none;
    inline-size: 1.75rem;
    block-size: 1.5rem;
    padding: 0;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
  }
  .radios,
  .segmented {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-2, 0.5rem);
    min-inline-size: 0;
  }
  .choice {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-1, 0.25rem);
  }
  .segmented .choice {
    padding-inline: var(--war-space-2, 0.5rem);
    border: 1px solid var(--war-color-outline, currentColor);
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .segmented .choice:has(:checked) {
    border-color: var(--war-color-primary);
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .segmented .choice:has(:disabled) {
    opacity: 0.6;
  }
  .loading::before {
    content: '';
    display: inline-block;
    width: 0.75em;
    height: 0.75em;
    margin-inline-end: 0.25em;
    border: 2px solid currentColor;
    border-block-start-color: transparent;
    border-radius: 50%;
    animation: war-property-spin 0.8s linear infinite;
  }
  @keyframes war-property-spin {
    to {
      transform: rotate(1turn);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .loading::before {
      animation: none;
    }
  }
`;
