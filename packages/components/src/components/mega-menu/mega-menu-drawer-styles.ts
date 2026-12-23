import { css } from 'lit';

export const megaMenuDrawerStyles = css`
  .card {
    position: absolute;
    z-index: 6;
    max-inline-size: 16rem;
    padding: 0.5rem 0.7rem;
    background: var(--_text);
    color: var(--_surface);
    border-radius: var(--war-mega-radius);
    font-size: 0.85rem;
    pointer-events: none;
  }
  .search {
    inline-size: 12rem;
    padding: 0.35rem 0.6rem;
    font: inherit;
    border: 1px solid var(--war-mega-border);
    border-radius: var(--war-mega-radius);
    background: var(--war-mega-bg);
    color: inherit;
  }
  .drawer {
    background: var(--war-mega-bg);
    border: 1px solid var(--war-mega-border);
    padding: 0.5rem;
    max-block-size: 70vh;
    overflow: auto;
  }
  .drawer[data-mode='drawer'] {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: min(20rem, 85vw);
    max-block-size: none;
    z-index: 20;
    animation: slide-in var(--war-mega-duration) ease-out;
    padding-block-start: env(safe-area-inset-top, 0);
  }
  @keyframes slide-in {
    from {
      transform: translateX(-100%);
    }
  }
  .drawer .link,
  .drawer .item {
    min-block-size: 2.5rem;
  }
  .drawer .item {
    inline-size: 100%;
    justify-content: space-between;
  }
  [data-touch='large'] .item,
  [data-touch='large'] .link,
  [data-touch='large'] .burger,
  [data-touch='large'] .tab {
    min-block-size: 44px;
    min-inline-size: 44px;
  }
  :host([safe-areas]) .bar {
    padding-inline: max(0.5rem, env(safe-area-inset-left, 0))
      max(0.5rem, env(safe-area-inset-right, 0));
    padding-block-start: max(0.25rem, env(safe-area-inset-top, 0));
  }
  .trail {
    font-size: 0.8rem;
    opacity: 0.8;
    padding: 0.25rem 0.75rem;
  }
  .recent {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0.25rem 0.75rem;
    font-size: 0.85rem;
  }
  .kit[data-density='compact'] {
    --war-mega-pad: 0.25rem 0.5rem;
  }
  .kit[data-density='spacious'] {
    --war-mega-pad: 0.8rem 1.2rem;
  }
  .kit[data-forced='active'] .panel,
  .kit[data-forced='active'] .bar {
    border-color: CanvasText;
  }
  @media (forced-colors: active) {
    .panel,
    .bar {
      border-color: CanvasText;
    }
    .item[aria-expanded='true'] {
      outline: 2px solid Highlight;
    }
  }
  .drawer[data-mode='bottom'] {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: 20;
    padding-block-end: env(safe-area-inset-bottom, 0);
  }
  .drawer[data-mode='bottom'] ul {
    display: flex;
    justify-content: space-around;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .drawer[data-mode='bottom'] ul.more {
    flex-direction: column;
  }
  .plain ul {
    list-style: disc;
    padding-inline-start: 1.25rem;
  }
  .print-only {
    display: none;
  }
  @media print {
    :host([print-layout]) nav:not(.plain),
    :host([print-layout]) .bar {
      display: none;
    }
    .print-only {
      display: block;
    }
    .panel,
    .drawer {
      position: static;
      box-shadow: none;
    }
    .burger,
    .backdrop {
      display: none;
    }
  }
`;
