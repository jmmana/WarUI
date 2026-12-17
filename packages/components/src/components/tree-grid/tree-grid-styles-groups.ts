import { css } from 'lit';

/** Styles for the row groups, sticky blocks, aggregates and details of the tree grid. */
export const groupStyles = css`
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
`;
