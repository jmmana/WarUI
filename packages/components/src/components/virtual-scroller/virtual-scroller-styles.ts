import { css } from 'lit';

export const virtualScrollerStyles = css`
  :host {
    display: block;
    position: relative;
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
    left: 0;
    right: 0;
    overflow: hidden;
  }
  :host([orientation='horizontal']) .item {
    top: 0;
    bottom: 0;
    right: auto;
  }
  .item[data-active] {
    background: var(--war-virtual-scroller-active);
  }
  .item[data-placeholder] {
    opacity: 0.5;
  }
  .jump {
    position: absolute;
    inset-inline-end: 12px;
    inset-block-end: 12px;
    z-index: 2;
    padding: 4px 10px;
    border: 1px solid var(--war-virtual-scroller-border);
    border-radius: 999px;
    background: var(--_surface);
    color: var(--_text);
    font: inherit;
    cursor: pointer;
  }
  .jump[data-direction='top'] {
    inset-block-end: auto;
    inset-block-start: 12px;
  }
  .jump:focus-visible {
    outline: 2px solid var(--war-virtual-scroller-focus);
  }
  .state {
    padding: 8px;
    text-align: center;
  }
  .skeleton {
    display: block;
    block-size: 1em;
    border-radius: 4px;
    background: color-mix(in srgb, var(--_text) 15%, transparent);
    animation: war-vs-pulse 1.2s ease-in-out infinite;
  }
  @keyframes war-vs-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
    }
  }
  .debug {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    font: inherit;
    font-size: 0.75em;
  }
`;
