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
`;
