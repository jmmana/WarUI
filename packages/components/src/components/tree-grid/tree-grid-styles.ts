import { css, unsafeCSS } from 'lit';
import { layoutStyles } from './tree-grid-styles-layout.js';
import { menuStyles } from './tree-grid-styles-menus.js';
import { selectionStyles } from './tree-grid-styles-selection.js';
import { guideStyles } from './tree-grid-styles-guides.js';
import { groupStyles } from './tree-grid-styles-groups.js';
import { columnStyles } from './tree-grid-styles-columns.js';
import { editingStyles } from './tree-grid-styles-editing.js';
import { dragStyles } from './tree-grid-styles-dnd.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';

/** Forced-colors rules: selector lists and their declarations. */
const forcedRules: readonly (readonly [readonly string[], string])[] = [
  [['.row:nth-child(even)'], 'background: Canvas;'],
  [
    [".row[aria-selected='true']"],
    'outline: 2px solid Highlight; outline-offset: -2px; border-inline-start: 4px solid Highlight;',
  ],
  [[".row[aria-disabled='true']"], 'color: GrayText;'],
  [[".row[aria-disabled='true'] .chev"], 'border-color: GrayText;'],
  [['.toggle'], 'color: CanvasText;'],
  [['.chev'], 'border-color: CanvasText;'],
  [
    ['.conn::before', '.conn::after', '.guide::before'],
    'border-color: CanvasText;',
  ],
  [
    ['.row:focus-visible', '.cell:focus-visible'],
    'outline: 3px solid Highlight;',
  ],
];
const forcedCss = (prefix: string): string =>
  forcedRules
    .map(
      ([sels, body]) =>
        `${sels.map((x) => `${prefix}${x.replaceAll('`', '')}`).join(',')} { ${body} }`,
    )
    .join('\n');

export const treeGridStyles = [
  layoutStyles,
  menuStyles,
  selectionStyles,
  guideStyles,
  groupStyles,
  columnStyles,
  editingStyles,
  dragStyles,
  css`
    @media (forced-colors: active) {
      .conn::before,
      .conn::after,
      .guide::before {
        border-color: CanvasText;
      }
      .row[aria-selected='true'] {
        outline: 1px solid Highlight;
      }
    }
  `,
  css`
    .row:focus-visible,
    .cell:focus-visible {
      outline: 2px solid
        var(--war-tg-focus, var(--war-tree-focus, var(--_accent)));
      outline-offset: -2px;
    }
    .row[aria-selected='true'] {
      box-shadow: inset 3px 0 0 var(--_accent);
    }
    .row[aria-invalid='true'],
    .cell[aria-invalid='true'] {
      border-inline-start: 3px double var(--_danger);
    }
    .cell {
      unicode-bidi: isolate;
    }
    :host([data-motion='reduce']) *,
    :host([data-motion='reduce']) *::before,
    :host([data-motion='reduce']) *::after {
      transition-duration: 0s !important;
      animation-duration: 0s !important;
      scroll-behavior: auto !important;
    }
    :host([theme='high-contrast']) {
      --_surface: Canvas;
      --_text: CanvasText;
      --_muted: CanvasText;
      --_border: CanvasText;
      --_accent: Highlight;
    }
    :host([theme='high-contrast']) .row:focus-visible,
    :host([theme='high-contrast']) .cell:focus-visible {
      outline-width: 3px;
    }
    :host([data-a11y-debug]) [role] {
      outline: 1px dashed var(--_accent);
    }
    :host([data-a11y-debug]) [role]::before {
      content: attr(role);
      font-size: 0.6rem;
      color: var(--_muted);
    }
    .help {
      position: fixed;
      inset: 10% 20%;
      z-index: 10;
      overflow: auto;
      padding: 1rem;
      background: var(--_surface);
      color: var(--_text);
      border: 2px solid var(--_border);
    }
    .help dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 0.25rem 1rem;
    }
    @media (pointer: coarse) {
      .toggle,
      .cell button,
      .cell input {
        min-inline-size: 44px;
        min-block-size: 44px;
      }
    }
  `,
  css`
    @media (forced-colors: active) {
      ${unsafeCSS(forcedCss(''))}
    }
    ${unsafeCSS(forcedCss(':host([data-forced-preview]) '))}
  `,
  reducedMotion,
  forcedColors,
];
