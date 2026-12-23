import { css } from 'lit';

/** Styles (layout) for WarSidebar. */
export const SIDEBAR_LAYOUT_STYLES = css`
  :host {
    display: block;
    block-size: 100%;
    --_collapsed: var(--war-sidebar-collapsed-width, 4rem);
    --_height: var(--war-sidebar-item-height, var(--war-target-size, 2.75rem));
  }
  :host([hidden]) {
    display: none;
  }
  :host([position='sticky']) {
    position: sticky;
    inset-block-start: var(--war-sidebar-offset-top, 0);
    block-size: calc(100dvh - var(--war-sidebar-offset-top, 0px));
    align-self: start;
  }
  :host([position='fixed']) {
    position: fixed;
    inset-block: var(--war-sidebar-offset-top, 0) 0;
    inset-inline-start: 0;
    block-size: auto;
  }
  :host([position='fixed'][side='end']) {
    inset-inline: auto 0;
  }
  :host([side='end']) {
    margin-inline-start: auto;
  }
  :host([density='compact']) {
    --_height: var(--war-sidebar-item-height, 2rem);
  }
  :host([density='spacious']) {
    --_height: var(--war-sidebar-item-height, 3.25rem);
  }
  :host([size='small']) nav {
    font-size: var(--war-font-size-sm);
  }
  :host([size='large']) nav {
    font-size: var(--war-font-size-lg, 1.125rem);
  }
  @media (pointer: coarse) {
    :host {
      --_height: var(--war-target-size, 2.75rem);
    }
  }
  nav {
    position: relative;
    display: flex;
    flex-direction: column;
    block-size: 100%;
    inline-size: var(--war-sidebar-width, 16rem);
    max-inline-size: 100vw;
    gap: var(--war-sidebar-gap, var(--war-space-sm));
    padding: var(--war-space-sm);
    padding-block-end: max(var(--war-space-sm), env(safe-area-inset-bottom));
    border-inline-end: 1px solid
      var(--war-sidebar-border, var(--war-color-border-subtle));
    background: var(--war-sidebar-background, var(--war-color-surface));
    color: var(--war-sidebar-foreground, var(--war-color-on-surface));
    font-family: var(--war-sidebar-font-family, var(--war-font-family));
    font-size: var(--war-sidebar-font-size, inherit);
    font-variant-numeric: var(--war-sidebar-numeric, tabular-nums);
    transition: inline-size var(--_duration, 200ms) ease;
  }
  :host([side='end']) nav {
    border-inline-end: 0;
    border-inline-start: 1px solid
      var(--war-sidebar-border, var(--war-color-border-subtle));
  }
  :host([variant='filled']) nav {
    background: var(
      --war-sidebar-background,
      var(--war-color-primary-container)
    );
    color: var(--war-sidebar-foreground, var(--war-color-on-primary-container));
  }
  :host([variant='transparent']) nav {
    background: transparent;
    border-color: transparent;
  }
  nav[data-collapsed] {
    inline-size: var(--_collapsed);
  }
  nav[data-peek] {
    box-shadow: var(--war-sidebar-shadow, var(--war-shadow-lg));
    z-index: var(--war-z-overlay, 1000);
  }
  :host([data-peek]) {
    inline-size: var(--_collapsed);
  }
  nav[data-overlay] {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: var(--war-z-overlay, 1000);
    animation: war-sidebar-in var(--_duration, 200ms) ease;
  }
  :host([side='end']) nav[data-overlay] {
    inset-inline: auto 0;
  }
  nav[data-overlay]:not([data-open]),
  nav[data-closed] {
    display: none;
  }
  @keyframes war-sidebar-in {
    from {
      opacity: 0;
    }
  }
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: calc(var(--war-z-overlay, 1000) - 1);
    background: var(--war-color-on-surface);
    opacity: 0.4;
  }
  .list {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-block-size: 0;
    overflow: hidden auto;
  }
  nav[data-collapsed]:not([data-peek]) .list {
    overflow: visible;
  }
  .list[data-more-start] {
    box-shadow: inset 0 0.75rem 0.5rem -0.75rem var(--war-color-border);
  }
  .list[data-more-end] {
    box-shadow: inset 0 -0.75rem 0.5rem -0.75rem var(--war-color-border);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  ul ul {
    padding-inline-start: var(--war-sidebar-indent, 1rem);
  }
  .spacer {
    flex: 1 0 var(--war-space-md);
  }
  .list > ul:has(.spacer) {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
  }
  hr {
    border: 0;
    border-block-start: 1px solid var(--war-color-border-subtle);
  }
  .heading {
    margin: var(--war-space-sm) 0 var(--war-space-xs);
    font-size: var(--war-font-size-sm);
    opacity: 0.8;
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
  }
  .item {
    position: relative;
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--war-space-sm);
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: var(--_height);
    padding-inline: var(--war-space-sm);
    border: 0;
    border-radius: var(--war-sidebar-item-radius, var(--war-radius-sm));
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
  }
  .item[aria-current='page'] {
    background: var(--war-sidebar-active-background, var(--war-color-primary));
    color: var(--war-sidebar-active-foreground, var(--war-color-on-primary));
  }
  .item[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .body {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }
  .text,
  .description {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([wrap]) .text,
  :host([wrap]) .description {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .description {
    font-size: var(--war-font-size-sm);
    opacity: 0.8;
  }
  .icon {
    display: inline-flex;
    flex: none;
    justify-content: center;
    inline-size: 1.5rem;
  }
  img {
    inline-size: 1.5rem;
    block-size: 1.5rem;
    object-fit: cover;
  }
  img[data-avatar] {
    border-radius: var(--war-radius-full);
  }
  .trailing {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--war-space-xs);
    margin-inline-start: auto;
    font-size: var(--war-font-size-sm);
  }
  .dot {
    inline-size: 0.6rem;
    block-size: 0.6rem;
    border: 1px solid currentColor;
    border-radius: var(--war-radius-full);
    background: currentColor;
  }
  .dot[data-tone='success'] {
    color: var(--war-color-success);
  }
  .dot[data-tone='warning'] {
    color: var(--war-color-warning);
    border-radius: 0;
  }
`;
