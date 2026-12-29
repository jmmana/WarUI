import { css } from 'lit';

/** Syntax token colours of the source highlight layer, loaded with it. */
export const mdTokenStyles = css`
  :host {
    --_token-heading: var(--war-markdown-editor-token-heading, var(--_accent));
    --_token-code: var(--war-markdown-editor-token-code, var(--_muted));
    --_token-link: var(--war-markdown-editor-token-link, var(--_accent));
  }
  .hl {
    font-family: var(--_code-font);
    font-size: var(--war-markdown-editor-font-size, 0.875rem);
    line-height: 1.5;
    padding: var(--_pad);
    tab-size: 2;
    white-space: pre;
    box-sizing: border-box;
    inline-size: 100%;
    border: 0;
    margin: 0;
  }
  .base[data-wrap] .hl {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .hl {
    margin: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .base[data-highlight] textarea.source {
    color: transparent;
    caret-color: var(--_text);
  }
  .base[data-highlight] textarea.source::selection {
    background: var(--war-md-selection-bg, var(--_accent));
    color: var(--_on-accent);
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
`;
