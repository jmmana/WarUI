import { css } from 'lit';

/** Host, header surface, zones, and navigation styles for WarAppBar. */
export const appBarLayoutStyles = css`
  [part='title'] {
    margin: 0;
    font: inherit;
  }
  :host {
    display: block;
    inline-size: 100%;
    min-inline-size: 0;
    --_bg: var(--war-appbar-bg, var(--war-color-surface));
    --_fg: var(--war-appbar-color, var(--war-color-on-surface));
    --_accent: var(--war-appbar-accent, var(--war-color-primary));
    --_height: var(--war-appbar-height, 3.5rem);
    --war-menu-bar-background: transparent;
    --war-menu-bar-color: currentColor;
    --war-menu-bar-border-color: transparent;
    transition: transform 200ms;
  }
  :host([position='sticky']) {
    position: sticky;
    inset-block-start: var(--_stack, 0);
    z-index: var(--war-appbar-z-index, 100);
  }
  :host([position='fixed']),
  :host([position='floating']),
  :host([position='bottom']) {
    position: fixed;
    inset-inline: 0;
    inset-block-start: var(--_stack, 0);
    z-index: var(--war-appbar-z-index, 100);
  }
  :host([position='floating']) {
    inset-inline: var(--war-appbar-floating-margin, 0.75rem);
    inset-block-start: var(--war-appbar-floating-margin, 0.75rem);
    inline-size: auto;
  }
  :host([position='floating']) [part='base'] {
    border-radius: var(--war-appbar-floating-radius, 2rem);
    border: 1px solid var(--war-color-border);
  }
  :host([position='bottom']) {
    inset-block: auto 0;
    padding-block-end: env(safe-area-inset-bottom);
  }
  :host([data-war-hidden]) {
    transform: translateY(-100%);
  }
  :host([position='bottom'][data-war-hidden]) {
    transform: translateY(100%);
  }
  :host([data-keyboard]) {
    display: none;
  }
  [part='base'] {
    background: var(--_bg);
    color: var(--_fg);
    border-block-end: 1px solid transparent;
  }
  [part='inner'] {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: var(--war-appbar-gap, 0.5rem);
    min-block-size: var(--_height);
    max-inline-size: var(--war-appbar-max-width, none);
    margin-inline: auto;
    padding-inline: max(
        var(--war-appbar-padding-inline, 0.75rem),
        env(safe-area-inset-left)
      )
      max(var(--war-appbar-padding-inline, 0.75rem), env(safe-area-inset-right));
  }
  /* Navigation takes the free space so Priority+ can measure it. */
  [part='inner'][data-has-nav] {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .zone {
    display: flex;
    align-items: center;
    gap: var(--war-appbar-actions-gap, 0.375rem);
    min-inline-size: 0;
  }
  [data-zone='center'] {
    justify-content: center;
  }
  [data-zone='end'] {
    justify-content: flex-end;
  }
  [part='row'] {
    max-inline-size: var(--war-appbar-max-width, none);
    margin-inline: auto;
    padding-inline: var(--war-appbar-padding-inline, 0.75rem);
  }
  [part='brand'] {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    color: inherit;
    text-decoration: none;
    font-weight: var(--war-font-weight-semibold, 600);
    white-space: nowrap;
  }
  [part='brand'] img {
    block-size: 1.5rem;
  }
  [part='titles'] {
    min-inline-size: 0;
  }
  [part='title'],
  [part='subtitle'] {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: var(--war-appbar-line-height, 1.4);
  }
  [part='title'] {
    font-size: var(--war-appbar-title-size, 1rem);
  }
  [part='subtitle'] {
    font-size: var(--war-font-size-xs);
    color: var(--war-color-on-surface-muted);
  }
  button,
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--war-radius-md);
    min-inline-size: var(--war-appbar-action-size, 2.25rem);
    min-block-size: var(--war-appbar-action-size, 2.25rem);
    text-decoration: none;
    cursor: pointer;
    position: relative;
  }
  button:hover,
  .button:hover {
    background: var(--war-color-surface-subtle);
    color: var(--war-color-on-surface);
  }
  :focus-visible {
    outline: var(--war-appbar-focus-ring-width, 2px) solid
      var(--war-appbar-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: var(--war-appbar-focus-ring-offset, 1px);
  }
  [part='primary-action'] {
    background: var(--_accent);
    color: var(--war-color-on-primary);
    padding-inline: 0.75rem;
    white-space: nowrap;
  }
  [part~='badge'] {
    border-radius: 99px;
    padding-inline: 0.3rem;
    background: var(--war-color-danger);
    color: var(--war-color-surface);
    font-size: var(--war-font-size-xs);
    line-height: 1.2;
  }
  .corner {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
  }
  [part='dot'] {
    position: absolute;
    inset-block-start: 0.25rem;
    inset-inline-end: 0.25rem;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: 50%;
    background: var(--war-color-success);
  }
  [part='status'] {
    font-size: var(--war-font-size-xs);
    border: 1px solid var(--war-color-border);
    border-radius: 99px;
    padding-inline: 0.5rem;
    white-space: nowrap;
  }
  [part='nav'] {
    min-inline-size: 0;
    flex: 1;
  }
  [part='nav-scroll'] {
    display: flex;
    gap: 0.25rem;
    overflow-x: auto;
    scrollbar-width: none;
  }
  [part='nav-scroll'] a,
  [part='nav-scroll'] button {
    white-space: nowrap;
    padding-inline: 0.75rem;
    border-radius: 99px;
  }
  [part='nav-scroll'] [aria-current] {
    background: var(--_accent);
    color: var(--war-color-on-primary);
  }
  war-menu-bar::part(item) {
    white-space: nowrap;
  }
  [data-nav='pill'] war-menu-bar::part(item) {
    border-radius: 99px;
  }
  [data-nav='segment'] war-menu-bar::part(item) {
    border: 1px solid var(--war-color-border);
    border-radius: 0;
  }
  [data-nav='subtle'] war-menu-bar::part(item) {
    color: var(--war-color-on-surface-muted);
  }
`;
