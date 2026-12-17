import { css } from 'lit';

/** Styles of the code view: callouts, whitespace marks, selection bar, bracket and extra-character rules. */
export const codeViewAnnotationsStyles = css`
  .callout-marker::before {
    content: attr(data-n);
  }
  .callout-legend {
    margin: 0;
    padding: var(--war-space-sm, 0.5rem) var(--war-space-lg, 1.5rem);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .callout-legend li:focus {
    outline: 2px solid var(--war-color-focus-ring);
  }
  .ws {
    position: relative;
  }
  .ws-space {
    background-image: radial-gradient(
      circle at 50% 55%,
      var(--war-code-view-whitespace-color, var(--war-color-border-subtle))
        0.07em,
      transparent 0.09em
    );
    background-size: 1ch 1em;
  }
  .ws-tab::before {
    content: '→';
    position: absolute;
    inset-inline-start: 0;
    color: var(
      --war-code-view-whitespace-color,
      var(--war-color-border-subtle)
    );
    user-select: none;
  }
  .code[data-ws] .line .text::after {
    content: '¶';
    color: var(
      --war-code-view-whitespace-color,
      var(--war-color-border-subtle)
    );
    user-select: none;
  }
  .line[data-caret] .text::after {
    content: '';
    display: inline-block;
    inline-size: 0.5ch;
    block-size: 1em;
    vertical-align: text-bottom;
    background: currentColor;
    animation: war-code-view-caret 1s steps(2, start) infinite;
  }
  @keyframes war-code-view-caret {
    to {
      visibility: hidden;
    }
  }
  .code[data-line-select] .ln {
    cursor: pointer;
  }
  .line[data-selected] {
    background: var(--war-color-primary-container);
    outline: 1px solid var(--war-color-focus-ring);
  }
  .inspector,
  .sel-bar {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    font-size: var(--war-font-size-xs, 0.75rem);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-sm, 0.5rem);
    margin: 0;
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    list-style: none;
    font-family: var(--war-code-view-font);
  }
  .br-0 {
    color: var(--war-code-view-bracket-1, var(--war-color-primary));
  }
  .br-1 {
    color: var(--war-code-view-bracket-2, var(--war-color-success));
  }
  .br-2 {
    color: var(--war-code-view-bracket-3, var(--war-color-warning));
  }
  .br-3 {
    color: var(--war-code-view-bracket-4, var(--war-color-info));
  }
  .br-invalid {
    text-decoration: underline wavy;
  }
  .br[data-br-active] {
    outline: 1px solid var(--war-color-focus-ring);
    font-weight: bold;
  }
  mark.m-term {
    background: var(--war-color-neutral-container);
  }
  .ann {
    text-decoration-line: underline;
    text-decoration-style: dotted;
    text-underline-offset: 0.2em;
  }
  .ann-deprecated {
    text-decoration-line: line-through;
  }
  .ann-warning {
    text-decoration-color: var(--war-color-warning);
  }
  [data-m='unknown'] {
    text-decoration-line: underline;
    text-decoration-style: dotted;
    text-decoration-color: var(--war-color-warning);
  }
  .hover {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    font-size: var(--war-font-size-xs, 0.75rem);
    border-block-start: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
    background: var(--war-color-neutral-container);
    color: var(--war-color-on-neutral-container);
  }
  .more-chars {
    margin-inline-start: var(--war-space-xs, 0.25rem);
    font: inherit;
    font-size: var(--war-font-size-xs, 0.75rem);
  }
  .collapse {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border-block-start: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
  }
  .more-actions summary {
    cursor: pointer;
  }
  .line[data-mark='added'],
  .line[data-diff='added'] {
    background: var(--war-color-success-container);
  }
`;
