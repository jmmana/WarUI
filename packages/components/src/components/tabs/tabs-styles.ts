import { css } from 'lit';

export const tabsStyles = css`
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
  :host([touch-targets]) .tool {
    min-height: 2.75rem;
    min-width: 2.75rem;
  }
  .tool {
    flex: none;
    min-width: 1.75rem;
    min-height: 1.75rem;
    background: transparent;
    color: var(--war-color-on-surface-muted);
    border: 0;
  }
  .badge {
    border: 1px solid var(--war-color-border);
    border-radius: 999px;
    padding: 0 0.4em;
    font-size: 0.75em;
  }
  .marker {
    font-size: 0.75em;
  }
  .avatar {
    inline-size: 1.25em;
    block-size: 1.25em;
    border-radius: 50%;
  }
  .tab.icon-top {
    flex-direction: column;
  }
  .tab.icon-end {
    flex-direction: row-reverse;
  }
  .group {
    flex: none;
    align-self: center;
    border: 2px solid var(--war-tabs-group-color, var(--war-color-border));
    background: transparent;
    color: inherit;
    border-radius: var(--war-space-xs);
  }
  .item.grouped {
    box-shadow: inset 0 3px 0
      var(--war-tabs-group-color, var(--war-color-border));
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .popup {
    position: absolute;
    z-index: 10;
    display: flex;
    flex-direction: column;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-space-xs);
    padding: var(--war-space-xs);
    white-space: nowrap;
  }
  .anchor .popup {
    inset-block-start: 100%;
    inset-inline-end: 0;
    max-block-size: 16rem;
    overflow-y: auto;
  }
  .popup button {
    background: transparent;
    color: inherit;
    border: 0;
    text-align: start;
    padding: var(--war-space-xs) var(--war-space-sm);
  }
  .popup [aria-checked='true'] {
    font-weight: bold;
  }
  .anchor {
    position: relative;
  }
  h3 {
    margin: 0;
    font-size: inherit;
  }
  .section-title.tab {
    inline-size: 100%;
    justify-content: flex-start;
  }
  select {
    flex: 1;
    min-width: 0;
    min-height: var(--war-tabs-min-height, 2.25rem);
    margin-block: var(--war-space-xs);
    padding-inline: var(--war-space-sm);
    font: inherit;
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-space-xs);
  }
  .panels {
    flex: 1;
    min-width: 0;
  }
  [role='tabpanel'],
  .section-body {
    min-width: 0;
    padding: var(--war-tabs-panel-padding, var(--war-space-md));
  }
  .scroll {
    overflow: auto;
  }
  .header {
    position: sticky;
    top: 0;
    background: var(--war-color-surface);
  }
  :host([transition='fade']) [role='tabpanel'] {
    animation: war-tab-in var(--war-tabs-duration, 200ms) ease;
  }
  :host([transition='slide']) [role='tabpanel'] {
    animation: war-tab-slide var(--war-tabs-duration, 200ms) ease;
  }
  @keyframes war-tab-slide {
    from {
      transform: translateX(var(--war-tabs-slide-from, 2rem));
      opacity: 0;
    }
  }
  .section-title {
    inline-size: 100%;
    text-align: start;
    background: transparent;
    color: inherit;
    border: 0;
    border-bottom: 1px solid var(--war-color-border);
    padding: var(--war-space-sm);
  }
  .debug {
    font-size: 0.75em;
    white-space: pre-wrap;
  }
  [hidden] {
    display: none !important;
  }
  :host([motion='reduce']) * {
    animation: none !important;
    transition: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) * {
      animation: none !important;
      transition: none !important;
    }
  }
  :host([theme='high-contrast']) {
    background: Canvas;
    color: CanvasText;
  }
  :host([theme='high-contrast']) .tab {
    color: CanvasText;
    border: 2px solid CanvasText;
  }
  :host([theme='high-contrast']) .tab[aria-selected='true'] {
    background: Highlight;
    color: HighlightText;
    text-decoration: underline;
  }
  :host([theme='high-contrast']) :focus-visible {
    outline: 4px solid Highlight;
  }
  @media (forced-colors: active) {
    .tab {
      color: ButtonText;
    }
    .tab[aria-selected='true'] {
      border: 2px solid Highlight;
      text-decoration: underline;
    }
    .tab:disabled {
      color: GrayText;
    }
    .indicator {
      background: Highlight;
    }
  }
  @media print {
    .bar {
      display: none;
    }
  }
`;
