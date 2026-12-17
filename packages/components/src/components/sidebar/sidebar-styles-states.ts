import { css } from 'lit';

/** Styles (states) for WarSidebar. */
export const SIDEBAR_STATES_STYLES = css`
  .dot[data-tone='danger'] {
    color: var(--war-color-danger);
    border-radius: 0;
    transform: rotate(45deg);
  }
  .dot[data-tone='info'] {
    color: var(--war-color-info, var(--war-color-primary));
  }
  .icon[data-color='1'] {
    color: var(--war-sidebar-category-1, var(--war-color-primary));
  }
  .icon[data-color='2'] {
    color: var(--war-sidebar-category-2, var(--war-color-success));
  }
  .icon[data-color='3'] {
    color: var(--war-sidebar-category-3, var(--war-color-warning));
  }
  .icon[data-color='4'] {
    color: var(--war-sidebar-category-4, var(--war-color-danger));
  }
  .icon[data-color='5'] {
    color: var(--war-sidebar-category-5, var(--war-color-info));
  }
  .icon[data-color='6'] {
    color: var(--war-sidebar-category-6, var(--war-color-on-surface));
  }
  progress {
    inline-size: 3rem;
  }
  .spin {
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid currentColor;
    border-block-start-color: transparent;
    border-radius: var(--war-radius-full);
    animation: war-sidebar-spin 0.8s linear infinite;
  }
  @keyframes war-sidebar-spin {
    to {
      transform: rotate(1turn);
    }
  }
  nav[data-collapsed]:not([data-peek])
    :is(
      .heading,
      .body,
      .trailing,
      .extra,
      .tools,
      slot[name='header']::slotted(:not([data-mark])),
      slot[name='footer'],
      slot[name='promo']
    ) {
    display: none;
  }
  nav[data-collapsed]:not([data-peek]) ul ul {
    padding: 0;
  }
  nav[data-collapsed] .item[data-badged]::after {
    content: '';
    position: absolute;
    inset-block-start: 0.4rem;
    inset-inline-end: 0.4rem;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: var(--war-radius-full);
    background: var(--war-color-danger);
  }
  .tooltip {
    display: none;
    position: absolute;
    inset-inline-start: 100%;
    z-index: 2;
    max-inline-size: 16rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  :host([side='end']) .tooltip {
    inset-inline: auto 100%;
  }
  nav[data-collapsed]:not([data-peek])
    .item:is(:hover, :focus-visible)
    .tooltip,
  .item[data-tip]:is(:hover, :focus-visible) .tooltip,
  .item[data-truncated]:is(:hover, :focus-visible) .tooltip {
    display: block;
  }
  .item[data-tip] .tooltip,
  .item[data-truncated] .tooltip {
    inset-inline-start: 1rem;
    inset-block-start: 100%;
  }
  nav[data-tips-off] .tooltip.tooltip {
    display: none;
  }
  .toggle {
    flex: none;
    justify-content: center;
  }
  .tools,
  .bar,
  .quick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
  }
  .tool,
  input,
  select {
    min-block-size: 1.75rem;
    min-inline-size: 1.75rem;
    border: 1px solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
  .tool {
    cursor: pointer;
  }
  .tool[aria-pressed='true'] {
    border-color: var(--war-color-primary);
    border-width: 2px;
  }
  input[type='search'],
  select {
    inline-size: 100%;
  }
  .menu,
  .panel {
    padding: var(--war-space-xs);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  .menu button {
    display: block;
    inline-size: 100%;
    text-align: start;
  }
  .handle {
    position: absolute;
    inset-block: 0;
    inset-inline-end: -3px;
    inline-size: 6px;
    cursor: col-resize;
    touch-action: none;
  }
  :host([side='end']) .handle {
    inset-inline: -3px auto;
  }
  .handle:hover {
    background: var(--war-color-primary);
  }
  .reopen {
    margin: var(--war-space-xs);
  }
  .bottom {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: calc(var(--war-z-overlay, 1000) - 2);
    display: flex;
    padding-block-end: env(safe-area-inset-bottom);
    border-block-start: 1px solid var(--war-color-border-subtle);
    background: var(--war-color-surface);
  }
  .bottom .item {
    flex-direction: column;
    justify-content: center;
    gap: 0;
    font-size: var(--war-font-size-sm);
  }
  .drop {
    outline: 2px dashed var(--war-color-primary);
  }
  .state {
    padding: var(--war-space-sm);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :host([writing='vertical']) .text {
    writing-mode: vertical-rl;
    line-height: var(--war-sidebar-line-height, 1.8);
  }
  .text {
    line-height: var(--war-sidebar-line-height, 1.5);
  }
  :host([theme='high-contrast']) nav {
    border: 3px solid currentColor;
  }
  :host([theme='high-contrast']) .item {
    border: 1px solid currentColor;
  }
  :host([theme='high-contrast']) .item[aria-current='page'] {
    text-decoration: underline;
    border-width: 3px;
  }
  :host([theme='high-contrast']) :focus-visible {
    outline-width: 4px;
  }
  :host([motion='reduce']) * {
    transition: none;
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) * {
      transition: none;
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .item[aria-current='page'] {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
    .dot {
      forced-color-adjust: none;
      background: CanvasText;
    }
    .backdrop {
      background: Canvas;
    }
  }
`;
