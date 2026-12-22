import { css } from 'lit';

/** Placeholder, syntax token and rich preview styles of the markdown editor. */
export const mdSyntaxStyles = css`
  .placeholder {
    position: absolute;
    inset-block-start: var(--_pad);
    inset-inline-start: var(--_pad);
    color: var(--_muted);
    pointer-events: none;
    margin: 0;
  }
  .t-heading,
  .t-heading-text,
  .t-strong {
    font-weight: 700;
  }
  .t-heading,
  .t-heading-text {
    color: var(--_token-heading);
  }
  .t-em {
    font-style: italic;
  }
  .t-del {
    text-decoration: line-through;
  }
  .t-code,
  .t-codeblock,
  .t-fence {
    color: var(--_token-code);
  }
  .t-link {
    color: var(--_token-link);
    text-decoration: underline;
  }
  .t-quote,
  .t-list,
  .t-hr {
    color: var(--_muted);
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
