import { css } from 'lit';

export const dockTabStyles = css`
  .strip {
    display: flex;
    align-items: stretch;
    background: var(--_strip-bg);
    border-block-end: 1px solid var(--_line);
    min-inline-size: 0;
  }
  .group[data-position='bottom'] .strip {
    border-block-end: 0;
    border-block-start: 1px solid var(--_line);
  }
  .group[data-position='left'] .strip,
  .group[data-position='right'] .strip {
    flex-direction: column;
    border-block-end: 0;
    border-inline-end: 1px solid var(--_line);
  }
  .group[data-position='right'] .strip {
    border-inline-end: 0;
    border-inline-start: 1px solid var(--_line);
  }
  .tabs {
    display: flex;
    flex: 1 1 auto;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: auto hidden;
    scrollbar-width: none;
    scroll-behavior: smooth;
  }
  .tabs::-webkit-scrollbar {
    display: none;
  }
  .group[data-position='left'] .tabs,
  .group[data-position='right'] .tabs {
    flex-direction: column;
    overflow: hidden auto;
  }
  .tabs[data-overflow='wrap'] {
    flex-wrap: wrap;
    overflow: visible;
  }
  .tab {
    display: flex;
    align-items: center;
    flex: 0 0 auto;
    min-block-size: var(--_tab-h);
    border-inline-end: 1px solid var(--_line);
    border-block-end: 2px solid transparent;
    color: var(--_text);
    position: relative;
  }
  .group[data-sizing='fixed'] .tab {
    inline-size: var(--war-dock-tab-width, 9rem);
  }
  .group[data-sizing='equal'] .tab {
    flex: 1 1 0;
    min-inline-size: 3rem;
  }
  .group[data-sizing='shrink'] .tab {
    flex: 0 1 auto;
    min-inline-size: 3rem;
  }
  .tab[aria-selected-group='true'],
  .tab[data-active] {
    border-block-end-color: var(--_active);
    background: var(--_surface);
  }
  .group[data-position='bottom'] .tab[data-active] {
    border-block-end-color: transparent;
    border-block-start: 2px solid var(--_active);
  }
  .tab[data-dragging] {
    opacity: 0.5;
  }
  .tab[data-drop='before'] {
    box-shadow: inset 2px 0 0 var(--_active);
  }
  .tab[data-drop='after'] {
    box-shadow: inset -2px 0 0 var(--_active);
  }
  .tab-main {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--_tab-gap);
    flex: 1 1 auto;
    min-inline-size: 0;
    padding-inline: var(--_tab-pad);
    min-block-size: var(--_tab-h);
    cursor: pointer;
  }
  .tab-main:focus-visible,
  .tab-close:focus-visible,
  .tool:focus-visible {
    outline: 2px solid var(--_active);
    outline-offset: -2px;
  }
  .title {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .icon {
    flex: 0 0 auto;
    inline-size: 1em;
    block-size: 1em;
    object-fit: contain;
  }
  .badge {
    flex: 0 0 auto;
    min-inline-size: 1.25em;
    padding-inline: 0.35em;
    border-radius: 999px;
    background: var(--_active);
    color: var(--war-color-on-primary, var(--_surface));
    font-size: 0.75em;
    text-align: center;
  }
  .dirty {
    flex: 0 0 auto;
    inline-size: 0.5em;
    block-size: 0.5em;
    border-radius: 50%;
    background: var(--_active);
  }
  :host([vertical-text]) .group[data-position='left'] .title,
  :host([vertical-text]) .group[data-position='right'] .title {
    writing-mode: vertical-rl;
  }
`;
