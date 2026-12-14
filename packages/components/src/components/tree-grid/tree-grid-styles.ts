import { css, unsafeCSS } from 'lit';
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
  css`
    :host {
      --_surface: var(
        --war-tg-surface,
        var(--war-tree-surface, var(--war-color-surface, Canvas))
      );
      --_text: var(
        --war-tg-text,
        var(--war-tree-text, var(--war-color-on-surface, CanvasText))
      );
      --_muted: var(
        --war-tg-muted,
        var(--war-tree-muted, var(--war-color-on-surface-muted, GrayText))
      );
      --_border: var(
        --war-tg-border,
        var(--war-tree-border, var(--war-color-border, ButtonBorder))
      );
      --_accent: var(
        --war-tg-accent,
        var(--war-tree-accent, var(--war-color-primary, Highlight))
      );
      --_danger: var(
        --war-tg-danger,
        var(--war-tree-danger, var(--war-color-danger, LinkText))
      );
      --_row-h: var(--war-tg-row-height, var(--war-tree-row-height, 2rem));
      --_indent-size: var(--war-tg-indent, var(--war-tree-indent, 1rem));
      --_toggle: max(
        24px,
        var(--war-tg-toggle-size, var(--war-tree-toggle-size, 1.5rem))
      );
      display: block;
      color: var(--_text);
      font-family: var(--war-tg-font-family, inherit);
      font-size: var(--war-tg-font-size, var(--war-tree-font-size, 0.9rem));
    }
    :host([data-scheme='light']),
    :host([data-scheme='dark']) {
      --_surface: var(--war-tg-surface, Canvas);
      --_text: var(--war-tg-text, CanvasText);
      --_muted: var(--war-tg-muted, GrayText);
      --_border: var(--war-tg-border, ButtonBorder);
      --_accent: var(--war-tg-accent, Highlight);
      --_danger: var(--war-tg-danger, LinkText);
    }
    :host([data-scheme='light']) {
      color-scheme: light;
    }
    :host([data-scheme='dark']) {
      color-scheme: dark;
    }
    :host([hidden]) {
      display: none;
    }
    .scroller {
      overflow: auto;
      max-block-size: var(--war-tg-height, var(--war-tree-height, 24rem));
      border-radius: var(--war-tg-radius, 0);
      border: 1px solid var(--_border);
      background: var(--_surface);
    }
    .grid {
      display: block;
      min-inline-size: max-content;
    }
    .head,
    .row {
      display: flex;
      align-items: center;
      min-block-size: var(--_row-h);
    }
    .head {
      position: sticky;
      inset-block-start: 0;
      z-index: 2;
      background: var(--_surface);
      border-block-end: 1px solid var(--_border);
      font-weight: 600;
    }
    .cell,
    .hcell {
      flex: 1 1 8rem;
      min-inline-size: 0;
      padding-inline: 0.5rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .row:focus-visible,
    .row[data-focused] {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
    }
    .row.tinted {
      background: color-mix(
        in srgb,
        var(--_accent) var(--_tint, 0%),
        transparent
      );
    }
    .row:hover {
      background: var(--war-tg-row-hover, transparent);
    }
    .row[aria-selected='true'] {
      background: var(
        --war-tg-row-selected,
        color-mix(in srgb, var(--_accent) 14%, transparent)
      );
    }
    .row[aria-busy='true'] {
      cursor: progress;
    }
    .tree-cell {
      display: flex;
      align-items: center;
      padding-inline-start: calc(
        var(--_level, 0) * var(--_indent, var(--_indent-size))
      );
    }
    .toggle {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      inline-size: max(var(--_toggle), var(--_target, 0px));
      block-size: max(var(--_toggle), var(--_target, 0px));
      min-inline-size: max(var(--_toggle), var(--_target, 0px));
      cursor: pointer;
      user-select: none;
    }
    .toggle.spacer {
      cursor: default;
    }
    .chev {
      inline-size: 0.45rem;
      block-size: 0.45rem;
      border-inline-end: 2px solid currentcolor;
      border-block-end: 2px solid currentcolor;
      transform: rotate(-45deg);
      transition: transform 0.15s ease;
    }
    .scroller:dir(rtl) .toggle:not([data-no-mirror]) .chev {
      transform: rotate(135deg);
    }
    .scroller:dir(rtl) .toggle[data-no-mirror] .chev {
      transform: rotate(-45deg);
    }
    .lvl-badge {
      flex: none;
      margin-inline-end: 0.25rem;
      padding-inline: 0.25rem;
      border-radius: 0.5rem;
      border: 1px solid var(--_border);
      color: var(--_muted);
      font-size: 0.7em;
    }
    .row[aria-expanded='true'] .chev {
      transform: rotate(45deg);
    }
    .cell[dir],
    .label[dir] {
      unicode-bidi: isolate;
    }
    .icon {
      display: inline-flex;
      inline-size: var(--war-tg-icon-size, 1em);
      block-size: var(--war-tg-icon-size, 1em);
      color: currentcolor;
    }
    .icon > svg {
      inline-size: 100%;
      block-size: 100%;
      fill: currentcolor;
    }
    .scroller:dir(rtl) .icon[data-mirror] {
      transform: scaleX(-1);
    }
    .label {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .filler .label {
      color: var(--_muted);
      font-style: italic;
    }
    .notice {
      color: var(--_muted);
      padding-inline: 0.5rem;
    }
    .hcell[data-sortable] {
      cursor: pointer;
    }
    .sort-ind,
    .sort-badge,
    .filter-ind {
      margin-inline-start: 0.25rem;
      font-size: 0.75em;
    }
    .sort-badge {
      border: 1px solid var(--_border);
      border-radius: 50%;
      min-inline-size: 1.2em;
      text-align: center;
    }
    .frow .fcell {
      display: flex;
      gap: 0.25rem;
      align-items: center;
    }
    .frow input,
    .frow select {
      min-inline-size: 0;
      flex: 1;
      font: inherit;
      color: inherit;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
    .frow input[aria-invalid='true'] {
      outline: 2px solid var(--_accent);
    }
    .menu-btn,
    .fclear {
      min-inline-size: max(24px, var(--_target, 0px));
      min-block-size: max(24px, var(--_target, 0px));
      background: transparent;
      border: 0;
      color: inherit;
      cursor: pointer;
    }
    .status-bar {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.25rem 0.5rem;
      border-block-start: 1px solid var(--_border);
    }
    .sb-group {
      display: flex;
      gap: 1rem;
    }
    .sb-label {
      opacity: 0.7;
      margin-inline-end: 0.25rem;
    }
    .toolbar {
      display: flex;
      flex-wrap: nowrap;
      gap: 0.25rem;
      align-items: center;
      padding: 0.25rem;
      position: relative;
      overflow: hidden;
      border-block-end: 1px solid var(--_border);
    }
    .tb-btn,
    .tb-more {
      min-block-size: 24px;
      background: transparent;
      border: 1px solid var(--_border);
      color: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    .tb-btn[aria-pressed='true'] {
      outline: 2px solid var(--_focus, currentColor);
    }
    .tb-btn[aria-disabled='true'] {
      opacity: 0.5;
      cursor: default;
    }
    .tb-menu {
      position: absolute;
      inset-inline-end: 0;
      inset-block-start: 100%;
      z-index: 15;
      display: grid;
      padding: 0.25rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
    .ctx-menu,
    .ctx-sub {
      position: fixed;
      z-index: 20;
      display: grid;
      padding: 0.25rem;
      min-inline-size: 11rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
    .ctx-sub {
      position: absolute;
      inset-inline-start: 100%;
      inset-block-start: 0;
    }
    .ctx-item {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding: 0.25rem 0.5rem;
      cursor: pointer;
      position: relative;
    }
    .ctx-item:focus-visible,
    .ctx-item:hover {
      outline: 2px solid var(--_focus, currentColor);
      outline-offset: -2px;
    }
    .ctx-item[aria-disabled='true'] {
      opacity: 0.5;
      cursor: default;
    }
    .ctx-shortcut {
      margin-inline-start: auto;
      opacity: 0.7;
    }
    .ctx-sep {
      border-block-start: 1px solid var(--_border);
      margin-block: 0.25rem;
    }
    .menu {
      position: absolute;
      inset-block-start: 2.25rem;
      z-index: 5;
      display: grid;
      gap: 0.5rem;
      padding: 0.5rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
      min-inline-size: 14rem;
    }
    .menu .mbody {
      display: grid;
      gap: 0.25rem;
    }
    .menu .set {
      max-block-size: 10rem;
      overflow: auto;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .menu .mfoot {
      display: flex;
      gap: 0.25rem;
    }
    .qs {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding-block-end: 0.25rem;
    }
    .qs input {
      flex: 1;
      font: inherit;
    }
    .qs-count {
      color: var(--_muted);
      font-variant-numeric: tabular-nums;
    }
    mark {
      background: color-mix(in srgb, var(--_accent) 35%, transparent);
      color: inherit;
      text-decoration: underline;
    }
    .row[data-active-match] mark {
      background: color-mix(in srgb, var(--_accent) 70%, transparent);
      outline: 1px solid var(--_accent);
    }
    .row[data-active-match] {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
    }
    .war-context-row {
      color: var(--_muted);
      font-style: italic;
    }
    .count-badge {
      margin-inline-start: 0.5rem;
      padding-inline: 0.4rem;
      border: 1px solid var(--_border);
      border-radius: 1em;
      font-size: 0.75em;
      color: var(--_muted);
    }
    .sel-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: max(24px, var(--_target, 0px));
      min-block-size: max(24px, var(--_target, 0px));
      cursor: pointer;
    }
    .sel-box[aria-disabled='true'] {
      cursor: not-allowed;
      opacity: 0.5;
    }
    .row.selected {
      background: color-mix(in srgb, var(--_accent) 18%, transparent);
    }
    .cell[aria-selected='true'] {
      background: color-mix(in srgb, var(--_accent) 25%, transparent);
      outline: 1px solid var(--_accent);
      outline-offset: -1px;
    }
    .sel-count,
    .sel-dot {
      margin-inline-start: 0.5rem;
      font-size: 0.75em;
      color: var(--_muted);
    }
    .sel-summary,
    .pager {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding-block: 0.25rem;
      color: var(--_muted);
    }
    .empty {
      padding: 1rem;
      color: var(--_muted);
    }
    .spin {
      inline-size: 0.8rem;
      block-size: 0.8rem;
      border: 2px solid var(--_border);
      border-block-start-color: var(--_accent);
      border-radius: 50%;
      animation: war-tree-spin 0.8s linear infinite;
    }
    @keyframes war-tree-spin {
      to {
        transform: rotate(360deg);
      }
    }
    .tree-cell {
      position: relative;
    }
    .pinned {
      position: sticky;
      inset-inline-start: 0;
      z-index: 1;
      background: var(--_surface);
    }
    .guide,
    .conn {
      flex: none;
      position: relative;
      inline-size: var(--_indent, var(--_indent-size));
      align-self: stretch;
    }
    .guide::before {
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-start: calc(var(--_toggle) / 2);
      border-inline-start: 1px solid
        var(--war-tg-guide, var(--war-tree-guide-color, var(--_border)));
    }
    .guide[data-active='true']::before {
      border-inline-start-color: var(
        --war-tree-guide-active-color,
        var(--_accent)
      );
    }
    .conn::before,
    .conn::after {
      content: '';
      position: absolute;
      inset-inline-start: calc(var(--_toggle) / 2);
      border-color: var(--war-tree-connector-color, var(--_border));
      border-style: solid;
      border-width: 0;
    }
    .conn.pass::before,
    .conn.tee::before {
      inset-block: 0;
      border-inline-start-width: var(--war-tree-connector-width, 1px);
    }
    .conn.elbow::before {
      inset-block-start: 0;
      block-size: 50%;
      border-inline-start-width: var(--war-tree-connector-width, 1px);
    }
    .conn.tee::after,
    .conn.elbow::after {
      inset-block-start: 50%;
      inline-size: 50%;
      border-block-start-width: var(--war-tree-connector-width, 1px);
    }
    .conn.dashed::before,
    .conn.dashed::after {
      border-style: dashed;
    }
    .toggle.rotate .chev,
    .toggle.rotate > :first-child {
      transition: transform 0.15s ease;
    }
    .toggle.rotate.open > :first-child {
      transform: rotate(90deg);
    }
    .scroller:dir(rtl)
      .toggle:not([data-no-mirror]).rotate:not(.open)
      > :first-child {
      transform: scaleX(-1);
    }
    .scroller:dir(rtl)
      .toggle:not([data-no-mirror]).rotate.open
      > :first-child {
      transform: scaleX(-1) rotate(90deg);
    }
    .row.entering {
      animation: war-tree-enter var(--_enter-dur, 200ms)
        var(--_enter-ease, ease-out);
    }
    @keyframes war-tree-enter {
      from {
        opacity: 0;
        transform: translateY(-0.5rem);
      }
    }
    .row.revealed {
      animation: war-tree-reveal 1.4s ease-out;
    }
    .row.revealed.static {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
      animation: none;
    }
    @keyframes war-tree-reveal {
      from {
        background: color-mix(in srgb, var(--_accent) 35%, transparent);
      }
    }
    .skeleton {
      display: inline-block;
      inline-size: 5rem;
      block-size: 0.7rem;
      margin-inline-end: 0.5rem;
      background: var(--_border);
      border-radius: 0.2rem;
    }
    .head {
      display: block;
    }
    .hrow {
      display: grid;
      grid-template-columns: var(--_cols);
      min-block-size: var(--_head-h, var(--_row-h));
    }
    .row,
    .foot {
      display: grid;
      grid-template-columns: var(--_cols);
    }
    .row {
      overflow: hidden;
    }
    .foot {
      position: sticky;
      inset-block-end: 0;
      background: var(--_surface);
      border-block-start: 1px solid var(--_border);
      font-weight: 600;
    }
    .rg {
      display: contents;
    }
    .sticky-block {
      position: sticky;
      inset-block-start: var(--_head-h, var(--_row-h));
      block-size: 0;
      z-index: 3;
      grid-column: 1 / -1;
    }
    .row.sticky-row {
      position: absolute;
      inset-inline: 0;
      inset-block-start: calc(
        var(--_sticky-i, 0) * var(--war-grid-row-height, 2rem)
      );
      background: var(--_surface);
      border-block-end: 1px solid var(--_border);
    }
    .row.ancestor-context {
      color: var(--_muted);
      font-style: italic;
    }
    .skeleton-row {
      opacity: 0.6;
    }
    .perf {
      position: absolute;
      inset-block-start: 0;
      inset-inline-end: 0;
      z-index: 10;
      padding: 0.25rem 0.5rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
      font-size: 0.75rem;
    }
    .ph {
      display: inline-block;
      inline-size: 60%;
      block-size: 0.6em;
      background: var(--_border);
      border-radius: 0.25rem;
    }
    .rg.pinned > .row {
      position: sticky;
      z-index: 2;
      background: var(--_surface);
    }
    .rg.pinned-top > .row {
      inset-block-start: var(--_head-h, var(--_row-h));
      border-block-end: 1px solid var(--_border);
    }
    .rg.pinned-bottom > .row {
      inset-block-end: 0;
      border-block-start: 1px solid var(--_border);
    }
    .rg.sumtop > .foot {
      position: sticky;
      inset-block: var(--_head-h, var(--_row-h)) auto;
      z-index: 2;
      border-block-start: 0;
      border-block-end: 1px solid var(--_border);
    }
    .row.pin-placeholder {
      opacity: 0.6;
    }
    .pin-mark {
      margin-inline-start: 0.25rem;
      color: var(--_muted);
    }
    .cell.agg {
      font-weight: 600;
    }
    .agg-prefix {
      color: var(--_muted);
      margin-inline-end: 0.25rem;
    }
    .agg-error,
    .agg-warn {
      font-weight: 700;
      margin-inline-start: 0.25rem;
    }
    .rownum {
      margin-inline-end: 0.5rem;
      color: var(--_muted);
      font-variant-numeric: tabular-nums;
    }
    .rule-ind {
      margin-inline-start: 0.25rem;
    }
    .cell.merged-cont {
      border-block-start-color: transparent;
    }
    .cell.fw {
      font-weight: 600;
    }
    .fw-agg {
      margin-inline-start: 0.75rem;
      font-weight: 400;
    }
    .detail {
      padding: 0.5rem 1rem;
      border-block-end: 1px solid var(--_border);
      background: var(--_surface);
      overflow: auto;
    }
    .detail-toggle {
      all: unset;
      cursor: pointer;
      padding-inline: 0.25rem;
    }
    .detail-toggle:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .tip {
      position: fixed;
      inset-block-end: 1rem;
      inset-inline-start: 1rem;
      z-index: 20;
      max-inline-size: 22rem;
      padding: 0.375rem 0.625rem;
      border: 1px solid var(--_border);
      border-radius: 0.375rem;
      background: var(--_surface);
      box-shadow: 0 2px 8px color-mix(in srgb, var(--_muted) 40%, transparent);
    }
    .tip-list {
      margin: 0;
      padding-inline-start: 1rem;
    }
    .row.agg-flash {
      animation: agg-flash 0.8s ease-out;
    }
    @keyframes agg-flash {
      from {
        background: color-mix(in srgb, var(--_accent) 30%, transparent);
      }
    }
    :host([data-war-deterministic]) *,
    :host([data-war-deterministic]) *::before,
    :host([data-war-deterministic]) *::after {
      animation: none !important;
      transition: none !important;
      caret-color: transparent !important;
      scroll-behavior: auto !important;
    }
    @media (prefers-reduced-motion: reduce) {
      .row.agg-flash {
        animation: none;
        outline: 1px dashed var(--_accent);
      }
    }
    .hcell,
    .cell,
    .fcell {
      position: relative;
      padding-inline: var(
        --war-grid-cell-padding,
        var(--war-tg-cell-padding, 0.5rem)
      );
      align-self: stretch;
      display: flex;
      align-items: center;
      min-inline-size: 0;
    }
    .hcell .label,
    .cell > .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .cell.wrap {
      white-space: normal;
    }
    [data-align='end'] {
      justify-content: flex-end;
    }
    [data-align='center'] {
      justify-content: center;
    }
    .hcell.group {
      justify-content: center;
      border-block-end: 1px solid var(--_border);
    }
    .hcell.drop {
      box-shadow: inset 2px 0 0 var(--_accent);
    }
    .resize {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      inline-size: 8px;
      cursor: col-resize;
      touch-action: none;
    }
    .resize:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .pinned {
      position: sticky;
      z-index: 1;
      background: var(--_surface);
    }
    .scroller[data-scrolled='true'] .pinned-left.pinned-edge {
      box-shadow: 4px 0 4px -4px var(--_border);
    }
    .scroller[data-scrolled='true'] .pinned-right.pinned-edge {
      box-shadow: -4px 0 4px -4px var(--_border);
    }
    .scroller[dir='rtl'][data-scrolled='true'] .pinned-left.pinned-edge {
      box-shadow: -4px 0 4px -4px var(--_border);
    }
    .scroller[dir='rtl'][data-scrolled='true'] .pinned-right.pinned-edge {
      box-shadow: 4px 0 4px -4px var(--_border);
    }
    .chooser {
      position: sticky;
      inset-inline-end: 0;
      inline-size: 14rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
    .chooser[data-position='left'] {
      inset-inline-start: 0;
      inset-inline-end: auto;
    }
    .chooser ul {
      list-style: none;
      margin: 0;
      padding: 0.25rem;
    }
    .toggle {
      min-inline-size: max(var(--_toggle), var(--_target, 0px));
      min-block-size: var(--_target, 0px);
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  `,
  css`
    .editor {
      inline-size: 100%;
      min-inline-size: 0;
      box-sizing: border-box;
      font: inherit;
      color: inherit;
      background: var(--_surface);
      border: 1px solid var(--_accent);
      min-block-size: var(--_target, 1.5rem);
    }
    .editor[aria-invalid='true'] {
      border-color: var(--_danger);
    }
    .chk-editor {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 1.25rem;
      block-size: 1.25rem;
      border: 1px solid var(--_border);
    }
    .edit-error {
      color: var(--_danger);
      font-size: 0.8em;
      margin-inline-start: 0.5rem;
    }
    .edit-error[data-severity='warning'] {
      color: var(--_muted);
    }
    .edit-pending {
      inline-size: 0.75rem;
      block-size: 0.75rem;
      margin-inline-start: 0.5rem;
      border: 2px solid var(--_border);
      border-block-start-color: var(--_accent);
      border-radius: 50%;
      animation: war-tree-spin 0.8s linear infinite;
    }
    @keyframes war-tree-spin {
      to {
        transform: rotate(360deg);
      }
    }
    .cell[data-dirty='true'] {
      box-shadow: inset 3px 0 0 var(--_accent);
    }
    .cell[data-batch-pending] {
      font-style: italic;
      text-decoration: underline dotted;
    }
    .row[data-dirty-descendant='true'] .tree-cell::after {
      content: '';
      inline-size: 0.5rem;
      block-size: 0.5rem;
      margin-inline-start: 0.5rem;
      border-radius: 50%;
      background: var(--_accent);
    }
    .row-actions {
      display: inline-flex;
      gap: 0.25rem;
      margin-inline-start: auto;
    }
    .batch-bar,
    .validation-summary {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding: 0.25rem 0.5rem;
      margin: 0;
      list-style: none;
    }
    .validation-summary {
      flex-direction: column;
      align-items: flex-start;
    }
    .validation-summary li[data-severity='error'] span {
      color: var(--_danger);
    }
  `,
  css`
    .row {
      position: relative;
    }
    .row[data-dragging='true'] {
      opacity: 0.5;
    }
    .row[data-drop] .drop-indicator {
      position: absolute;
      inset-inline: 0;
      pointer-events: none;
      z-index: 3;
    }
    .drop-indicator[data-position='before'] {
      inset-block-start: 0;
      border-block-start: var(--war-drop-line-width, 2px) solid
        var(--war-drop-line-color, var(--_accent));
    }
    .drop-indicator[data-position='after'] {
      inset-block-end: 0;
      border-block-end: var(--war-drop-line-width, 2px) solid
        var(--war-drop-line-color, var(--_accent));
    }
    .drop-indicator[data-position='inside'] {
      inset-block: 0;
      outline: var(--war-drop-line-width, 2px) dashed
        var(--war-drop-line-color, var(--_accent));
      outline-offset: -2px;
    }
    .drop-indicator[data-valid='false'] {
      border-color: var(--_danger);
      outline-color: var(--_danger);
      border-style: dotted;
    }
    .drop-guide {
      position: absolute;
      inset-block: 0;
      inline-size: 1px;
      background: var(--_muted);
      inset-inline-start: calc(
        var(--_indent-size) * attr(data-level number, 0)
      );
    }
    .drag-handle {
      cursor: grab;
      padding-inline-end: 0.25rem;
      color: var(--_muted);
      touch-action: none;
    }
    .drag-handle[data-disabled] {
      cursor: not-allowed;
      opacity: 0.4;
    }
    .drag-preview {
      position: fixed;
      pointer-events: none;
      z-index: 10;
      padding: 0.25rem 0.5rem;
      background: var(--_surface);
      border: 1px solid var(--_accent);
    }
    .drag-preview[data-valid='false'] {
      border-color: var(--_danger);
    }
  `,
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
