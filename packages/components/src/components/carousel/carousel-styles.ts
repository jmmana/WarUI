import { css, unsafeCSS } from 'lit';
import { CAROUSEL_TRACK_STYLES } from './carousel-styles-track.js';
import { CAROUSEL_CONTROLS_STYLES } from './carousel-styles-controls.js';
import { CAROUSEL_EFFECTS_STYLES } from './carousel-styles-effects.js';




export const carouselStyles = css`${CAROUSEL_TRACK_STYLES}${CAROUSEL_CONTROLS_STYLES}${CAROUSEL_EFFECTS_STYLES}`;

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

