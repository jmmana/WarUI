import { css } from 'lit';

/** Styles (states) for WarPagination. */
export const PAGINATION_STATES_STYLES = css`
  [data-type] {
    min-inline-size: var(
      --war-pagination-item-size,
      var(--war-control-block-size)
    );
    min-block-size: var(
      --war-pagination-item-size,
      var(--war-control-block-size)
    );
    font-size: var(--war-pagination-font-size, inherit);
    font-weight: var(--war-pagination-font-weight, inherit);
    font-variant-numeric: var(--war-pagination-numeric, tabular-nums);
    transition-timing-function: var(--war-pagination-easing, ease);
    background: var(--war-pagination-surface, var(--war-color-surface));
    border-color: var(--war-pagination-border, var(--war-color-border));
    color: var(--war-pagination-text, inherit);
  }
  [data-type]:hover:not(:disabled, [aria-current]) {
    background: var(
      --war-pagination-item-hover-bg,
      var(--war-pagination-surface, var(--war-color-surface))
    );
  }
  [data-type][aria-current] {
    background: var(
      --war-pagination-current-bg,
      var(--war-pagination-accent, var(--war-color-primary))
    );
    border-color: var(--war-pagination-accent, var(--war-color-primary));
    color: var(
      --war-pagination-current-text,
      var(--war-pagination-accent-contrast, var(--war-color-on-primary))
    );
    font-weight: var(
      --war-pagination-current-font-weight,
      var(--war-font-weight-semibold)
    );
  }
  [data-type]:disabled {
    color: var(--war-color-on-disabled);
    opacity: var(--war-pagination-disabled-opacity, 1);
  }
  [data-type]:focus-visible {
    outline: var(--war-pagination-focus-ring-width, 2px) solid
      var(--war-pagination-focus-ring-color, var(--war-color-primary));
    outline-offset: var(--war-pagination-focus-ring-offset, 2px);
  }
  :host([density='compact']) {
    --war-control-block-size: 1.75rem;
    --war-pagination-gap: 2px;
  }
  :host([density='spacious']) {
    --war-control-block-size: 3rem;
    --war-pagination-gap: var(--war-space-md);
  }
  :host([appearance='soft']) [data-type]:not([aria-current]) {
    border-color: transparent;
  }
  :host([appearance='soft']) [data-type][aria-current] {
    background: transparent;
    color: var(--war-color-on-surface);
    box-shadow: inset 0 -3px var(--war-color-primary);
    border-color: transparent;
  }
  :host([appearance='joined']) ul {
    gap: 0;
  }
  :host([appearance='joined']) [data-type] {
    border-radius: 0;
  }
  :host([unstyled]) [data-type] {
    all: unset;
    cursor: pointer;
    padding-inline: var(--war-space-xs);
  }
  :host([unstyled]) [data-type]:focus-visible {
    outline: 2px solid;
  }
  :host([theme='high-contrast']) [data-type] {
    background: Canvas;
    color: CanvasText;
    border-color: CanvasText;
  }
  :host([theme='high-contrast']) [data-type][aria-current] {
    background: Highlight;
    color: HighlightText;
  }
  @media (forced-colors: active) {
    [data-type][aria-current] {
      background: Highlight;
      border-color: Highlight;
      color: HighlightText;
    }
  }
`;
