import { css, unsafeCSS } from 'lit';
import * as codeView from '@warlockcode/warui-core/code-view';
import { tokenStyles } from './code-view-theme.js';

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

export const codeViewStyles = css`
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
  .line:focus-visible {
    outline-offset: -2px;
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
`;
