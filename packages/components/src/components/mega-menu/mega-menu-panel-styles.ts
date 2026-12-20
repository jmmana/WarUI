import { css } from 'lit';

export const megaMenuPanelStyles = css`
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
`;
