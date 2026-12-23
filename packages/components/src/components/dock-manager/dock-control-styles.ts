import { css } from 'lit';

export const dockControlStyles = css`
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
`;
