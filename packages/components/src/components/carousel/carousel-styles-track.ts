import { css } from 'lit';

/** Styles (track) for WarCarousel. */
export const CAROUSEL_TRACK_STYLES = css`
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
`;
