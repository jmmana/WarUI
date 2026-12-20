import { css } from 'lit';

/** Styles of the pivot grid: theme, density and print. */
export const pivotGridThemeStyles = css`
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
`;
