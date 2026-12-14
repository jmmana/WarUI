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
      font-family: var(--war-pivot-font-family, inherit);
    }
    :host([hidden]) {
      display: none;
    }
    .scroller {
      overflow: auto;
      max-block-size: var(--war-pivot-height, 28rem);
      border: var(--war-pivot-border-width, 1px) solid var(--_border);
      border-radius: var(--war-pivot-radius, 0);
      box-shadow: var(--war-pivot-shadow, none);
      background: var(--_surface);
    }
    table {
      border-collapse: separate;
      border-spacing: 0;
      min-inline-size: 100%;
    }
    th,
    td {
      padding: var(--war-pivot-space-y, 0.25rem)
        var(--war-pivot-space-x, 0.5rem);
      border-block-end: var(--war-pivot-border-width, 1px) solid var(--_border);
      border-inline-end: var(--war-pivot-border-width, 1px) solid var(--_border);
      white-space: nowrap;
    }
    thead th {
      position: relative;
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
    td.cf-good {
      background: color-mix(
        in srgb,
        var(--war-color-success, Highlight) 22%,
        var(--_surface)
      );
    }
    td.cf-warning {
      background: color-mix(
        in srgb,
        var(--war-color-warning, Mark) 28%,
        var(--_surface)
      );
    }
    td.cf-bad {
      background: color-mix(
        in srgb,
        var(--war-color-error, Highlight) 22%,
        var(--_surface)
      );
    }
    td.cf-neutral {
      background: color-mix(in srgb, var(--_muted) 14%, var(--_surface));
    }
    td.has-bar {
      --_bar-dir: to right;
      background-image: linear-gradient(
        var(--_bar-dir),
        transparent var(--war-pivot-bar-start, 0%),
        var(--war-pivot-bar-color, var(--_accent))
          var(--war-pivot-bar-start, 0%),
        var(--war-pivot-bar-color, var(--_accent))
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%)),
        transparent
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%))
      );
    }
    td.has-bar[data-bar-fill='gradient'] {
      background-image: linear-gradient(
        var(--_bar-dir),
        color-mix(
            in srgb,
            var(--war-pivot-bar-color, var(--_accent)) 20%,
            transparent
          )
          var(--war-pivot-bar-start, 0%),
        var(--war-pivot-bar-color, var(--_accent))
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%)),
        transparent
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%))
      );
    }
    td.has-bar[data-bar-dir='rtl'] {
      --_bar-dir: to left;
    }
    :host(:dir(rtl)) td.has-bar[data-bar-dir='context'] {
      --_bar-dir: to left;
    }
    .cf-icon {
      display: inline-flex;
      align-items: center;
      margin-inline-end: 0.25rem;
      color: inherit;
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
    .toolbar {
      padding-block-end: 0.25rem;
    }
    .workspace {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
    }
    .main {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    .field-list {
      flex: 0 0 auto;
      inline-size: var(--war-pivot-panel-width, 18rem);
      max-inline-size: 100%;
      border: 1px solid var(--_border);
      background: var(--_surface);
      padding: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      position: relative;
    }
    .workspace[data-position='start'] .field-list {
      order: -1;
    }
    .field-list[data-mode='dialog'] {
      position: absolute;
      z-index: 5;
      inset-block-start: 2rem;
      inset-inline-end: 0;
    }
    .workspace:has(.field-list[data-mode='dialog']) {
      position: relative;
    }
    .field-list[data-layout='sideBySide'] {
      flex-direction: row;
      inline-size: auto;
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .panel-head h3 {
      margin: 0;
      font-size: 1rem;
    }
    .tree {
      overflow: auto;
      max-block-size: var(--war-pivot-tree-height, 17.5rem);
      border: 1px solid var(--_border);
    }
    .tree-item {
      min-block-size: 28px;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      cursor: default;
    }
    .tree-item:focus-visible,
    .chip:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .tree-item[data-depth='1'] {
      padding-inline-start: 1rem;
    }
    .tree-item[data-depth='2'] {
      padding-inline-start: 2rem;
    }
    .tree-item[data-depth='3'] {
      padding-inline-start: 3rem;
    }
    .tree-item[data-depth='4'] {
      padding-inline-start: 4rem;
    }
    .zones {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .field-list[data-zone-grid='1x4'] .zones {
      grid-template-columns: 1fr;
    }
    .zone,
    .bar-zone {
      border: 1px dashed var(--_border);
      min-block-size: 2.5rem;
      padding: 0.25rem;
    }
    .zone-title {
      margin: 0 0 0.25rem;
      font-size: 0.8rem;
      color: var(--_muted);
    }
    .chips {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.125rem 0.5rem;
      border: 1px solid var(--_border);
      border-radius: 1rem;
      background: var(--_surface);
      cursor: grab;
    }
    .chip[data-grabbed] {
      outline: 2px dashed var(--_accent);
    }
    .chip-button {
      all: unset;
      cursor: pointer;
      min-inline-size: 24px;
      min-block-size: 24px;
      text-align: center;
    }
    .chip-button:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .grouping-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding-block-end: 0.5rem;
      max-inline-size: 100%;
    }
    .splitter {
      inline-size: 6px;
      align-self: stretch;
      cursor: col-resize;
      background: var(--_border);
    }
    .message {
      color: var(--_accent);
      margin: 0;
    }
    .menu,
    .popup,
    .dialog,
    .confirm {
      border: 1px solid var(--_border);
      background: var(--_surface);
      padding: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-inline-size: 22rem;
    }
    .members {
      overflow: auto;
      max-block-size: 14rem;
    }
    .member {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      min-block-size: 28px;
    }
    th .label[dir='auto'] {
      unicode-bidi: isolate;
    }
    :host(:dir(rtl)) [data-mirrorable] {
      transform: scaleX(-1);
    }
    :host(:dir(rtl)) .toggle {
      text-align: end;
    }
    .a11y-live {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .a11y-menu {
      position: absolute;
      z-index: 20;
      margin: 0;
      padding: 0.25rem;
      list-style: none;
      background: var(--war-pivot-menu-bg, Canvas);
      color: var(--war-pivot-menu-fg, CanvasText);
      border: 1px solid currentColor;
    }
    .a11y-menu button {
      display: block;
      inline-size: 100%;
      text-align: start;
      min-block-size: 24px;
    }
    :host([data-density='compact']) .toggle,
    :host([data-density='compact']) .resize-handle {
      min-inline-size: 24px;
      min-block-size: 24px;
    }
    :host([data-density='standard']) .toggle {
      min-inline-size: 32px;
      min-block-size: 32px;
    }
    :host([data-density='comfortable']) .toggle {
      min-inline-size: 40px;
      min-block-size: 40px;
    }
    :host([data-reduced-motion]) *,
    :host([data-reduced-motion]) *::before {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
    th:focus-visible,
    td:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-focus-ring-color, Highlight);
      outline-offset: calc(
        -1 *
          var(--war-focus-ring-width, 2px) - var(--war-focus-ring-offset, 0px)
      );
    }
    :host([data-focus-always]) th:focus,
    :host([data-focus-always]) td:focus {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-focus-ring-color, Highlight);
      outline-offset: calc(-1 * var(--war-focus-ring-width, 2px));
    }
    .scroller {
      scroll-padding-block-start: var(--war-pivot-scroll-padding, 3rem);
      scroll-padding-inline-start: var(--war-pivot-scroll-padding-inline, 6rem);
    }
    .live {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .value-dialog {
      position: fixed;
      inset-block-start: 20%;
      inset-inline: 0;
      margin-inline: auto;
      inline-size: min(24rem, 90vw);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      background: var(--_surface);
      color: var(--_text);
      border: 1px solid var(--_border);
      border-radius: 0.5rem;
      z-index: 10;
    }
    .value-dialog label {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }
    .rule-editor {
      position: fixed;
      inset-block-start: 10%;
      inset-inline: 0;
      margin-inline: auto;
      inline-size: min(48rem, 94vw);
      max-block-size: 80vh;
      overflow: auto;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      background: var(--_surface);
      color: var(--_text);
      border: 1px solid var(--_border);
      border-radius: 0.5rem;
      z-index: 10;
    }
    .rule-editor .rules {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .rule-editor .rule {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      align-items: center;
    }
    .rule-legend {
      margin-block-start: 0.5rem;
      padding: 0.5rem;
      border: 1px solid var(--_border);
    }
    .legend-swatch {
      display: inline-block;
      inline-size: 1rem;
      block-size: 1rem;
      margin-inline-end: 0.5rem;
      border: 1px solid var(--_text);
    }
    .cf-pattern-0 {
      background-image: repeating-linear-gradient(
        45deg,
        color-mix(in srgb, var(--_text) 55%, transparent) 0 2px,
        transparent 2px 6px
      );
    }
    .cf-pattern-1 {
      background-image: repeating-linear-gradient(
        135deg,
        color-mix(in srgb, var(--_text) 55%, transparent) 0 2px,
        transparent 2px 6px
      );
    }
    .cf-pattern-2 {
      background-image: radial-gradient(
        color-mix(in srgb, var(--_text) 55%, transparent) 1px,
        transparent 1.5px
      );
      background-size: 6px 6px;
    }
    .cf-pattern-3 {
      background-image: repeating-linear-gradient(
        0deg,
        color-mix(in srgb, var(--_text) 55%, transparent) 0 2px,
        transparent 2px 6px
      );
    }
    @media (forced-colors: active) {
      td:focus-visible,
      th:focus-visible,
      :host([data-focus-always]) td:focus,
      :host([data-focus-always]) th:focus {
        outline: 2px solid Highlight;
      }
      td[data-selected],
      td[data-active] {
        background: Highlight;
        color: HighlightText;
        forced-color-adjust: none;
      }
      tr[data-kind='subtotal'] > *,
      tr[data-kind='grand'] > * {
        font-weight: 700;
        border-block-start: 2px solid CanvasText;
      }
      .toggle svg,
      .toggle {
        color: ButtonText;
        forced-color-adjust: auto;
      }
      :host([data-preserve-colors]) td[data-rules],
      :host([data-preserve-colors]) td.has-bar {
        forced-color-adjust: none;
        color: CanvasText;
        background-color: Canvas;
      }
      td[data-rules] {
        border-inline-start: 3px double CanvasText;
      }
    }
    td[data-selected] {
      background-image: linear-gradient(
        color-mix(in srgb, var(--_accent) 22%, transparent),
        color-mix(in srgb, var(--_accent) 22%, transparent)
      );
    }
    td[data-active] {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
    }
    td[data-flash] {
      outline: 2px dashed var(--_accent);
      outline-offset: -2px;
    }
    @media (prefers-reduced-motion: no-preference) {
      td[data-flash] {
        animation: pivot-flash 0.8s ease-out;
      }
    }
    @keyframes pivot-flash {
      from {
        background-color: color-mix(in srgb, var(--_accent) 50%, transparent);
      }
    }
    .precision-notice {
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--_border);
    }
    .selection-summary {
      display: flex;
      gap: 1rem;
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
    .tip {
      position: fixed;
      z-index: 30;
      padding: 0.25rem 0.5rem;
      background: var(--_text);
      color: var(--_surface);
      border-radius: 0.25rem;
      inset-block-end: 1rem;
      inset-inline-start: 1rem;
    }
    .drill {
      margin-block-start: 0.5rem;
      padding: 0.5rem;
      border: 1px solid var(--_border);
      background: var(--_surface);
    }
    .drill-dialog {
      position: fixed;
      inset-block-start: 10%;
      inset-inline: 0;
      margin-inline: auto;
      inline-size: min(48rem, 94vw);
      max-block-size: 80vh;
      overflow: auto;
      z-index: 10;
    }
    .drill-scroll {
      max-block-size: 16rem;
      overflow: auto;
    }
    .breadcrumb {
      padding: 0.25rem 0.5rem;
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
  `,
  css`
    :host([data-war-theme='dark']) {
      color-scheme: dark;
    }
    :host([data-war-theme='light']) {
      color-scheme: light;
    }
    :host([data-war-theme='high-contrast']) {
      --war-pivot-border-width: var(--war-pivot-hc-border-width, 2px);
      --_border: var(--war-pivot-border, CanvasText);
    }
    thead th {
      background: var(--war-pivot-header-surface, var(--_surface));
      font-weight: var(--war-pivot-font-weight-header, 600);
    }
    tbody tr[data-kind='subtotal'] th,
    tbody tr[data-kind='subtotal'] td {
      background: var(
        --war-pivot-total-surface,
        color-mix(in srgb, var(--_muted) 10%, var(--_surface))
      );
      font-weight: var(--war-pivot-font-weight-total, 700);
    }
    tbody tr[data-kind='grand'] th,
    tbody tr[data-kind='grand'] td {
      background: var(
        --war-pivot-grand-surface,
        color-mix(in srgb, var(--_muted) 18%, var(--_surface))
      );
      font-weight: var(--war-pivot-font-weight-total, 700);
    }
    :host([data-zebra]) tbody tr[data-kind='leaf']:nth-of-type(even) td {
      background: var(
        --war-pivot-zebra-surface,
        color-mix(in srgb, var(--_muted) 6%, var(--_surface))
      );
    }
    tbody tr:hover td {
      background: var(--war-pivot-hover-surface, inherit);
    }
    td[aria-selected='true'] {
      background: var(
        --war-pivot-selection-surface,
        color-mix(in srgb, var(--_accent) 24%, var(--_surface))
      );
    }
    :focus-visible {
      outline: 2px solid var(--war-pivot-focus-ring, var(--_accent));
      outline-offset: -2px;
    }
    .chip.dragging,
    .zone[data-over] {
      background: var(
        --war-pivot-drag-surface,
        color-mix(in srgb, var(--_accent) 18%, var(--_surface))
      );
    }
    :host([data-density='compact']) {
      --war-pivot-space-x: 0.375rem;
      --war-pivot-space-y: 0.125rem;
    }
    :host([data-density='comfortable']) {
      --war-pivot-space-x: 0.75rem;
      --war-pivot-space-y: 0.5rem;
    }
    .scroller,
    th,
    td,
    .toggle {
      transition-duration: var(--war-pivot-motion-duration, 150ms);
      transition-timing-function: var(--war-pivot-motion-easing, ease);
    }
    :host([data-motion='off']) * {
      transition-duration: 0s !important;
      animation-duration: 0s !important;
    }
    @media (prefers-reduced-motion: reduce) {
      :host([data-motion='auto']) * {
        transition-duration: 0s !important;
        animation-duration: 0s !important;
      }
    }
    @media print {
      :host {
        color-scheme: light;
      }
      .scroller {
        overflow: visible;
        max-block-size: none;
        border: 0;
      }
      thead {
        display: table-header-group;
      }
      tr {
        break-inside: avoid;
      }
      .toggle,
      .field-list,
      .grouping-bar {
        display: none;
      }
    }
    :host([data-unstyled]) :is(.scroller, table, th, td, tr, thead, tbody) {
      all: revert-layer;
    }
  `,
  forcedColors,
];
