import { css } from 'lit';

export const dockOverlayStyles = css`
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
