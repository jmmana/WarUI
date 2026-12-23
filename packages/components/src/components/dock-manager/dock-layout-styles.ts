import { css } from 'lit';

export const dockLayoutStyles = css`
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
`;
