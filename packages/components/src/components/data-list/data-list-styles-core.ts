import { css } from 'lit';

/** Core styles for WarDataList. */
export const DATA_LIST_CORE_STYLES = css`
      :host {
        display: block;
      }
      .scroller {
        --_pad: 0.5rem;
        --_gap: 0.5rem;
        --_min: 2.5rem;
        max-block-size: 24rem;
        overflow: auto;
        position: relative;
      }
      .scroller[data-density='compact'] {
        --_pad: 0.125rem 0.5rem;
        --_gap: 0.25rem;
        --_min: 1.75rem;
      }
      .scroller[data-density='spacious'] {
        --_pad: 1rem;
        --_gap: 1rem;
        --_min: 3.5rem;
      }
      .list {
        display: block;
      }
      .list.grid,
      .list.masonry,
      .list[style*='grid-template'] {
        display: grid;
        gap: var(--war-datalist-gap, var(--_gap));
      }
      .mcol {
        display: flex;
        flex-direction: column;
        gap: var(--war-datalist-gap, var(--_gap));
      }
      .item {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        min-block-size: var(--war-datalist-item-min-height, var(--_min));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .list.grid .item,
      .list.masonry .item {
        flex-direction: column;
        align-items: stretch;
        border: 1px solid
          var(--war-color-outline-variant, var(--war-color-outline));
        border-radius: var(--war-radius-md, 0.5rem);
      }
      .list.grid .item {
        aspect-ratio: var(--_tile-ratio, auto);
      }
      .header,
      .footer-template {
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .header.sticky {
        position: sticky;
        inset-block-start: 0;
        z-index: 2;
        background: var(--war-color-surface);
      }
      .footer-template.sticky {
        position: sticky;
        inset-block-end: 0;
        z-index: 2;
        background: var(--war-color-surface);
      }
      .pager {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0;
      }
      .pager [aria-current='page'] {
        font-weight: 700;
      }
      .new-items {
        position: sticky;
        inset-block-end: 0.5rem;
      }
      [data-highlight='true'] {
        outline: 2px solid var(--war-color-primary);
      }
      .drag-handle {
        cursor: grab;
        padding-inline: 0.25rem;
      }
      .drop-indicator {
        block-size: 2px;
        background: var(--war-color-primary);
      }
      .drop-indicator.denied {
        background: var(--war-color-error);
      }
      .edit-error {
        color: var(--war-color-error);
      }
      .scroller[data-motion='reduce'] * {
        transition-duration: 0s !important;
        animation-duration: 0s !important;
      }
      .item:focus-visible {
        outline: var(--war-datalist-focus-ring-width, 2px) solid
          var(--war-datalist-focus-ring, var(--war-color-primary));
        outline-offset: 2px;
      }
      @media (forced-colors: active) {
        .item[data-selected='true'] {
          border-inline-start: var(--war-datalist-selected-indicator, 4px) solid;
        }
        .item:focus-visible {
          outline-width: 3px;
        }
      }
      .keyboard-help {
        position: fixed;
        inset: 20% 10% auto;
        padding: 1rem;
        background: var(--war-color-surface);
        z-index: 10;
      }
      :host([data-scheme='dark']) {
        color-scheme: dark;
      }
      :host([data-scheme='light']) {
        color-scheme: light;
      }
      :host([data-scheme='high-contrast']) {
        --war-datalist-focus-ring-width: 3px;
      }
      :host([data-scheme='high-contrast']) .item {
        border: 2px solid var(--war-datalist-border, var(--war-color-outline));
      }
      :host([unstyled]) .item,
      :host([unstyled]) .group-header,
      :host([unstyled]) .pager {
        padding: 0;
        border: 0;
        background: none;
        border-radius: 0;
      }
      :host([print-mode]) .scroller {
        max-block-size: none;
        overflow: visible;
      }
      @media print {
        .scroller {
          max-block-size: none;
          overflow: visible;
        }
        .pager,
        .index-bar,
        .drag-handle,
        .expander,
        .detail-toggle {
          display: none;
        }
      }
      .perf-overlay {
        position: sticky;
        inset-block-end: 0;
        font-size: 0.75rem;
        padding: 0.125rem 0.5rem;
        background: var(--war-color-surface);
      }
      .group {
        display: block;
      }
      :host([data-layout='grid']) .group,
      .list.grid .group,
      .list.masonry .group {
        display: contents;
      }
      .group-header {
        display: flex;
        align-items: center;
        gap: var(--_gap);
        padding: var(--war-datalist-item-padding, var(--_pad));
        font-weight: 600;
        background: var(--war-color-surface);
        grid-column: 1 / -1;
        padding-inline-start: calc(0.5rem + var(--_glevel, 0) * 1rem);
      }
      .group-header.sticky {
        position: sticky;
        inset-block-start: calc(var(--_glevel, 0) * 2.25rem);
        z-index: 1;
      }
      .group-toggle {
        flex: 1;
        text-align: start;
        background: none;
        border: 0;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      .group-toggle.static {
        cursor: default;
      }
      .group-count {
        font-weight: 400;
        opacity: 0.7;
      }
      .indent {
        display: inline-block;
        inline-size: calc(var(--_depth, 0) * 1.25rem);
      }
      .expander {
        inline-size: 1.25rem;
        background: none;
        border: 0;
        padding: 0;
        color: inherit;
        cursor: pointer;
      }
      .detail,
      .child-status {
        padding: var(--war-datalist-item-padding, var(--_pad));
        padding-inline-start: 2rem;
        background: var(--war-color-surface);
      }
      .index-bar {
        position: sticky;
        inset-block-start: 0;
        float: inline-end;
        display: flex;
        flex-direction: column;
        z-index: 2;
      }
      .index-letter {
        background: none;
        border: 0;
        padding: 0 0.25rem;
        font-size: 0.75rem;
        color: inherit;
        cursor: pointer;
      }
      .index-letter[disabled] {
        opacity: 0.35;
        cursor: default;
      }
`;
