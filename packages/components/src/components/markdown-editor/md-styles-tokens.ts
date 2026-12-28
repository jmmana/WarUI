import { css } from 'lit';

/** Syntax token colours of the source highlight layer, loaded with it. */
export const mdTokenStyles = css`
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
`;
