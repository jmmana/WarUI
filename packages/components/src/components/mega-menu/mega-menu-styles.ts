import { css } from 'lit';

export const megaMenuStyles = css`
  :host {
    display: block;
    position: relative;
    z-index: 10;
    --war-mega-bg: var(--_surface);
    --war-mega-fg: var(--_text);
    --war-mega-border: var(--_border);
    --war-mega-accent: var(--_accent);
    --war-mega-radius: var(--_radius);
    --war-mega-panel-max: 64rem;
    --war-mega-duration: 160ms;
    --war-mega-item-gap: 0.25rem;
    --war-mega-pad: 0.5rem 0.9rem;
  }
  :host([data-sticky]) {
    position: sticky;
    inset-block-start: 0;
  }
  :host([data-hidden]) {
    transform: translateY(-100%);
  }
  :host([variant='overlay']) {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 0;
    --war-mega-bg: transparent;
    --war-mega-border: transparent;
  }
  .kit {
    color: var(--war-mega-fg);
    position: relative;
  }
  .skip {
    position: absolute;
    inset-inline-start: 0.5rem;
    inset-block-start: -3rem;
    background: var(--war-mega-bg);
    padding: 0.5rem 0.75rem;
    border: 2px solid var(--war-mega-accent);
    z-index: 5;
  }
  .skip:focus {
    inset-block-start: 0.25rem;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--war-mega-bg);
    border-block-end: 1px solid var(--war-mega-border);
    padding: 0.25rem 0.5rem;
    box-sizing: border-box;
  }
  .bar[data-orientation='vertical'] {
    flex-direction: column;
    align-items: stretch;
    border-block-end: 0;
    border-inline-end: 1px solid var(--war-mega-border);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .items {
    display: flex;
    gap: var(--war-mega-item-gap);
    flex: 1;
    min-inline-size: 0;
  }
  .bar[data-orientation='vertical'] .items {
    flex-direction: column;
  }
  .item,
  .link,
  .burger,
  .back,
  .tab {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
    text-decoration: none;
    text-align: start;
  }
  .item,
  .burger {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: var(--war-mega-pad);
    border-radius: var(--war-mega-radius);
  }
  .item:hover,
  .item[aria-expanded='true'],
  .burger:hover {
    background: color-mix(in srgb, var(--war-mega-accent) 14%, transparent);
  }
  .item[data-trail] {
    font-weight: 600;
  }
  .bar[data-style='underline'] .item[aria-expanded='true'],
  .bar[data-style='underline'] .item[data-trail] {
    background: none;
    box-shadow: inset 0 -2px 0 var(--war-mega-accent);
    border-radius: 0;
  }
  .bar[data-style='pills'] .item[aria-expanded='true'] {
    background: var(--war-mega-accent);
    color: var(--war-mega-bg);
    border-radius: 999px;
  }
  .item:focus-visible,
  .link:focus-visible,
  .burger:focus-visible,
  .tab:focus-visible,
  .back:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--war-mega-accent);
    outline-offset: 1px;
  }
  .badge {
    background: var(--war-mega-accent);
    color: var(--war-mega-bg);
    border-radius: 999px;
    padding: 0 0.4rem;
    font-size: 0.75em;
    line-height: 1.4;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    background: color-mix(in srgb, var(--_text) 35%, transparent);
    z-index: -1;
  }
  .panel {
    position: absolute;
    inset-inline-start: 0;
    inset-block-start: 100%;
    z-index: 3;
    box-sizing: border-box;
    inline-size: min(100%, var(--war-mega-panel-max));
    max-block-size: 80vh;
    overflow: auto;
    background: var(--war-mega-bg);
    border: 1px solid var(--war-mega-border);
    border-radius: 0 0 var(--war-mega-radius) var(--war-mega-radius);
    box-shadow: 0 8px 24px color-mix(in srgb, var(--_text) 18%, transparent);
    padding: 1rem;
    display: grid;
    gap: 1rem;
  }
  .panel[data-width='full'] {
    inline-size: 100%;
    max-inline-size: none;
  }
  .panel[data-animation='fade'] {
    animation: fade var(--war-mega-duration) ease-out;
  }
  .panel[data-animation='slide'] {
    animation: slide var(--war-mega-duration) ease-out;
  }
  [data-motion='reduce'] .panel,
  [data-motion='reduce'] .drawer {
    animation: none;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes slide {
    from {
      opacity: 0;
      transform: translateY(-0.5rem);
    }
  }
  .body {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(var(--_cols, 3), minmax(0, 1fr));
  }
  .layout {
    display: grid;
    gap: 1rem;
    grid-template-columns: 1fr;
  }
  .layout[data-featured] {
    grid-template-columns: minmax(0, 1fr) 14rem;
  }
  .tabs {
    display: grid;
    grid-template-columns: 11rem minmax(0, 1fr);
    gap: 1rem;
  }
  .tablist {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    border-inline-end: 1px solid var(--war-mega-border);
    padding-inline-end: 0.5rem;
  }
  .tab {
    padding: 0.4rem 0.6rem;
    border-radius: var(--war-mega-radius);
  }
  .tab[aria-selected='true'] {
    background: color-mix(in srgb, var(--war-mega-accent) 18%, transparent);
    font-weight: 600;
  }
  h3 {
    margin: 0 0 0.35rem;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    opacity: 0.75;
  }
  .link {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    inline-size: 100%;
    box-sizing: border-box;
    padding: 0.3rem 0.45rem;
    border-radius: var(--war-mega-radius);
  }
  .link:hover {
    background: color-mix(in srgb, var(--war-mega-accent) 12%, transparent);
  }
  .link[aria-current='page'] {
    font-weight: 600;
    box-shadow: inset 2px 0 0 var(--war-mega-accent);
  }
  .link[aria-disabled='true'] {
    opacity: 0.5;
    pointer-events: none;
  }
  .link small {
    display: block;
    opacity: 0.7;
  }
  .sub {
    margin-inline-start: 1rem;
    border-inline-start: 2px solid var(--war-mega-border);
    padding-inline-start: 0.25rem;
  }
  .flyout {
    position: relative;
  }
  .flyout > .sub[data-flyout] {
    position: absolute;
    inset-inline-start: 100%;
    inset-block-start: 0;
    min-inline-size: 11rem;
    background: var(--war-mega-bg);
    border: 1px solid var(--war-mega-border);
    border-radius: var(--war-mega-radius);
    padding: 0.25rem;
    margin: 0;
    z-index: 4;
  }
  .featured {
    background: color-mix(
      in srgb,
      var(--war-mega-accent) 10%,
      var(--war-mega-bg)
    );
    border-radius: var(--war-mega-radius);
    padding: 0.75rem;
    align-self: start;
  }
  .featured img {
    max-inline-size: 100%;
    border-radius: var(--war-mega-radius);
  }
  .footer {
    display: flex;
    gap: 1rem;
    border-block-start: 1px solid var(--war-mega-border);
    padding-block-start: 0.5rem;
  }
  .footer .link {
    inline-size: auto;
  }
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
