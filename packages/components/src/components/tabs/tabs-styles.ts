import { css } from 'lit';

import { tabsStylesMore } from './tabs-styles-more.js';

const tabsStylesFirst = css`
  :host {
    display: flex;
    flex-direction: column;
    min-width: 0;
    background: var(--war-tabs-background, var(--war-color-surface));
    font-family: var(--war-tabs-font-family, var(--war-font-family));
    font-size: calc(
      var(--war-tabs-font-size, 1em) * var(--war-tabs-font-scale, 1)
    );
  }
  :host([position='bottom']) {
    flex-direction: column-reverse;
  }
  :host([orientation='vertical']),
  :host([position='start']) {
    flex-direction: row;
  }
  :host([position='end']) {
    flex-direction: row-reverse;
  }
  .bar {
    display: flex;
    align-items: center;
    min-width: 0;
    border-bottom: 1px solid
      var(--war-tabs-border-color, var(--war-color-border));
    background: inherit;
  }
  :host([sticky]) .bar {
    position: sticky;
    z-index: 2;
  }
  :host([data-stuck]) .bar {
    box-shadow: 0 4px 6px -4px var(--war-color-border);
  }
  :host([position='bottom']) .bar {
    border-bottom: 0;
    border-top: 1px solid var(--war-color-border);
  }
  :host([data-axis='vertical']) .bar {
    flex-direction: column;
    align-items: stretch;
    inline-size: var(--war-tabs-list-width, auto);
    border-bottom: 0;
    border-inline-end: 1px solid var(--war-color-border);
  }
  .list {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
    gap: var(--war-tabs-gap, 0);
    padding: var(--war-tabs-list-padding, 0);
    overflow-x: auto;
    scrollbar-width: thin;
  }
  :host([align='center']) .list {
    justify-content: safe center;
  }
  :host([align='end']) .list {
    justify-content: safe flex-end;
  }
  :host([data-overflow-end]) .list {
    mask-image: linear-gradient(
      to right,
      var(--war-color-on-surface) 90%,
      transparent
    );
  }
  :host([data-axis='vertical']) .list {
    flex-direction: column;
    overflow: hidden auto;
  }
  .item {
    display: flex;
    flex: none;
    align-items: center;
    max-width: 100%;
  }
  .item.new {
    animation: war-tab-in var(--war-tabs-duration, 150ms) ease-out;
  }
  @keyframes war-tab-in {
    from {
      opacity: 0;
    }
  }
  :host([fill='equal']) .item {
    flex: 1 1 0;
  }
  :host([fill='stretch']) .item {
    flex: 1 0 auto;
  }
  .tab {
    position: relative;
    z-index: 1;
    display: inline-flex;
    flex: 1;
    gap: var(--war-space-xs);
    align-items: center;
    justify-content: center;
    min-width: var(--war-tabs-min-width, 0);
    min-height: var(--war-tabs-min-height, 2.25rem);
    font: inherit;
    font-weight: var(--war-tabs-font-weight, inherit);
    font-variant-numeric: tabular-nums;
    line-height: var(--war-tabs-line-height, inherit);
    text-decoration: none;
    color: var(--war-tabs-color, var(--war-color-on-surface-muted));
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    border-radius: var(--war-tabs-radius, 0);
    padding: var(--war-tabs-padding-block, var(--war-space-sm))
      var(--war-tabs-padding-inline, var(--war-space-md));
    cursor: pointer;
    white-space: nowrap;
    writing-mode: var(--war-tabs-writing-mode, horizontal-tb);
  }
  .text {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button {
    font: inherit;
    cursor: pointer;
  }
  .tab:focus-visible {
    outline-offset: -2px;
  }
  .tab[aria-selected='true'],
  .tab[aria-current='page'] {
    color: var(--war-tabs-selected-color, var(--war-color-on-surface));
    border-bottom-color: var(
      --war-tabs-indicator-color,
      var(--war-color-primary)
    );
  }
  .tab:disabled,
  .tab[aria-disabled='true'] {
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  :host([variant='card']) .tab {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-tabs-radius, var(--war-space-xs))
      var(--war-tabs-radius, var(--war-space-xs)) 0 0;
  }
  :host([variant='pill']) .tab,
  :host([indicator='pill']) .tab {
    border: 0;
    border-radius: 999px;
  }
  :host([variant='segmented']) .tab {
    border: 1px solid var(--war-color-border);
  }
  :host([variant='pill']) .tab[aria-selected='true'],
  :host([variant='segmented']) .tab[aria-selected='true'],
  :host([indicator='pill']) .tab[aria-selected='true'],
  :host([indicator='background']) .tab[aria-selected='true'] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
  }
  .indicator {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 2px;
    background: var(--war-tabs-indicator-color, var(--war-color-primary));
    transition:
      transform var(--war-tabs-duration, 200ms) var(--war-tabs-easing, ease),
      width var(--war-tabs-duration, 200ms) var(--war-tabs-easing, ease);
  }
  :host([size='sm']) .tab,
  :host([density='compact']) .tab {
    --war-tabs-padding-block: 2px;
    --war-tabs-padding-inline: var(--war-space-sm);
    min-height: var(--war-tabs-min-height, 1.75rem);
    font-size: 0.875em;
  }
  :host([size='lg']) .tab,
  :host([density='spacious']) .tab {
    --war-tabs-padding-block: var(--war-space-md);
    min-height: var(--war-tabs-min-height, 3rem);
    font-size: 1.125em;
  }
  @media (pointer: coarse) {
    .tab,
    .tool {
      min-height: 2.75rem;
      min-width: 2.75rem;
    }
  }
  :host([touch-targets]) .tab,
`;

export const tabsStyles = css`${tabsStylesFirst}${tabsStylesMore}`;
