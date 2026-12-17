import { css } from 'lit';

/** Styles for the column widths, resize handles, pinning and the chooser of the tree grid. */
export const columnStyles = css`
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
`;
