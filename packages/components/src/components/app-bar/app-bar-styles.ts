import { css } from 'lit';

export const appBarStyles = css`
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
  [part='search'] {
    display: flex;
    position: relative;
    min-inline-size: 0;
  }
  [part='search'] input {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    padding: 0.25rem 0.5rem;
    min-inline-size: 8rem;
    inline-size: 100%;
  }
  [part='results'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
    z-index: 2;
    margin: 0.25rem 0 0;
    padding: 0.25rem;
    list-style: none;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    max-block-size: 16rem;
    overflow: auto;
    min-inline-size: 12rem;
  }
  [part='results'] li {
    padding: 0.25rem 0.5rem;
    cursor: pointer;
    border-radius: var(--war-radius-sm);
  }
  [part='results'] [aria-selected='true'] {
    background: var(--war-color-surface-subtle);
  }
  kbd {
    font-size: var(--war-font-size-xs);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    padding-inline: 0.25rem;
  }
  [part='breadcrumbs'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    list-style: none;
    margin: 0;
    padding: 0 0 0.25rem;
    font-size: var(--war-font-size-sm);
  }
  [part='breadcrumbs'] a {
    color: inherit;
  }
  [part='announcement'] {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.125rem 0.75rem;
    background: var(--war-color-info);
    color: var(--war-color-surface);
    font-size: var(--war-font-size-sm);
  }
  [data-severity='warning'] {
    background: var(--war-color-warning);
  }
  [data-severity='danger'] {
    background: var(--war-color-danger);
  }
  [data-severity='success'] {
    background: var(--war-color-success);
  }
  [part='progress'],
  [part='scroll-progress'] {
    display: block;
    block-size: var(--war-appbar-progress-height, 3px);
    background: var(--war-appbar-progress-color, var(--_accent));
    transform-origin: left;
  }
  :host(:dir(rtl)) [part='progress'],
  :host(:dir(rtl)) [part='scroll-progress'] {
    transform-origin: right;
  }
  [part='progress'][data-indeterminate] {
    animation: war-appbar-load 1s linear infinite alternate;
  }
  @keyframes war-appbar-load {
    from {
      transform: scaleX(0.1);
    }
    to {
      transform: scaleX(0.9);
    }
  }
  [part='skip'] {
    position: absolute;
    inset-inline-start: 0.5rem;
    inset-block-start: -10rem;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    padding: 0.5rem;
    z-index: 3;
  }
  [part='skip']:focus {
    inset-block-start: 0.5rem;
  }
  [part='drawer'] {
    position: fixed;
    inset: 0 auto 0 0;
    margin: 0;
    block-size: 100%;
    max-block-size: 100%;
    inline-size: min(18rem, 85vw);
    padding: 0.75rem;
    border: 0;
    border-inline-end: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  :host(:dir(rtl)) [part='drawer'] {
    inset: 0 0 0 auto;
  }
  [part='drawer']::backdrop {
    background: color-mix(in srgb, CanvasText 40%, transparent);
  }
  [part='drawer'] a,
  [part='drawer'] li button {
    display: flex;
    justify-content: flex-start;
    inline-size: 100%;
    color: inherit;
  }
  [part='drawer'] ul {
    list-style: none;
    padding-inline-start: 0.75rem;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 5rem);
    gap: 0.25rem;
  }
  .grid .button {
    flex-direction: column;
    block-size: 4rem;
  }
  [part='live'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  [data-surface='bordered'],
  [data-divider='hairline'] {
    border-block-end-color: var(--war-color-border);
  }
  [data-divider='strong'] {
    border-block-end: 3px solid var(--_accent);
  }
  [data-surface='elevated'],
  [data-elevation='raised'],
  [data-scrolled][data-elevate] {
    box-shadow: var(
      --war-appbar-shadow,
      0 0.25rem 0.75rem color-mix(in srgb, CanvasText 18%, transparent)
    );
  }
  [data-surface='glass'],
  [data-scrolled][data-glass] {
    background: color-mix(in srgb, var(--_bg) 70%, transparent);
    backdrop-filter: blur(var(--war-appbar-blur, 10px));
  }
  [data-surface='transparent'] {
    background: transparent;
  }
  [data-surface='brand'] {
    background: var(--_accent);
    color: var(--war-color-on-primary);
  }
  [data-density='compact'] {
    --war-appbar-height: 2.75rem;
    --war-appbar-action-size: 1.75rem;
  }
  [data-density='spacious'] {
    --war-appbar-height: 4.5rem;
    --war-appbar-action-size: 2.75rem;
  }
  [data-density='compact'] [part='inner'] {
    min-block-size: 2.75rem;
  }
  [data-density='spacious'] [part='inner'] {
    min-block-size: 4.5rem;
  }
  [data-variant='prominent'] [part='inner'] {
    min-block-size: var(--war-appbar-prominent-height, 7rem);
    align-items: end;
    padding-block-end: 0.5rem;
  }
  [data-variant='prominent'] [part='title'] {
    font-size: var(--war-appbar-prominent-title-size, 1.75rem);
  }
  [data-variant='prominent'][data-shrunk] [part='inner'] {
    min-block-size: var(--_height);
    align-items: center;
    padding-block-end: 0;
  }
  [data-variant='prominent'][data-shrunk] [part='title'] {
    font-size: var(--war-appbar-title-size, 1rem);
  }
  [data-variant='compact'] [part='inner'] {
    min-block-size: 2.5rem;
  }
  [data-bottom-layout='even'] [part='inner'] {
    display: flex;
    justify-content: space-around;
  }
  [data-selection] {
    background: var(--war-color-surface-subtle);
  }
  :host([theme='dark']) [data-surface='glass'] {
    color-scheme: dark;
  }
  @media (max-width: 40rem) {
    [data-zone='center']:empty {
      display: none;
    }
  }
  @media (forced-colors: active) {
    [part='base'] {
      border-block-end: 1px solid CanvasText;
    }
    [aria-current] {
      outline: 2px solid Highlight;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host,
    [part='progress'][data-indeterminate] {
      transition: none;
      animation: none;
    }
  }
  :host([motion='reduce']) {
    transition: none;
  }
  :host([motion='reduce']) [part='progress'] {
    animation: none;
  }
  @media print {
    :host(:not([print-mode='as-is'])) {
      position: static;
      transform: none;
    }
    :host([print-mode='hide']) {
      display: none;
    }
    :host(:not([print-mode='as-is'])) button,
    :host(:not([print-mode='as-is'])) [part='search'] {
      display: none;
    }
  }
`;
