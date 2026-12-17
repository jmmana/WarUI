import { css } from 'lit';

/** Styles of the code view: diff, fold and elide rules. */
export const codeViewDiffStyles = css`
  .line[data-mark='removed'],
  .line[data-diff='removed'] {
    background: var(--war-color-danger-container);
  }
  .line[data-mark='warning'] {
    background: var(--war-color-warning-container);
  }
  .line[data-mark='focus'] {
    background: var(--war-color-primary-container);
  }
  .base[data-focus] .line:not([data-mark='focus']) {
    opacity: var(--war-code-view-dim-opacity, 0.55);
  }
  .base[data-focus]:hover .line,
  .base[data-focus]:focus-within .line {
    opacity: 1;
  }
  .fold-toggle,
  .fold-space {
    flex: none;
    inline-size: 1rem;
    min-inline-size: 0;
    min-block-size: 0;
    padding: 0;
    border: 0;
  }
  .fold-toggle {
    cursor: pointer;
    color: inherit;
    background: transparent;
  }
  .fold-toggle::before {
    content: '\\25BE';
  }
  .fold-toggle[aria-expanded='false']::before {
    content: '\\25B8';
  }
  .fold-placeholder,
  .elide-toggle {
    margin-inline-start: var(--war-space-sm, 0.5rem);
    min-block-size: 0;
    font-size: inherit;
    border-style: dashed;
  }
  .gutter-marker {
    flex: none;
    min-inline-size: 1rem;
    text-align: center;
  }
  .path-readout {
    display: flex;
    gap: var(--war-space-sm, 0.5rem);
    align-items: center;
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border-block-end: 1px solid
      var(--war-code-view-border-color, var(--war-color-border-subtle));
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  dialog.full {
    inline-size: min(96vw, 100rem);
    block-size: min(92vh, 100rem);
    padding: var(--war-space-sm, 0.5rem);
    display: flex;
    flex-direction: column;
    gap: var(--war-space-sm, 0.5rem);
    color: inherit;
    background: var(--war-code-view-background, var(--war-color-surface));
  }
  dialog.full:not([open]) {
    display: none;
  }
  dialog.full > war-code-view {
    flex: 1 1 auto;
    min-block-size: 0;
  }
  .problem-action {
    margin-inline-start: var(--war-space-xs, 0.25rem);
  }
  .line[data-mark='added'] .mark::before,
  .line[data-diff='added'] .mark::before {
    content: '+';
  }
  .line[data-mark='removed'] .mark::before,
  .line[data-diff='removed'] .mark::before {
    content: '\\2212';
  }
  .code[data-layout='split'] .line {
    display: grid;
    grid-template-columns: auto 1fr 1fr;
  }
  .scroller[data-diff-layout='split'] {
    container-type: inline-size;
  }
  @container (max-width: 36rem) {
    .code[data-layout='split'] .line {
      display: flex;
    }
    .code[data-layout='split'] .split-dup,
    .code[data-layout='split'] .empty-side {
      display: none;
    }
  }
  .diff-gap {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    background: var(--war-color-neutral-container);
  }
`;
