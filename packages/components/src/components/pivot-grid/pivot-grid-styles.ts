import { css, unsafeCSS } from 'lit';
import { forcedColors } from '../../base/styles.js';

const depthRules = Array.from(
  { length: 11 },
  (_, n) =>
    `th[data-depth='${n}'] .label { padding-inline-start: calc(${n} * var(--_indent)); }`,
).join('\n');

export const pivotGridStyles = [
  css`
    :host {
      --_surface: var(--war-pivot-surface, var(--war-color-surface, Canvas));
      --_text: var(--war-pivot-text, var(--war-color-on-surface, CanvasText));
      --_muted: var(
        --war-pivot-muted,
        var(--war-color-on-surface-muted, GrayText)
      );
      --_border: var(--war-pivot-border, var(--war-color-border, ButtonBorder));
      --_accent: var(--war-pivot-accent, var(--war-color-primary, Highlight));
      --_indent: var(--war-pivot-indent, 1rem);
      display: block;
      color: var(--_text);
      font-size: var(--war-pivot-font-size, 0.9rem);
    }
    :host([hidden]) {
      display: none;
    }
    .scroller {
      overflow: auto;
      max-block-size: var(--war-pivot-height, 28rem);
      border: 1px solid var(--_border);
      background: var(--_surface);
    }
    table {
      border-collapse: separate;
      border-spacing: 0;
      min-inline-size: 100%;
    }
    th,
    td {
      padding: 0.25rem 0.5rem;
      border-block-end: 1px solid var(--_border);
      border-inline-end: 1px solid var(--_border);
      white-space: nowrap;
    }
    thead th {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
      background: var(--_surface);
      font-weight: 600;
      text-align: center;
    }
    tbody th {
      text-align: start;
      font-weight: 500;
      background: var(--_surface);
    }
    tbody th[data-kind='subtotal'],
    tbody th[data-kind='grand'],
    td[data-kind='grand'] {
      font-weight: 700;
    }
    td {
      text-align: end;
      font-variant-numeric: tabular-nums;
    }
    td[data-empty] {
      color: var(--_muted);
    }
    .toggle {
      all: unset;
      cursor: pointer;
      min-inline-size: 24px;
      min-block-size: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--_accent);
    }
    .toggle:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .empty {
      padding: 1rem;
      color: var(--_muted);
    }
    :host([aria-busy='true']) .scroller {
      opacity: 0.6;
    }
    ${unsafeCSS(depthRules)}
  `,
  forcedColors,
];
