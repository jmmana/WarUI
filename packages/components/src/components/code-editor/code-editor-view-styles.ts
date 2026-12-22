import { css, unsafeCSS } from 'lit';
import { getTokenRules } from '../code-view/code-view-theme.js';

/** Styles of the painted layer: lines, numbers, matches, underlines and token colours. */
export const codeEditorViewStyles = css`
  .surface[data-painted] textarea {
    color: transparent;
    caret-color: var(--war-code-editor-color, var(--war-color-on-surface));
  }
  textarea::selection {
    background: color-mix(in srgb, var(--war-color-primary) 30%, transparent);
  }
  .layer {
    position: absolute;
    inset-block-start: 0;
    left: 0;
    overflow: hidden;
    pointer-events: none;
    tab-size: var(--tab);
  }
  .rows {
    position: relative;
  }
  .row {
    position: relative;
    min-block-size: 1.25rem;
    padding-inline: calc(var(--gutter) + 0.75rem) 0.75rem;
  }
  .row[data-active] {
    background: var(
      --war-code-editor-active-line,
      color-mix(in srgb, var(--war-color-primary) 9%, transparent)
    );
  }
  .text {
    display: inline-block;
    min-inline-size: 1px;
    transform: translateX(var(--shift, 0px));
  }
  :host([wrap]) .text {
    display: inline;
    transform: none;
  }
  .num {
    display: none;
    position: absolute;
    inset-block: 0;
    left: 0;
    z-index: 1;
    box-sizing: border-box;
    inline-size: var(--gutter);
    padding-inline: 0.25rem 0.5rem;
    text-align: right;
    white-space: pre;
    background: var(
      --war-code-editor-gutter-background,
      var(--war-color-neutral-container)
    );
    color: var(
      --war-code-editor-gutter-color,
      var(--war-color-on-neutral-container)
    );
  }
  :host([line-numbers]) .num {
    display: block;
  }
  .num[data-severity]::before {
    position: absolute;
    left: 0.125rem;
    font-weight: 700;
  }
  .num[data-severity='error']::before {
    content: '●';
    color: var(--war-color-danger);
  }
  .num[data-severity='warning']::before {
    content: '▲';
    color: var(--war-color-warning);
  }
  .num[data-severity='info']::before {
    content: 'i';
    color: var(--war-color-info);
  }
  .m {
    background: var(
      --war-code-editor-match,
      color-mix(in srgb, var(--war-color-warning) 35%, transparent)
    );
  }
  .cur {
    outline: 1px solid var(--war-color-warning);
  }
  .br {
    outline: 1px solid var(--war-color-primary);
  }
  .d-error,
  .d-warning,
  .d-info {
    text-decoration: underline wavy var(--war-color-danger);
    text-decoration-skip-ink: none;
  }
  .d-warning {
    text-decoration-color: var(--war-color-warning);
  }
  .d-info {
    text-decoration-color: var(--war-color-info);
  }
  ${unsafeCSS(getTokenRules('--war-code-editor-token-'))}
`;
