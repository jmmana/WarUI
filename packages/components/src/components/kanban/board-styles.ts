import { css, unsafeCSS } from 'lit';
import { cardStyles } from './board-card-styles.js';
import { controlStyles } from './board-control-styles.js';
import { layoutOptionStyles } from './board-layout-styles.js';
import { columnOptionStyles } from './column-styles.js';
import { kanbanStyles } from './kanban-styles.js';
import { viewStyles } from './view-styles.js';

const layoutStyles = css`
  .war-kanban-shell > header,
  .war-kanban-shell > footer,
  .war-kanban-toolbar {
    flex: none;
  }
  .war-kanban-header.sticky,
  .war-kanban-footer.sticky {
    position: sticky;
    z-index: 1;
    background: var(--war-kanban-sticky-background, var(--war-color-surface));
  }
  .war-kanban-header.sticky {
    inset-block-start: 0;
  }
  .war-kanban-footer.sticky {
    inset-block-end: 0;
  }
  .war-kanban-column[data-over-limit]::after {
    border-color: var(--war-color-danger);
  }
  /* A list that scrolls on its own lets its column shrink to the board. */
  .war-kanban-column:has(> .war-kanban-cards[data-long]) {
    min-block-size: 0;
  }
  .war-kanban-column[data-over-limit] .war-kanban-count {
    background: var(--war-color-danger);
    color: var(--war-color-surface);
  }
  .war-kanban-column-header .war-kanban-chevron {
    display: inline-block;
    font-size: 1.125rem;
  }
  .war-kanban-count {
    flex: none;
    padding: 0 0.5rem;
    border-radius: 999px;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 10%,
      transparent
    );
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .war-kanban-column[data-collapsed] {
    flex: 0 0 var(--war-kanban-collapsed-width, 3.5rem);
    inline-size: var(--war-kanban-collapsed-width, 3.5rem);
    min-inline-size: 0;
  }
  .war-kanban-column[data-collapsed] > header {
    flex-direction: column;
    padding-block-end: 0.5rem;
  }
  .war-kanban-column[data-collapsed] h2 {
    flex: none;
    writing-mode: vertical-rl;
  }
  [aria-expanded='false'] > .war-kanban-chevron {
    display: inline-block;
    transform: rotate(-90deg);
  }
  :host(:dir(rtl)) [aria-expanded='false'] > .war-kanban-chevron {
    transform: rotate(90deg);
  }
  .war-kanban-lanes {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: 0.75rem;
  }
  .war-kanban-row {
    display: flex;
    align-items: stretch;
    gap: var(--war-kanban-column-gap, 0.75rem);
  }
  .war-kanban-row[hidden] {
    display: none;
  }
  .war-kanban-lane-title {
    margin: 0 0 0.375rem;
    font-size: 0.875rem;
  }
  .war-kanban-lane-title button {
    position: sticky;
    inset-inline-start: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2rem;
    padding: 0 0.5rem;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .war-kanban-state {
    flex: 1;
    display: grid;
    justify-items: center;
    align-content: center;
    gap: 0.5rem;
    min-block-size: 10rem;
    padding: 1rem;
    text-align: center;
  }
  .war-kanban-column-error {
    display: grid;
    justify-items: start;
    gap: 0.25rem;
    padding: 0.5rem;
    color: var(--war-color-danger);
    font-size: 0.875rem;
  }
  .war-kanban-column-error p {
    margin: 0;
  }
  .war-kanban-state p {
    margin: 0;
  }
  .war-kanban-skeletons {
    /* A load shorter than 150 ms shows nothing, so the board does not flash. */
    animation: war-kanban-appear 150ms step-end;
    display: flex;
    flex: 1;
    gap: var(--war-kanban-column-gap, 0.75rem);
  }
  .war-kanban-skeleton {
    display: flex;
    flex: 1 0 12rem;
    flex-direction: column;
    gap: 0.5rem;
  }
  .war-kanban-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .war-kanban-pager button {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  .war-kanban-notice {
    margin: 0;
    font-size: 0.8125rem;
  }
  [part='load-more'] {
    min-block-size: 2.75rem;
  }
  .war-kanban-column-loading {
    animation: war-kanban-appear 150ms step-end;
  }
  .war-kanban-skeleton i {
    block-size: 4.5rem;
    border-radius: 0.5rem;
    background: color-mix(in srgb, var(--war-color-on-surface) 9%, transparent);
    animation: war-kanban-pulse 1.4s ease-in-out infinite alternate;
  }
  @keyframes war-kanban-appear {
    from {
      visibility: hidden;
    }
  }
  @keyframes war-kanban-pulse {
    to {
      opacity: 0.45;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .war-kanban-skeleton i {
      animation: none;
    }
  }
`;

/** The whole board: what the first render adopts, then the rest. */
export const boardStyles = unsafeCSS(
  `${kanbanStyles.cssText}${layoutStyles.cssText}${cardStyles.cssText}${controlStyles.cssText}${layoutOptionStyles.cssText}${columnOptionStyles.cssText}${viewStyles.cssText}`,
);
