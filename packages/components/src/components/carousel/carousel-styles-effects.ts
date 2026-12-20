import { css } from 'lit';
import { unsafeCSS } from 'lit';

/**
 * Rules for slide content. They run in the shadow root for slides drawn from
 * `items` and in the page for slotted slides, which the shadow root cannot reach.
 */
export function carouselMediaCss(
  slide: string,
  scoped: (attribute: string) => string,
): string {
  return `
  ${slide} img, ${slide} video { display: block; inline-size: 100%; block-size: auto; object-fit: var(--war-carousel-fit, cover); }
  ${scoped('data-war-ratio')} img, ${scoped('data-war-ratio')} video { block-size: 100%; }
  ${slide} { position: relative; margin: 0; }
  ${scoped('data-war-ratio')} { min-block-size: 0; overflow: hidden; display: flex; flex-direction: column; }
  ${scoped('data-war-ratio')} > img { flex: 1 1 0; min-block-size: 0; }
  ${slide}[data-war-lqip] { background: var(--war-lqip) center / cover no-repeat; }
  ${slide} img[data-placeholder], ${slide} img[data-src] { opacity: 0; transition: opacity 0.4s; }
  ${slide} img[data-war-loaded] { opacity: 1; }
  ${scoped("data-war-captions='overlay'")} figcaption { position: absolute; inset-inline: 0; inset-block-end: 0; padding: 0.5rem 0.75rem; color: var(--war-carousel-caption-text, var(--_surface)); background: var(--war-carousel-scrim, color-mix(in srgb, var(--_text) 70%, transparent)); }
  ${scoped("data-war-captions='below'")} figcaption { padding-block: 0.5rem; }
  ${scoped('data-war-kenburns')}[data-war-active] img { animation: war-carousel-kenburns var(--war-carousel-kenburns-duration, 8s) ease-out both; }
  ${slide} [data-war-parallax] { translate: calc(var(--war-d, 0) * var(--war-pf, 0.5) * -40px) 0; }
  ${slide}[data-war-zoomable] { overflow: hidden; touch-action: pan-y pinch-zoom; }
  ${slide}[data-war-zoomable] img { transform: scale(var(--war-zoom, 1)); transform-origin: var(--war-zoom-x, 50%) var(--war-zoom-y, 50%); transition: transform 0.2s; cursor: zoom-in; }
  ${slide}[data-war-zoomed] img { cursor: zoom-out; }
  ${slide}[data-war-failed] img { opacity: 1; }
  @keyframes war-carousel-kenburns { from { transform: scale(1); } to { transform: scale(1.12) translate(-2%, -1%); } }
  `;
}

const printRules = (scope: string) => `
  ${scope} .viewport { overflow: visible; mask-image: none; block-size: auto !important; }
  ${scope} .track { display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); overflow: visible; scroll-snap-type: none; block-size: auto; padding: 0; }
  ${scope} .arrow, ${scope} .bar, ${scope} .skeleton { display: none; }
  ${scope} .slide, ${scope} ::slotted(*) { break-inside: avoid; inline-size: auto; flex: none; }
`;

/** Styles (effects) for WarCarousel. */
export const CAROUSEL_EFFECTS_STYLES = css`
  .skip {
    position: absolute;
    inset-inline-start: 0.5rem;
    inset-block-start: 0.5rem;
    z-index: 3;
    padding: 0.5rem 0.75rem;
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    color: var(--_text);
    transform: translateY(-300%);
  }
  .skip:focus {
    transform: none;
  }
  :host(:lang(ja)) .slide,
  :host(:lang(zh)) .slide,
  :host(:lang(ko)) .slide,
  :host(:lang(ar)) .slide,
  :host(:lang(ja)) ::slotted(*),
  :host(:lang(zh)) ::slotted(*),
  :host(:lang(ko)) ::slotted(*),
  :host(:lang(ar)) ::slotted(*) {
    line-height: var(--war-carousel-cjk-line-height, 1.75);
    overflow-wrap: anywhere;
  }
  :host(:lang(ja)) .root,
  :host(:lang(zh)) .root {
    font-family:
      var(--war-font-family-cjk), 'Hiragino Sans', 'Noto Sans CJK JP',
      'PingFang SC', sans-serif;
  }
  :host(:lang(ar)) .root {
    font-family:
      var(--war-font-family-arabic), 'Noto Naskh Arabic', 'Geeza Pro', serif;
  }
  .kit[data-forced='active'] .arrow,
  .kit[data-forced='active'] .play,
  .kit[data-forced='active'] .pages button {
    border: 2px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
  }
  .kit[data-forced='active'] .pages button.dot::before {
    background: ButtonText;
  }
  .kit[data-forced='active'] .pages button[aria-current='true']::before,
  .kit[data-forced='active'] .pages button[aria-selected='true']::before {
    background: Highlight;
    outline: 2px solid Highlight;
  }
  @media (forced-colors: active) {
    .arrow,
    .play,
    .pages button {
      border: 2px solid ButtonText;
      forced-color-adjust: none;
      background: ButtonFace;
      color: ButtonText;
    }
    .pages button.dot::before {
      background: ButtonText;
    }
    .pages button[aria-current='true']::before {
      background: Highlight;
    }
  }
  button:focus-visible,
  .track:focus-visible {
    outline: 3px solid var(--_ring);
    outline-offset: 2px;
  }
  ${unsafeCSS(carouselMediaCss('.slide', (attribute) => `:host([${attribute}]) .slide`))}
  ${unsafeCSS(`@media print { ${printRules(':host')} }`)}
  ${unsafeCSS(printRules(':host([data-print-preview])'))}
`;
