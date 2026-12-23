import { css } from 'lit';

/** Styles of the code view: code area, gutter, marks and diagnostics rules. */
export const codeViewCodeStyles = css`
  .code {
    display: block;
    min-inline-size: max-content;
    padding-block: var(--war-space-sm, 0.5rem);
    direction: ltr;
    unicode-bidi: isolate;
    text-align: start;
  }
  :host([wrap]) .code {
    min-inline-size: 0;
  }
  .line {
    display: flex;
    min-block-size: 1lh;
    border-inline-start: 3px solid transparent;
  }
  .line[data-highlight] {
    background: var(
      --war-code-view-highlight-background,
      var(--war-color-primary-container)
    );
    border-inline-start-color: var(
      --war-code-view-highlight-color,
      var(--war-color-primary)
    );
  }
  .line[data-current] {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: -2px;
  }
  .gutter {
    display: flex;
    flex: none;
    user-select: none;
    -webkit-user-select: none;
    color: var(--war-code-view-gutter-color, var(--war-color-neutral));
  }
  .ln {
    min-inline-size: var(--war-code-view-gutter-width, 3ch);
    padding-inline: var(--war-space-sm, 0.5rem);
    text-align: end;
  }
  .mark {
    inline-size: 1.5ch;
    text-align: center;
    font-weight: 700;
  }
  .mark[data-severity='error']::before {
    content: '\\00d7';
  }
  .mark[data-severity='warning']::before {
    content: '!';
  }
  .mark[data-severity='info']::before {
    content: 'i';
  }
  .mark[data-severity='error'] {
    color: var(--war-color-danger);
  }
  .mark[data-severity='warning'] {
    color: var(--war-color-warning);
  }
  .mark[data-severity='info'] {
    color: var(--war-color-info);
  }
  .text {
    flex: 1 1 auto;
    padding-inline: var(--war-space-sm, 0.5rem);
    white-space: pre;
  }
  :host([wrap]) .text {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .d {
    text-decoration-line: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
  }
  .d-error {
    text-decoration-style: wavy;
    text-decoration-color: var(--war-color-danger);
  }
  .d-warning {
    text-decoration-style: dashed;
    text-decoration-color: var(--war-color-warning);
  }
  .d-info {
    text-decoration-style: dotted;
    text-decoration-color: var(--war-color-info);
  }
  .ctl {
    unicode-bidi: isolate;
    border: 1px dashed currentColor;
    border-radius: 2px;
    font-size: 0.75em;
    color: var(--war-color-danger);
  }
  .ctl::before {
    content: attr(data-code);
  }
`;
