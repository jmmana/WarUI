import { css } from 'lit';

export const virtualScrollerStyles = css`
  :host {
    display: block;
    --war-virtual-scroller-radius: var(--_radius);
    --war-virtual-scroller-border: var(--_border);
    --war-virtual-scroller-focus: var(--_accent);
    --war-virtual-scroller-active: var(--_border);
  }
  .viewport {
    box-sizing: border-box;
    position: relative;
    overflow: auto;
    border: 1px solid var(--war-virtual-scroller-border);
    border-radius: var(--war-virtual-scroller-radius);
    contain: strict;
  }
  .viewport:focus-visible {
    outline: 2px solid var(--war-virtual-scroller-focus);
    outline-offset: -2px;
  }
  .sizer {
    position: relative;
    inline-size: 100%;
  }
  :host([orientation='horizontal']) .sizer {
    inline-size: auto;
    block-size: 100%;
  }
  .item {
    position: absolute;
    box-sizing: border-box;
    inset-inline-start: 0;
    inset-inline-end: 0;
    overflow: hidden;
  }
  :host([orientation='horizontal']) .item {
    inset-inline-end: auto;
    inset-block: 0;
  }
  .item[data-active] {
    background: var(--war-virtual-scroller-active);
  }
  .item[data-placeholder] {
    opacity: 0.5;
  }
  .debug {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    font: inherit;
    font-size: 0.75em;
  }
`;
