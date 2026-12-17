import { css } from 'lit';

export const megaMenuBarStyles = css`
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
`;
