import { css } from 'lit';

/** Host, base, mode switch and source textarea styles of the markdown editor. */
export const mdLayoutStyles = css`
  :host {
    --_surface: var(
      --war-markdown-editor-surface,
      var(--war-color-surface, Canvas)
    );
    --_text: var(
      --war-markdown-editor-text,
      var(--war-color-on-surface, CanvasText)
    );
    --_muted: var(
      --war-markdown-editor-muted,
      var(--war-color-on-surface-muted, GrayText)
    );
    --_border: var(
      --war-markdown-editor-border,
      var(--war-color-border, ButtonBorder)
    );
    --_accent: var(
      --war-markdown-editor-accent,
      var(--war-color-primary, Highlight)
    );
    --_on-accent: var(
      --war-markdown-editor-on-accent,
      var(--war-color-on-primary, HighlightText)
    );
    --_radius: var(
      --war-markdown-editor-radius,
      var(--war-radius-md, 0.375rem)
    );
    --_code-font: var(
      --war-markdown-editor-code-font,
      var(--war-font-family-mono, ui-monospace, monospace)
    );
    --_pad: var(--war-markdown-editor-padding, 0.75rem);
    --_min-height: var(--war-markdown-editor-min-height, 12rem);
    --_token-heading: var(--war-markdown-editor-token-heading, var(--_accent));
    --_token-code: var(--war-markdown-editor-token-code, var(--_muted));
    --_token-link: var(--war-markdown-editor-token-link, var(--_accent));
  }
  .base {
    background: var(--_surface);
    color: var(--_text);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    min-block-size: var(--_min-height);
    overflow: hidden;
  }
  :host([disabled]) .base {
    opacity: 0.6;
    color: var(--_muted);
  }
  .modes {
    display: flex;
    gap: 0.25rem;
    padding: 0.25rem;
    border-block-end: 1px solid var(--_border);
  }
  .mode {
    font: inherit;
    color: inherit;
    background: none;
    border: 1px solid transparent;
    border-radius: var(--_radius);
    padding: 0.25rem 0.625rem;
    cursor: pointer;
  }
  .mode[aria-selected='true'] {
    background: var(--_accent);
    color: var(--_on-accent);
  }
  .mode:disabled {
    cursor: not-allowed;
  }
  .source,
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
  .base[data-wrap] .source,
  .base[data-wrap] .hl {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  textarea.source {
    background: transparent;
    color: var(--_text);
    outline: none;
  }
  .base[data-highlight] textarea.source {
    color: transparent;
    caret-color: var(--_text);
  }
  .base[data-highlight] textarea.source::selection {
    background: var(--_accent);
    color: var(--_on-accent);
  }
`;
