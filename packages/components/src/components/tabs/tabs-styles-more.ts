import { css } from 'lit';

/** Second block of the tabsStyles styles. */
export const tabsStylesMore = css`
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
