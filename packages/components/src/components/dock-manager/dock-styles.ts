import { css } from 'lit';

export const dockStyles = css`
  :host {
    display: block;
    position: relative;
    block-size: var(--war-dock-height, 24rem);
    --_tab-h: var(--war-dock-tab-size, var(--_target));
    --_tab-pad: var(--war-dock-tab-padding, var(--_gap));
    --_tab-gap: var(--war-dock-tab-gap, calc(var(--_gap) / 2));
    --_strip-bg: var(--war-dock-strip-background, var(--_surface));
    --_active: var(--war-dock-active-color, var(--_accent));
    --_line: var(--war-dock-border-color, var(--_border));
    --_sash: var(--war-dock-divider-size, 6px);
    --_motion: var(--war-dock-motion, 150ms);
  }
  :host([hidden]) {
    display: none;
  }
  .kit,
  .dock {
    block-size: 100%;
    min-block-size: 0;
    position: relative;
  }
  .node {
    display: flex;
    min-inline-size: 0;
    min-block-size: 0;
    flex: 1 1 0;
  }
  .split {
    display: flex;
    inline-size: 100%;
    block-size: 100%;
  }
  .split[data-orientation='vertical'] {
    flex-direction: column;
  }
  .cell {
    display: flex;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
  }
  .sash {
    flex: 0 0 var(--_sash);
    background: var(--_line);
    cursor: col-resize;
    touch-action: none;
  }
  .sash[aria-orientation='horizontal'] {
    cursor: row-resize;
  }
  .sash:hover,
  .sash:focus-visible {
    background: var(--_active);
    outline: none;
  }
  .group {
    display: flex;
    flex-direction: column;
    inline-size: 100%;
    block-size: 100%;
    min-inline-size: 0;
    min-block-size: 0;
    border: 1px solid var(--_line);
    background: var(--_surface);
    position: relative;
  }
  .group[data-position='bottom'] {
    flex-direction: column-reverse;
  }
  .group[data-position='left'] {
    flex-direction: row;
  }
  .group[data-position='right'] {
    flex-direction: row-reverse;
  }
  .group[data-maximized] {
    position: absolute;
    inset: 0;
    z-index: 3;
  }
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
  .tab-close,
  .tool {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: calc(var(--_tab-h) * 0.75);
    min-block-size: calc(var(--_tab-h) * 0.75);
    cursor: pointer;
    border-radius: var(--_radius);
    color: inherit;
  }
  .tool {
    flex: 0 0 auto;
    min-inline-size: var(--_tab-h);
    min-block-size: var(--_tab-h);
  }
  .tab-close:hover,
  .tool:hover {
    background: color-mix(in srgb, var(--_text) 12%, transparent);
  }
  .tool[disabled] {
    opacity: 0.4;
    cursor: default;
  }
  .menu {
    position: absolute;
    inset-block-start: var(--_tab-h);
    inset-inline-end: 0;
    z-index: 5;
    margin: 0;
    padding: 0.25rem;
    list-style: none;
    min-inline-size: 10rem;
    max-block-size: 16rem;
    overflow: auto;
    background: var(--_surface);
    border: 1px solid var(--_line);
    border-radius: var(--_radius);
  }
  .menu button {
    all: unset;
    box-sizing: border-box;
    display: block;
    inline-size: 100%;
    padding: 0.4rem 0.6rem;
    cursor: pointer;
  }
  .menu button:hover,
  .menu button:focus-visible,
  .menu button[aria-current='true'] {
    background: color-mix(in srgb, var(--_active) 18%, transparent);
  }
  .panels {
    flex: 1 1 auto;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: auto;
  }
  .panel {
    block-size: 100%;
  }
  .panel[hidden] {
    display: none;
  }
  .empty {
    display: grid;
    place-items: center;
    block-size: 100%;
    opacity: 0.7;
  }
  .zones {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: grid;
    grid-template: 25% 1fr 25% / 25% 1fr 25%;
    pointer-events: none;
  }
  .zone {
    pointer-events: auto;
    border: 2px dashed transparent;
  }
  .zone[data-hot] {
    background: color-mix(in srgb, var(--_active) 25%, transparent);
    border-color: var(--_active);
  }
  .zone[data-zone='top'] {
    grid-area: 1 / 1 / 2 / 4;
  }
  .zone[data-zone='bottom'] {
    grid-area: 3 / 1 / 4 / 4;
  }
  .zone[data-zone='left'] {
    grid-area: 2 / 1 / 3 / 2;
  }
  .zone[data-zone='right'] {
    grid-area: 2 / 3 / 3 / 4;
  }
  .zone[data-zone='center'] {
    grid-area: 2 / 2 / 3 / 3;
  }
  .floats {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 6;
  }
  .float {
    position: absolute;
    pointer-events: auto;
    display: flex;
    flex-direction: column;
    background: var(--_surface);
    border: 1px solid var(--_active);
    border-radius: var(--_radius);
    overflow: hidden;
  }
  .float-head {
    display: flex;
    align-items: center;
    min-block-size: var(--_tab-h);
    padding-inline-start: var(--_tab-pad);
    background: var(--_strip-bg);
    border-block-end: 1px solid var(--_line);
    cursor: move;
    touch-action: none;
  }
  .float-head .title {
    flex: 1 1 auto;
  }
  .float-body {
    flex: 1 1 auto;
    overflow: auto;
  }
  :host([data-compact]) .tabs {
    display: none;
  }
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @media (prefers-reduced-motion: no-preference) {
    .tabs {
      scroll-behavior: smooth;
    }
    .tab,
    .zone,
    .sash {
      transition:
        background var(--_motion),
        border-color var(--_motion),
        opacity var(--_motion);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tabs {
      scroll-behavior: auto;
    }
    .tab,
    .zone,
    .sash {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .tab[data-active] {
      outline: 2px solid Highlight;
    }
    .zone[data-hot] {
      outline: 2px solid Highlight;
    }
  }
`;
