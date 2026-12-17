import { css } from 'lit';

/** Styles for the layout, tokens, rows, cells and headers of the tree grid. */
export const layoutStyles = css`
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
`;
