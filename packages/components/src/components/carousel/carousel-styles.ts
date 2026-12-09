import { css, unsafeCSS } from 'lit';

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

export const carouselStyles = css`
  :host {
    display: block;
    position: relative;
    --_gap: var(--war-carousel-gap, 16px);
    --_arrow: var(--war-carousel-arrow-size, 2.5rem);
    --_dot: var(--war-carousel-dot-size, 0.625rem);
    --_ring: var(--war-carousel-focus-ring, var(--_accent));
  }
  :host([hidden]) {
    display: none;
  }
  .root {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .stage {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .viewport {
    position: relative;
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    block-size: var(--_h, auto);
    border-radius: var(--war-carousel-radius, var(--_radius));
    transition: block-size 0.25s;
  }
  .viewport[data-fade] {
    --_fs: 0px;
    --_fe: 0px;
    mask-image: linear-gradient(
      to right,
      transparent,
      var(--_text) var(--_fs),
      var(--_text) calc(100% - var(--_fe)),
      transparent
    );
  }
  .viewport[data-fade][data-vertical] {
    mask-image: linear-gradient(
      to bottom,
      transparent,
      var(--_text) var(--_fs),
      var(--_text) calc(100% - var(--_fe)),
      transparent
    );
  }
  .track {
    display: flex;
    gap: var(--_gap);
    overflow-x: auto;
    overflow-y: hidden;
    padding-inline: var(--_pad-s, 0px) var(--_pad-e, 0px);
    scroll-padding-inline: var(--_pad-s, 0px) var(--_pad-e, 0px);
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    overscroll-behavior: contain;
    outline-offset: -2px;
  }
  .track::-webkit-scrollbar {
    display: none;
  }
  .track[data-auto] {
    align-items: flex-start;
  }
  .track[data-vertical] {
    flex-direction: column;
    overflow-x: hidden;
    overflow-y: auto;
    scroll-snap-type: y mandatory;
    block-size: var(--war-carousel-height, 20rem);
    padding-inline: 0;
    padding-block: var(--_pad-s, 0px) var(--_pad-e, 0px);
    scroll-padding-block: var(--_pad-s, 0px) var(--_pad-e, 0px);
    scroll-padding-inline: 0;
  }
  .track[data-rows] {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(var(--_rows, 1), auto);
    grid-auto-columns: var(--_slide, var(--_slide-initial, 100%));
  }
  .track[data-rows][data-fill='row'] {
    grid-auto-flow: row;
    grid-template-columns: repeat(
      var(--_cols, 1),
      var(--_slide, var(--_slide-initial, 100%))
    );
    grid-template-rows: none;
  }
  .track[data-dragging] {
    scroll-snap-type: none;
    scroll-behavior: auto;
    cursor: grabbing;
    user-select: none;
  }
  .track[data-moving] {
    scroll-snap-type: none;
  }
  .track[data-drag] {
    cursor: grab;
  }
  .track[data-layered] {
    display: grid;
    overflow: hidden;
    scroll-snap-type: none;
    padding: 0;
    gap: 0;
  }
  ::slotted(*),
  .slide {
    margin: 0;
    flex: 0 0 var(--_slide, var(--_slide-initial, 100%));
    min-inline-size: 0;
    scroll-snap-align: var(--_snap, start);
    aspect-ratio: var(--_ratio, var(--_ratio-initial, auto));
    translate: var(--_over, 0px) 0;
    transition: translate 0.25s;
  }
  .track[data-vertical] ::slotted(*),
  .track[data-vertical] .slide {
    flex: 0 0 var(--_slide, var(--_slide-initial, 100%));
    translate: 0 var(--_over, 0px);
  }
  .track[data-layered] ::slotted(*),
  .track[data-layered] .slide {
    grid-area: 1 / 1;
    flex: none;
    transition:
      opacity var(--war-carousel-duration, 0.4s),
      transform var(--war-carousel-duration, 0.4s);
  }
  :host([effect='fade']) ::slotted(*),
  :host([effect='fade']) .slide {
    opacity: 0;
    pointer-events: none;
  }
  :host([effect='fade']) ::slotted([data-war-active]),
  :host([effect='fade']) .slide[data-war-active] {
    opacity: 1;
    pointer-events: auto;
  }
  :host([effect='cards-stack']) ::slotted(*),
  :host([effect='cards-stack']) .slide {
    opacity: calc(1 - min(max(var(--war-o, 0), 0), 3) * 0.25);
    transform: translate(
        calc(max(var(--war-o, 0), 0) * 1.25rem),
        calc(max(var(--war-o, 0), 0) * 0.5rem)
      )
      scale(calc(1 - max(var(--war-o, 0), 0) * 0.06));
    z-index: calc(100 - var(--war-o, 0));
    pointer-events: none;
  }
  :host([effect='cards-stack']) ::slotted([data-war-active]),
  :host([effect='cards-stack']) .slide[data-war-active] {
    pointer-events: auto;
  }
  :host([effect='cards-stack']) ::slotted([data-war-before]),
  :host([effect='cards-stack']) .slide[data-war-before] {
    opacity: 0;
    transform: translateX(-30%);
  }
  :host([effect='coverflow']) .track {
    perspective: 900px;
  }
  :host([effect='coverflow']) ::slotted(*),
  :host([effect='coverflow']) .slide {
    transform: rotateY(calc(max(min(var(--war-d, 0), 1.5), -1.5) * -38deg))
      scale(calc(1 - min(abs(var(--war-d, 0)), 1.5) * 0.12));
  }
  :host([effect='scale']) ::slotted(*),
  :host([effect='scale']) .slide {
    transform: scale(calc(1 - min(abs(var(--war-d, 0)), 1) * 0.18));
  }
  :host([inactive='dim']) ::slotted(*),
  :host([inactive='dim']) .slide {
    opacity: calc(1 - min(abs(var(--war-d, 0)), 1) * 0.55);
  }
  :host([inactive='blur']) ::slotted(*),
  :host([inactive='blur']) .slide {
    filter: blur(calc(min(abs(var(--war-d, 0)), 1) * 3px));
  }
  :host([inactive='scale']) ::slotted(*),
  :host([inactive='scale']) .slide {
    transform: scale(calc(1 - min(abs(var(--war-d, 0)), 1) * 0.15));
  }
  .slide {
    display: block;
    overflow: hidden;
    border-radius: var(--war-carousel-slide-radius, var(--_radius));
  }
  .slide[data-text] {
    padding: 1rem;
    background: var(--_surface);
    border: 1px solid var(--_border);
  }
  .skeleton {
    display: flex;
    gap: var(--_gap);
  }
  .skeleton > span {
    flex: 0 0 var(--_slide, var(--_slide-initial, 100%));
    block-size: 8rem;
    aspect-ratio: var(--_ratio, var(--_ratio-initial, auto));
    border-radius: var(--_radius);
    background: linear-gradient(
        90deg,
        transparent,
        color-mix(in srgb, var(--_text) 12%, transparent),
        transparent
      )
      var(--_border);
    background-size: 200% 100%;
    animation: shimmer 1.2s linear infinite;
  }
  @keyframes shimmer {
    to {
      background-position: -200% 0;
    }
  }
  .arrow,
  .play {
    display: inline-grid;
    place-items: center;
    inline-size: max(var(--_arrow), var(--_target));
    block-size: max(var(--_arrow), var(--_target));
    padding: 0;
    flex: none;
    border-radius: var(--war-carousel-arrow-radius, 50%);
    color: var(--war-carousel-arrow-text, var(--_text));
    background: var(--war-carousel-arrow-bg, var(--_surface));
  }
  .arrow svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .arrow[data-dir='next'] svg {
    transform: scaleX(-1);
  }
  [dir='rtl'] .arrow[data-dir='prev'] svg {
    transform: scaleX(-1);
  }
  [dir='rtl'] .arrow[data-dir='next'] svg {
    transform: none;
  }
  .stage[data-vertical] .arrow[data-dir='prev'] svg,
  [dir='rtl'] .stage[data-vertical] .arrow[data-dir='prev'] svg {
    transform: rotate(90deg);
  }
  .stage[data-vertical] .arrow[data-dir='next'] svg,
  [dir='rtl'] .stage[data-vertical] .arrow[data-dir='next'] svg {
    transform: rotate(-90deg);
  }
  .root[data-arrows='overlay'] .stage .arrow {
    position: absolute;
    inset-block-start: 50%;
    translate: 0 -50%;
    z-index: 2;
  }
  .root[data-arrows='overlay'] .stage .arrow[data-dir='prev'] {
    inset-inline-start: 0.5rem;
  }
  .root[data-arrows='overlay'] .stage .arrow[data-dir='next'] {
    inset-inline-end: 0.5rem;
  }
  .root[data-arrows='overlay'] .stage[data-vertical] .arrow {
    inset-block-start: auto;
    inset-inline-start: 50%;
    translate: -50% 0;
  }
  .root[data-arrows='overlay'] .stage[data-vertical] .arrow[data-dir='prev'] {
    inset-block-start: 0.5rem;
  }
  .root[data-arrows='overlay'] .stage[data-vertical] .arrow[data-dir='next'] {
    inset-block-end: 0.5rem;
  }
  .root[data-variant='scrim'] .arrow {
    color: var(--war-carousel-caption-text, var(--_surface));
    background: var(
      --war-carousel-scrim,
      color-mix(in srgb, var(--_text) 70%, transparent)
    );
    border-color: transparent;
  }
  .root[data-variant='square'] .arrow {
    border-radius: var(--_radius);
  }
  .root[data-variant='plain'] .arrow {
    background: transparent;
    border-color: transparent;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
  .pill-group {
    display: inline-flex;
    gap: 0.25rem;
    padding: 0.25rem;
    border-radius: 999px;
    background: var(--_surface);
    border: 1px solid var(--_border);
  }
  .pages {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .pages button.dot {
    inline-size: max(var(--_dot), var(--_target));
    block-size: max(var(--_dot), var(--_target));
    padding: 0;
    display: inline-grid;
    place-items: center;
    background: transparent;
    border-color: transparent;
  }
  .pages button.dot::before {
    content: '';
    display: block;
    inline-size: var(--_dot);
    block-size: var(--_dot);
    border-radius: 50%;
    background: var(--war-carousel-dot-color, var(--_border));
    transition:
      inline-size 0.2s,
      background 0.2s;
  }
  .pages button.dot[aria-current='true']::before,
  .pages button.dot[aria-selected='true']::before {
    background: var(--war-carousel-dot-active, var(--_accent));
  }
  .pages[data-style='pill'] button.dot[aria-current='true']::before {
    inline-size: calc(var(--_dot) * 2.5);
    border-radius: 999px;
  }
  .pages[data-style='lines'] button.dot::before,
  .pages[data-style='bars'] button.dot::before {
    border-radius: 1px;
    inline-size: calc(var(--_dot) * 2);
    block-size: 0.2rem;
  }
  .pages[data-dynamic] button.dot[data-far='1']::before {
    transform: scale(0.7);
  }
  .pages[data-dynamic] button.dot[data-far='2']::before {
    transform: scale(0.45);
  }
  .pages button.num {
    min-inline-size: var(--_target);
  }
  .pages button[aria-current='true'].num,
  .pages button[aria-selected='true'].tab {
    background: var(--_accent);
    color: var(--war-color-on-primary, var(--_surface));
  }
  .pages button.tab {
    padding-inline: 0.75rem;
    border-radius: 999px;
  }
  .fraction {
    font-variant-numeric: tabular-nums;
  }
  .meter {
    inline-size: min(12rem, 60%);
    block-size: 0.25rem;
    border-radius: 999px;
    background: var(--_border);
    overflow: hidden;
  }
  .meter > span {
    display: block;
    block-size: 100%;
    inline-size: 100%;
    background: var(--_accent);
    transform-origin: left;
    transform: scaleX(var(--_progress, 0));
  }
  [dir='rtl'] .meter > span {
    transform-origin: right;
  }
  .story {
    display: flex;
    gap: 0.25rem;
    inline-size: min(20rem, 80%);
  }
  .story > button {
    flex: 1;
    min-block-size: var(--_target);
    padding: 0;
    background: transparent;
    border: 0;
    display: grid;
    align-items: center;
  }
  .story > button > span {
    display: block;
    block-size: 0.25rem;
    border-radius: 999px;
    background: var(--_border);
    overflow: hidden;
  }
  .story > button > span > i {
    display: block;
    block-size: 100%;
    background: var(--_accent);
    transform-origin: left;
    transform: scaleX(0);
  }
  [dir='rtl'] .story > button > span > i {
    transform-origin: right;
  }
  .story > button[data-state='done'] > span > i {
    transform: scaleX(1);
  }
  .story > button[data-state='active'] > span > i {
    animation: fill var(--_ap-ms, 5s) linear forwards;
    animation-play-state: var(--_ap-state, running);
  }
  @keyframes fill {
    to {
      transform: scaleX(1);
    }
  }
  .ap {
    display: block;
    inline-size: 100%;
    block-size: 0.2rem;
    background: var(--_border);
    overflow: hidden;
    border-radius: 999px;
  }
  .ap > i {
    display: block;
    block-size: 100%;
    background: var(--_accent);
    transform-origin: left;
    transform: scaleX(0);
    animation: fill var(--_ap-ms, 5s) linear forwards;
    animation-play-state: var(--_ap-state, running);
  }
  [dir='rtl'] .ap > i {
    transform-origin: right;
  }
  .ring {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    transform: rotate(-90deg);
  }
  .ring circle {
    fill: none;
    stroke-width: 3;
  }
  .ring circle:first-child {
    stroke: var(--_border);
  }
  .ring circle:last-child {
    stroke: var(--_accent);
    stroke-dasharray: 100;
    stroke-dashoffset: 100;
    animation: ringfill var(--_ap-ms, 5s) linear forwards;
    animation-play-state: var(--_ap-state, running);
  }
  @keyframes ringfill {
    to {
      stroke-dashoffset: 0;
    }
  }
  .scrub {
    inline-size: min(14rem, 70%);
    accent-color: var(--_accent);
  }
  .caption {
    min-block-size: 1.5rem;
    text-align: center;
  }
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
