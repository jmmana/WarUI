import { css } from 'lit';

/** Styles for the tree cells, connector guides, toggles and row motion of the tree grid. */
export const guideStyles = css`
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
`;
