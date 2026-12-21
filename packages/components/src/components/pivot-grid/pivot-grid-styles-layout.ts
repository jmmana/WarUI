import { css, unsafeCSS } from 'lit';

const depthRules = Array.from(
  { length: 11 },
  (_, n) =>
    `th[data-depth='${n}'] .label { padding-inline-start: calc(${n} * var(--_indent)); }`,
).join('\n');

/** Styles of the pivot grid: frozen, pinned, wrapped and depth layout. */
export const pivotGridLayoutStyles = css`
    @keyframes pivot-flash {
      from {
        background-color: color-mix(in srgb, var(--_accent) 50%, transparent);
      }
    }
    .precision-notice {
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--_border);
    }
    .context-menu {
      position: fixed;
      z-index: 20;
      background: var(--_surface);
      color: var(--_text);
      border: 1px solid var(--_border);
      border-radius: 0.25rem;
      min-inline-size: 10rem;
    }
    .context-menu ul {
      list-style: none;
      margin: 0;
      padding: 0.25rem;
    }
    .context-menu button {
      all: unset;
      display: block;
      inline-size: 100%;
      box-sizing: border-box;
      padding: 0.25rem 0.5rem;
      cursor: pointer;
    }
    .context-menu button:hover,
    .context-menu button:focus-visible {
      background: color-mix(in srgb, var(--_accent) 18%, transparent);
    }
    tr[data-pinned-member] th,
    tr[data-pinned-member] td {
      position: sticky;
      inset-block-start: 0;
      background: var(--_surface);
    }
    .calc-mark {
      margin-inline-end: 0.25rem;
      font-style: italic;
    }
    .empty {
      padding: 1rem;
      color: var(--_muted);
    }
    :host([aria-busy='true']) .scroller {
      opacity: 0.6;
    }
    ${unsafeCSS(depthRules)}
    table[data-freeze-head] thead th {
      position: sticky;
      inset-block-start: var(--war-pivot-sticky-top, 0);
    }
    table[data-sized] {
      table-layout: fixed;
    }
    th[data-frozen],
    th.corner {
      position: sticky;
      z-index: 2;
      background: var(--_surface);
    }
    th[data-frozen='0'] {
      inset-inline-start: var(--war-pivot-rh-0, 0);
    }
    th[data-frozen='1'] {
      inset-inline-start: var(--war-pivot-rh-1, 0);
    }
    th[data-frozen='2'] {
      inset-inline-start: var(--war-pivot-rh-2, 0);
    }
    th[data-frozen='3'] {
      inset-inline-start: var(--war-pivot-rh-3, 0);
    }
    th[data-frozen='4'] {
      inset-inline-start: var(--war-pivot-rh-4, 0);
    }
    th[data-frozen][data-shadow] {
      box-shadow: 4px 0 4px -2px var(--_border);
    }
    thead th.corner {
      z-index: 3;
    }
    table[data-wrap] .htext {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--war-pivot-header-lines, 2);
      overflow: hidden;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    table[data-wrap] thead th {
      white-space: normal;
    }
    .resize-handle {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      inline-size: 6px;
      cursor: col-resize;
    }
    .resize-handle:focus-visible,
    .resize-handle:hover {
      background: var(--_accent);
    }
    tr[data-pinned='bottom'] > * {
      position: sticky;
      inset-block-end: 0;
      background: var(--_surface);
      z-index: 1;
    }
    tr[data-pinned='top'] > * {
      position: sticky;
      inset-block-start: 2.5rem;
      background: var(--_surface);
      z-index: 1;
    }
    table[data-repeat-style='muted'] th[data-repeated] {
      color: var(--_muted);
    }
    th[data-blank] {
      border-block-end-color: transparent;
    }
    table[data-view='flat'] tbody th {
      font-weight: 400;
    }
`;
