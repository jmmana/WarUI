import { css } from 'lit';

/** Bands, overlays, rails and skeleton styles. */
export const virtualScrollerChromeStyles = css`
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
  .slot {
    position: absolute;
    inset-inline: 0;
    overflow: hidden;
  }
  .slot-header {
    inset-block-start: 0;
  }
  .slot-footer {
    inset-block-end: 0;
  }
  .sticky {
    position: sticky;
    inset-block-start: var(--war-vs-top, 0);
    z-index: 3;
    margin-block: var(--war-vs-pad, 0) calc(-1 * var(--war-vs-pad, 0));
    background: var(--_surface);
  }
  .stack[data-last] {
    will-change: transform;
  }
  .stickybottom {
    position: sticky;
    inset-block-end: var(--war-vs-bottom, 0);
    z-index: 3;
    background: var(--_surface);
  }
  :host([orientation='horizontal']) .sticky {
    inset-block-start: auto;
    inset-inline-start: var(--war-vs-top, 0);
    margin-block: 0;
    margin-inline: var(--war-vs-pad, 0) calc(-1 * var(--war-vs-pad, 0));
    inline-size: max-content;
  }
  .item[data-kind='header'] {
    font-weight: 600;
  }
  .twisty {
    all: unset;
    cursor: pointer;
    inline-size: 1.25em;
    display: inline-block;
  }
  .rail {
    position: absolute;
    inset-block: 8px;
    inset-inline-end: 4px;
    z-index: 4;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 0.7em;
  }
  :host([index-position='start']) .rail {
    inset-inline-end: auto;
    inset-inline-start: 4px;
  }
  :host([orientation='horizontal']) .rail {
    inset-block: auto 4px;
    inset-inline: 8px;
    flex-direction: row;
  }
  .rail button {
    all: unset;
    cursor: pointer;
    padding: 0 4px;
    color: var(--_text);
  }
  .rail button[data-empty] {
    opacity: 0.4;
  }
  .rail button[data-active] {
    font-weight: 700;
    color: var(--_accent);
  }
  .bubble {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-end: 40px;
    z-index: 5;
    padding: 8px 14px;
    border-radius: 8px;
    background: var(--_surface);
    border: 1px solid var(--war-virtual-scroller-border);
    color: var(--_text);
  }
`;
