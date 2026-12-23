import { css } from 'lit';

/** Search, results, breadcrumbs, announcements, progress, and drawer styles for WarAppBar. */
export const appBarControlsStyles = css`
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
