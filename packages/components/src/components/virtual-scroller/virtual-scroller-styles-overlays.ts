import { css } from 'lit';

export const virtualScrollerOverlayStyles = css`
  .overlay {
    position: absolute;
    inset: 0;
    z-index: 4;
    overflow: hidden;
    pointer-events: none;
  }
  .band {
    position: absolute;
    inset-inline: 0;
    background: currentcolor;
    opacity: 0.08;
  }
  .band[data-band='visible'] {
    opacity: 0.16;
  }
  .overlay-hud {
    position: absolute;
    padding: 2px 6px;
    font: 11px/1.4 monospace;
  }
  .overlay-hud[data-position='top-start'] {
    top: 0;
    inset-inline-start: 0;
  }
  .overlay-hud[data-position='top-end'] {
    top: 0;
    inset-inline-end: 0;
  }
  .overlay-hud[data-position='bottom-start'] {
    bottom: 0;
    inset-inline-start: 0;
  }
  .overlay-hud[data-position='bottom-end'] {
    bottom: 0;
    inset-inline-end: 0;
  }
  .moves {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    display: flex;
    align-items: center;
  }
  .move {
    min-block-size: var(--war-vs-target, 24px);
    min-inline-size: var(--war-vs-target, 24px);
  }
  .hud {
    position: sticky;
    top: 0;
    z-index: 3;
    width: max-content;
    padding: 2px 6px;
    font: 11px/1.4 monospace;
    pointer-events: none;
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
`;
