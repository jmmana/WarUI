import { css } from 'lit';

/** Styles for the host, paragraphs, links, inline code and rules of the markdown view. */
export const markdownTextStyles = css`
  :host {
    display: block;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  :host > :first-child,
  [part='content'] > :first-child {
    margin-block-start: 0;
  }
  [part='content'] > :last-child {
    margin-block-end: 0;
  }
  p,
  ul,
  ol,
  blockquote,
  table,
  [part='code-block'] {
    margin-block: var(--war-space-sm, 0.5rem);
  }
  blockquote {
    margin-inline: 0;
    padding-inline-start: var(--war-space-md, 1rem);
    border-inline-start: 3px solid var(--war-color-border, currentColor);
    color: var(--war-color-on-surface-muted, inherit);
  }
  a {
    color: var(--war-color-primary, inherit);
  }
  a[aria-disabled='true'] {
    text-decoration: none;
    color: inherit;
  }
  code {
    font-family: var(--war-font-family-mono, monospace);
    font-size: 0.9em;
    padding: 0 0.25em;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(
      --war-chat-code-background,
      var(--war-color-surface-variant, transparent)
    );
  }
  hr {
    border: 0;
    border-block-start: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
  }
`;
