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

/** Track, thumb, corner, variants, edges, motion, print, and forced-colors styles for WarScrollArea. */
export const scrollAreaChromeStyles = css`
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
