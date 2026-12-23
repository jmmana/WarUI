import { css } from 'lit';

/** Styles of the code view: notice, controls, footer, file name and find bar rules. */
export const codeViewFooterStyles = css`
  .notice,
  .footer {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    font-size: var(--war-font-size-xs, 0.75rem);
    border-block-start: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
  }
  .footer:empty,
  .footer:not(:has(*)) {
    display: none;
  }
  :host([streaming]) .scroller::after {
    content: '';
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .empty {
    padding: var(--war-space-sm, 0.5rem);
    color: var(--war-code-view-gutter-color, var(--war-color-neutral));
    font-style: italic;
  }
  .file-name {
    font-weight: 600;
  }
  .count,
  .caption {
    font-size: var(--war-font-size-xs, 0.75rem);
  }
  .caption {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    color: var(--war-code-view-gutter-color, var(--war-color-neutral));
  }
  .find {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border-block-end: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
  }
  .find-input {
    flex: 1 1 8rem;
    min-inline-size: 0;
    min-block-size: 1.75rem;
  }
  .find-option[aria-pressed='true'] {
    background: var(--war-color-primary-container);
    outline: 1px solid var(--war-color-focus-ring);
  }
  .find-category {
    max-inline-size: 7rem;
  }
  .find-count {
    font-size: var(--war-font-size-xs, 0.75rem);
    white-space: nowrap;
  }
  mark {
    background: var(
      --war-code-view-match-background,
      var(--war-color-warning-container)
    );
    color: inherit;
    border-radius: 2px;
  }
  mark.m-current {
    outline: 2px solid var(--war-color-focus-ring);
    background: var(
      --war-code-view-current-match-background,
      var(--war-color-primary-container)
    );
  }
  mark.m-xhl {
    background: var(--war-color-info-container);
  }
  mark.m-occ {
    background: var(--war-color-info-container);
    outline: 1px solid var(--war-color-info);
    text-decoration: underline;
  }
  .line-widget {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    margin-inline-start: var(--war-code-view-gutter-width, 3rem);
    border-inline-start: 2px solid var(--war-color-border-subtle);
    font-family: var(--war-font-family-sans, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
    white-space: normal;
  }
  .inlay::before {
    content: attr(data-hint);
    font-size: 0.8em;
    font-style: italic;
    margin-inline: 0.25em;
    padding-inline: 0.25em;
    border: 1px dotted var(--war-color-border-subtle);
    border-radius: 2px;
    color: var(--war-code-view-gutter-color, var(--war-color-neutral));
    user-select: none;
  }
  .callout-marker {
    margin-inline-start: var(--war-space-sm, 0.5rem);
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
    border-radius: 50%;
    cursor: pointer;
  }
`;
