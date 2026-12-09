import { css, unsafeCSS } from 'lit';

/** Rules shared by `@media print` / `print-preview`. */
const expand = (scope: string) => `
  ${scope} [part~='area'], ${scope} [part~='viewport'], ${scope} [part~='base'] {
    block-size: auto !important; max-block-size: none !important;
    inline-size: auto !important; overflow: visible !important;
    mask-image: none !important;
  }
  ${scope} [part~='scrollbar'], ${scope} [part~='corner'], ${scope} [part~='edge'] {
    display: none !important;
  }
`;
/** Rules shared by `forced-colors` and the `forced-colors` attribute preview. */
const forced = (scope: string) => `
  ${scope} [part~='track'] { background: Canvas; border: 1px solid CanvasText; }
  ${scope} [part~='thumb'] { background: CanvasText; forced-color-adjust: none; }
  ${scope} [part~='thumb']:hover { background: Highlight; }
  ${scope} [part~='edge'] { display: none; }
`;

export const scrollAreaStyles = css`
  :host {
    display: block;
    position: relative;
    min-inline-size: 0;
    min-block-size: var(--war-scroll-min-size, 0);
    --_size: var(--war-scroll-size, var(--war-scrollbar-size, 0.625rem));
    --_hover: var(--war-scroll-hover-size, var(--_size));
    --_thumb: var(
      --war-scroll-thumb-bg,
      var(
        --war-scrollbar-thumb-bg,
        color-mix(in srgb, var(--war-color-on-surface) 55%, transparent)
      )
    );
    --_thumb-hover: var(
      --war-scroll-thumb-hover-bg,
      color-mix(in srgb, var(--war-color-on-surface) 75%, transparent)
    );
  }
  :host([hidden]) {
    display: none;
  }
  :host([data-size='sm']) {
    --_size: var(--war-scroll-size, 0.375rem);
  }
  :host([data-size='lg']) {
    --_size: var(--war-scroll-size, 1.125rem);
  }
  :host([color='primary']) {
    --_thumb: var(--war-scroll-accent, var(--war-color-primary));
    --_thumb-hover: var(--war-scroll-accent, var(--war-color-primary));
  }
  :host([color='accent']) {
    --_thumb: var(--war-scroll-accent, var(--war-color-info));
    --_thumb-hover: var(--war-scroll-accent, var(--war-color-info));
  }
  :host([fill]) {
    flex: 1 1 0;
    block-size: 100%;
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    max-block-size: inherit;
    min-block-size: 0;
  }
  [part~='area'] {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-block-size: 0;
    max-block-size: inherit;
  }
  [part~='viewport'] {
    flex: 1 1 auto;
    min-block-size: 0;
    max-block-size: inherit;
    padding: var(--war-scroll-padding, 0);
    scrollbar-width: none;
    overflow-anchor: auto;
    /* Scrollable from server HTML; the element refines it once upgraded. */
    overflow: hidden auto;
  }
  :host([orientation='horizontal']) [part~='viewport'] {
    overflow: auto hidden;
  }
  :host([orientation='both']) [part~='viewport'] {
    overflow: auto;
  }
  [part~='viewport']::-webkit-scrollbar {
    display: none;
  }
  [part~='viewport']:focus-visible {
    outline: var(--war-scroll-focus-ring-width, 2px) solid
      var(--war-scroll-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: calc(-1 * var(--war-scroll-focus-ring-width, 2px));
  }
  :host([data-native]) [part~='viewport'] {
    scrollbar-width: auto;
    scrollbar-color: var(--_thumb) var(--war-scroll-track-bg, transparent);
  }
  [part~='content'] {
    display: flow-root;
    position: relative;
    min-inline-size: 100%;
    inline-size: max-content;
  }
  :host([orientation='vertical']) [part~='content'],
  :host(:not([orientation])) [part~='content'] {
    inline-size: auto;
  }
  [part~='spacer'] {
    position: relative;
  }
  [part~='scrollbar'] {
    position: absolute;
    display: flex;
    z-index: 2;
    margin: var(--war-scroll-track-inset, 1px);
    opacity: 1;
    transition:
      opacity var(--war-scroll-fade-duration, 200ms),
      inline-size 120ms,
      block-size 120ms;
    touch-action: none;
    user-select: none;
  }
  [part~='scrollbar-y'] {
    inset-block: 0;
    inset-inline-end: 0;
    flex-direction: column;
    inline-size: var(--_size);
  }
  [part~='scrollbar-x'] {
    inset-inline: 0;
    inset-block-end: 0;
    block-size: var(--_size);
  }
  [part~='scrollbar-y']:hover {
    inline-size: var(--_hover);
  }
  [part~='scrollbar-x']:hover {
    block-size: var(--_hover);
  }
  :host([placement-y='start']) [part~='scrollbar-y'] {
    inset-inline: 0 auto;
  }
  :host([placement-x='top']) [part~='scrollbar-x'] {
    inset-block: 0 auto;
  }
  [part~='scrollbar'][data-hidden] {
    opacity: 0;
  }
  [part~='scrollbar'][hidden] {
    display: none;
  }
  [part~='track'] {
    position: relative;
    flex: 1 1 auto;
    border-radius: var(--war-scroll-radius, 999px);
    background: var(
      --war-scroll-track-bg,
      var(--war-scrollbar-track-bg, transparent)
    );
  }
  [part~='thumb'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    border-radius: var(--war-scroll-radius, 999px);
    background: var(--_thumb);
    will-change: transform;
  }
  [part~='thumb']:hover,
  [part~='thumb'][data-dragging] {
    background: var(--_thumb-hover);
  }
  /* Larger invisible hit target without changing the drawn size. */
  [part~='thumb']::after {
    content: '';
    position: absolute;
    inset: calc((var(--_size) - var(--war-scroll-hit-size, 1.5rem)) / 2);
  }
  [part~='thumb-y'] {
    inline-size: 100%;
  }
  [part~='thumb-x'] {
    block-size: 100%;
  }
  [part~='arrow'] {
    flex: none;
    inline-size: var(--_size);
    block-size: var(--_size);
    padding: 0;
    border: 0;
    background: var(--war-scroll-track-bg, transparent);
    color: var(--_thumb-hover);
    font: inherit;
    font-size: calc(var(--_size) * 0.8);
    line-height: 1;
    cursor: pointer;
  }
  [part~='corner'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    inline-size: var(--_size);
    block-size: var(--_size);
    background: var(
      --war-scroll-corner-bg,
      var(--war-scrollbar-corner-bg, var(--war-color-surface))
    );
  }
  [part~='marker'] {
    position: absolute;
    inline-size: 100%;
    block-size: var(--war-marker-size, 4px);
    padding: 0;
    border: 0;
    background: var(--war-marker-color, var(--war-color-warning));
    cursor: pointer;
    z-index: 1;
  }
  :host([data-variant='minimal']) [part~='track'] {
    background: transparent;
  }
  :host([data-variant='minimal']) {
    --_size: var(--war-scroll-size, 0.25rem);
  }
  :host([data-variant='classic']) [part~='track'] {
    background: var(
      --war-scroll-track-bg,
      color-mix(in srgb, var(--war-color-on-surface) 10%, transparent)
    );
  }
  :host([data-variant='classic']) [part~='scrollbar'] {
    margin: var(--war-scroll-track-inset, 0);
  }
  :host([data-variant='classic']) {
    --war-scroll-radius: 0;
  }
  :host([data-variant='hidden']) [part~='scrollbar'],
  :host([data-variant='hidden']) [part~='corner'] {
    display: none;
  }
  [part~='edge'] {
    position: absolute;
    pointer-events: none;
    opacity: 0;
    transition: opacity 150ms;
    z-index: 1;
    --_shade: var(
      --war-scroll-shadow-color,
      var(
        --war-edge-color,
        color-mix(in srgb, var(--war-color-on-surface) 30%, transparent)
      )
    );
    --_edge: var(--war-scroll-shadow-size, var(--war-edge-size, 1rem));
  }
  [part~='edge'][data-on] {
    opacity: 1;
  }
  [part~='edge-top'],
  [part~='edge-bottom'] {
    inset-inline: 0;
    block-size: var(--_edge);
  }
  [part~='edge-top'] {
    inset-block-start: 0;
    background: linear-gradient(to bottom, var(--_shade), transparent);
  }
  [part~='edge-bottom'] {
    inset-block-end: 0;
    background: linear-gradient(to top, var(--_shade), transparent);
  }
  [part~='edge-start'],
  [part~='edge-end'] {
    inset-block: 0;
    inline-size: var(--_edge);
  }
  [part~='edge-start'] {
    inset-inline-start: 0;
    background: linear-gradient(to right, var(--_shade), transparent);
  }
  [part~='edge-end'] {
    inset-inline-end: 0;
    background: linear-gradient(to left, var(--_shade), transparent);
  }
  :host(:dir(rtl)) [part~='edge-start'] {
    background: linear-gradient(to left, var(--_shade), transparent);
  }
  :host(:dir(rtl)) [part~='edge-end'] {
    background: linear-gradient(to right, var(--_shade), transparent);
  }
  [part~='glow'] {
    position: absolute;
    inset-inline: 10%;
    block-size: 2rem;
    border-radius: 50%;
    background: radial-gradient(
      closest-side,
      var(--war-edge-glow-color, var(--war-color-primary)),
      transparent
    );
    pointer-events: none;
    opacity: 0;
    transition: opacity 250ms;
  }
  [part~='glow'][data-edge='top'] {
    inset-block-start: -1rem;
    opacity: 0.8;
  }
  [part~='glow'][data-edge='bottom'] {
    inset-block-end: -1rem;
    opacity: 0.8;
  }
  [part~='pull'],
  [part~='tooltip'] {
    position: absolute;
    padding: 0.125rem 0.5rem;
    border-radius: 0.25rem;
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
    font-size: 0.75rem;
    pointer-events: none;
    z-index: 3;
  }
  [part~='pull'] {
    inset-block-start: 0.25rem;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: fit-content;
  }
  [part~='tooltip'] {
    inset-inline-end: calc(var(--_size) + 0.5rem);
    inset-block-start: 0;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    [part~='scrollbar'],
    [part~='edge'],
    [part~='glow'] {
      transition: none;
    }
  }
  :host([data-reduced-motion]) [part~='scrollbar'],
  :host([data-reduced-motion]) [part~='edge'] {
    transition: none;
  }
  @media print {
    ${unsafeCSS(expand(":host(:not([print-mode='clip']):not([print-mode='hide']))"))}
    :host([print-mode='hide']) {
      display: none;
    }
  }
  ${unsafeCSS(expand(":host([print-preview]:not([print-mode='clip']):not([print-mode='hide']))"))}
  :host([print-preview][print-mode='hide']) {
    display: none;
  }
  @media (forced-colors: active) {
    ${unsafeCSS(forced(''))}
  }
  ${unsafeCSS(forced(':host([forced-colors])'))}
`;
