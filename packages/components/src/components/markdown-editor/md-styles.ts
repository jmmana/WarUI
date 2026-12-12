import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export const mdStructuralStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  .base {
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    block-size: 100%;
  }
  .panes {
    display: flex;
    flex: 1 1 auto;
    min-block-size: 0;
    position: relative;
  }
  .panes[data-layout='stacked'] {
    flex-direction: column;
  }
  .pane {
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: auto;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .stack {
    position: relative;
    display: grid;
    min-block-size: 100%;
  }
  .stack > * {
    grid-area: 1 / 1;
  }
  .hl {
    margin: 0;
    pointer-events: none;
    overflow: hidden;
  }
  textarea.source {
    resize: none;
    overflow: auto;
  }
  [hidden] {
    display: none !important;
  }
`;

export const mdThemeStyles = css`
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
  .war-admonition {
    margin-block: 0.75rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--_border);
    border-inline-start: 4px solid var(--_accent, currentColor);
    border-radius: var(--_radius);
  }
  .war-admonition-title {
    margin: 0 0 0.25rem;
    font-weight: 600;
  }
  .war-admonition-icon {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: 0.4em;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.6;
  }
  .table-scroll {
    overflow-x: auto;
    max-inline-size: 100%;
  }
  .table-scroll:focus-visible {
    outline: 2px solid var(--_accent, currentColor);
    outline-offset: 2px;
  }
  .align-left {
    text-align: left;
  }
  .align-center {
    text-align: center;
  }
  .align-right {
    text-align: right;
  }
  .preview th,
  .preview td,
  .rich th,
  .rich td {
    border: 1px solid var(--_border);
    padding: 0.25rem 0.5rem;
  }
  .raw-island {
    font-family: var(--_code-font);
    white-space: pre-wrap;
    border: 1px dashed var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem;
    color: var(--_muted);
    user-select: all;
  }
  .base[data-virtualized] .preview > * {
    content-visibility: auto;
    contain-intrinsic-size: auto 3rem;
  }
  .stale {
    position: absolute;
    inset-block-start: 0.25rem;
    inset-inline-end: 0.5rem;
    font-size: 0.75rem;
    color: var(--_muted);
  }
  .divider {
    flex: 0 0 auto;
    inline-size: 6px;
    background: var(--_border);
    cursor: col-resize;
    touch-action: none;
  }
  .panes[data-layout='stacked'] > .divider {
    inline-size: auto;
    block-size: 6px;
    cursor: row-resize;
  }
  .divider:focus-visible {
    outline: 2px solid var(--_accent);
  }
  .divider[aria-disabled='true'] {
    cursor: not-allowed;
  }
  .status {
    padding: 0.125rem 0.5rem;
    color: var(--_muted);
    font-size: 0.75rem;
  }
  .help {
    padding: var(--_pad);
    border-block-start: 1px solid var(--_border);
  }
  .help dt {
    font-weight: 600;
  }
`;

export const mdStyles = [
  mdStructuralStyles,
  mdThemeStyles,
  forcedColors,
  reducedMotion,
];
