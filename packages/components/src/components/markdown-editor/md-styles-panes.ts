import { css } from 'lit';

/** Placeholder, preview and rich text styles, loaded with those views. */
export const mdPaneStyles = css`
  .placeholder {
    position: absolute;
    inset-block-start: var(--_pad);
    inset-inline-start: var(--_pad);
    color: var(--_muted);
    pointer-events: none;
    margin: 0;
  }
  .preview,
  .rich {
    padding: var(--_pad);
    overflow-wrap: anywhere;
  }
  .rich {
    outline: none;
  }
  .rich:focus-visible {
    outline: 2px solid var(--_accent);
    outline-offset: -2px;
  }
  .preview > :first-child,
  .rich > :first-child {
    margin-block-start: 0;
  }
  .preview pre,
  .rich pre {
    background: var(--war-color-surface-raised, var(--_surface));
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem 0.75rem;
    overflow: auto;
    font-family: var(--_code-font);
  }
  .preview code,
  .rich code {
    font-family: var(--_code-font);
  }
  .preview blockquote,
  .rich blockquote {
    margin-inline: 0;
    padding-inline-start: 1rem;
    border-inline-start: 3px solid var(--_border);
    color: var(--_muted);
  }
  .preview table,
  .rich table {
    border-collapse: collapse;
  }
`;
