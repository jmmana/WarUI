import { css } from 'lit';

/** Styles of the code view: host, frame, header and status rules. */
export const codeViewBaseStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
    --war-code-view-font:
      ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  }
  :host([hidden]) {
    display: none;
  }
  :host([inline]) {
    display: inline;
  }
  .base {
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    border: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
    border-radius: var(--war-code-view-radius, var(--war-radius-md, 0.375rem));
    background: var(--war-code-view-background, var(--war-color-surface));
    color: var(--war-code-view-color, var(--war-color-on-surface));
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--war-space-sm, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    background: var(
      --war-code-view-header-background,
      var(--war-color-neutral-container)
    );
    color: var(
      --war-code-view-header-color,
      var(--war-color-on-neutral-container)
    );
    font-size: var(--war-font-size-sm, 0.875rem);
    border-block-end: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
  }
  .lang {
    font-weight: 600;
  }
  .spacer {
    flex: 1 1 auto;
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    padding-inline: var(--war-space-sm, 0.5rem);
    min-block-size: 1.5rem;
    border: 1px solid currentColor;
    border-radius: var(--war-radius-full, 9999px);
    background: transparent;
    color: inherit;
    font: inherit;
  }
  .status::before {
    content: attr(data-glyph);
    font-weight: 700;
  }
  .status[data-state='valid'] {
    color: var(--war-color-on-success-container);
    background: var(--war-color-success-container);
  }
  .status[data-state='issues'][data-severity='error'] {
    color: var(--war-color-on-danger-container);
    background: var(--war-color-danger-container);
  }
  .status[data-state='issues'][data-severity='warning'] {
    color: var(--war-color-on-warning-container);
    background: var(--war-color-warning-container);
  }
  .status[data-state='issues'][data-severity='info'] {
    color: var(--war-color-on-info-container);
    background: var(--war-color-info-container);
  }
  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
    min-block-size: 1.5rem;
    min-inline-size: 1.5rem;
    padding: 0 var(--war-space-sm, 0.5rem);
    border: 1px solid currentColor;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
  }
  button:hover {
    background: var(--war-color-neutral-container);
  }
  button[aria-pressed='true'] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
  }
  .problems {
    margin: 0;
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    list-style: none;
    border-block-end: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
    max-block-size: 8rem;
    overflow: auto;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .problems li button {
    border: 0;
    text-align: start;
    inline-size: 100%;
  }
  .scroller {
    overflow: auto;
    flex: 1 1 auto;
    min-block-size: 0;
    max-block-size: var(--war-code-view-max-height, none);
    block-size: var(--war-code-view-height, auto);
    font-family: var(
      --war-code-view-font-family,
      var(--war-font-family-mono, var(--war-code-view-font))
    );
    font-variant-ligatures: var(--war-code-view-font-ligatures, none);
    font-size: var(
      --war-code-view-font-size,
      var(--war-font-size-sm, 0.875rem)
    );
    line-height: var(--war-code-view-line-height, 1.5);
    tab-size: var(--war-code-view-tab-size, 4);
  }
`;
