import { css, unsafeCSS } from 'lit';
import * as codeView from '@warlockcode/warui-core/code-view';
import { tokenStyles } from './code-view-theme.js';
import { codeViewBaseStyles } from './code-view-styles-base.js';
import { codeViewCodeStyles } from './code-view-styles-code.js';
import { codeViewFooterStyles } from './code-view-styles-footer.js';
import { codeViewAnnotationsStyles } from './code-view-styles-annotations.js';
import { codeViewDiffStyles } from './code-view-styles-diff.js';

const tokenRules = codeView.tokenCategories
  .map((cat) => {
    const s = tokenStyles[cat];
    return `.t-${cat}{color:var(--war-code-view-token-${cat},var(--war-color-${s.role}));${
      s.weight
        ? `font-weight:var(--war-code-view-token-${cat}-weight,${s.weight});`
        : ''
    }${s.style ? `font-style:var(--war-code-view-token-${cat}-style,${s.style});` : ''}${
      s.decoration ? `text-decoration:${s.decoration};` : ''
    }}`;
  })
  .join('\n');

/** Styles of the code view: the purpose files, then density, theme, inline, media query, focus and token color rules. */
export const codeViewStyles = css`
  ${codeViewBaseStyles}
  ${codeViewCodeStyles}
  ${codeViewFooterStyles}
  ${codeViewAnnotationsStyles}
  ${codeViewDiffStyles}
  .diff-summary,
  .diff-badge {
    font-size: var(--war-font-size-xs, 0.75rem);
    white-space: nowrap;
  }
  .scroller[data-overflow-end] {
    box-shadow: inset -0.75rem 0 0.5rem -0.5rem
      color-mix(in srgb, currentColor 30%, transparent);
  }
  .scroller[data-overflow-start] {
    box-shadow: inset 0.75rem 0 0.5rem -0.5rem
      color-mix(in srgb, currentColor 30%, transparent);
  }
  .scroller[data-overflow-start][data-overflow-end] {
    box-shadow:
      inset 0.75rem 0 0.5rem -0.5rem
        color-mix(in srgb, currentColor 30%, transparent),
      inset -0.75rem 0 0.5rem -0.5rem
        color-mix(in srgb, currentColor 30%, transparent);
  }
  :host([density='compact']) .scroller {
    line-height: 1.25;
  }
  :host([density='comfortable']) .scroller {
    line-height: 1.8;
  }
  :host([variant='flat']) .base {
    border: 0;
    border-radius: 0;
  }
  :host([variant='plain']) .base {
    border: 0;
    border-radius: 0;
    background: transparent;
  }
  :host([variant='plain']) .header {
    background: transparent;
    border-block-end: 0;
  }
  :host([theme='high-contrast']) .base {
    border-width: 2px;
    border-color: var(--war-color-on-surface);
  }
  :host([theme='high-contrast']) [class^='t-'] {
    color: var(--war-color-on-surface);
  }
  :host([theme='high-contrast']) [class^='t-keyword'] {
    font-weight: 700;
  }
  :host([theme='high-contrast']) .t-string {
    text-decoration: underline dotted;
  }
  :host([theme='high-contrast']) .t-comment {
    font-style: italic;
  }
  :host([inline]) {
    display: inline;
  }
  :host([inline]) .base,
  :host([inline]) .scroller,
  :host([inline]) .code,
  :host([inline]) .line,
  :host([inline]) .text {
    display: inline;
    border: 0;
    padding: 0;
    min-inline-size: 0;
    overflow: visible;
    white-space: pre-wrap;
  }
  :host([inline]) .gutter,
  :host([inline]) .footer,
  :host([inline]) .caption {
    display: none;
  }
  @media (pointer: coarse) {
    button,
    summary,
    .find-input {
      min-block-size: 2.75rem;
      min-inline-size: 2.75rem;
    }
  }
  button,
  summary {
    min-block-size: 1.5rem;
    min-inline-size: 1.5rem;
  }
  ${unsafeCSS(tokenRules)}
  @media (forced-colors: active) {
    .base,
    .header,
    .status,
    button {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
    }
    .line[data-highlight] {
      background: Canvas;
      border-inline-start-color: Highlight;
      outline: 1px solid Highlight;
    }
    .line[data-current] {
      outline-color: Highlight;
    }
    .d {
      text-decoration-color: CanvasText;
    }
    .ctl {
      color: CanvasText;
    }
    [class^='t-'] {
      color: CanvasText;
    }
    .t-comment {
      color: GrayText;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
      scroll-behavior: auto !important;
    }
  }
  @media print {
    .header button,
    .find,
    .collapse {
      display: none;
    }
    .scroller {
      overflow: visible;
      max-block-size: none;
      block-size: auto;
    }
    .code {
      min-inline-size: 0;
    }
    .text {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
  }
  .line:focus-visible {
    outline-offset: -2px;
  }
`;
