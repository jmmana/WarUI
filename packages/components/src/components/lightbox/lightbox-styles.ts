import { css } from 'lit';

import { lightboxStylesMore } from './lightbox-styles-more.js';

const lightboxStylesFirst = css`
  :host {
    display: contents;
    --_surface: var(
      --war-lightbox-surface,
      var(--war-color-surface, var(--_theme-surface))
    );
    --_text: var(
      --war-lightbox-text,
      var(--war-color-on-surface, var(--_theme-on-surface))
    );
    --_border: var(--war-color-border, var(--_theme-border));
    --_accent: var(
      --war-lightbox-accent,
      var(--war-color-primary, var(--_theme-primary))
    );
    --_radius: var(--war-lightbox-radius, var(--war-radius-md, 0.375rem));
    --_gap: var(--war-lightbox-gap, 0.5rem);
    --_ms: var(--war-lightbox-duration, 200ms);
  }
  dialog {
    padding: 0;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    inline-size: var(--war-lightbox-width, min(60rem, 94vw));
    block-size: var(--war-lightbox-height, min(44rem, 90vh));
    max-inline-size: 100vw;
    max-block-size: 100vh;
    overflow: hidden;
    font-size: calc(
      var(--war-font-size-md, 1rem) * var(--war-lightbox-font-scale, 1)
    );
    line-height: var(--war-lightbox-line-height, 1.4);
    font-variant-numeric: tabular-nums;
  }
  dialog:not([open]) {
    display: none;
  }
  dialog[data-mode='dock'] {
    position: fixed;
    inset: auto 1rem 1rem auto;
    margin: 0;
    inline-size: var(--war-lightbox-width, min(24rem, 92vw));
    block-size: var(--war-lightbox-height, min(20rem, 60vh));
  }
  dialog::backdrop {
    background: var(--war-lightbox-backdrop, var(--_text));
    opacity: var(--war-lightbox-backdrop-opacity, 0.75);
  }
  dialog[data-transition='fade'][open] {
    animation: fade var(--_ms) ease;
  }
  dialog[data-transition='zoom'][open] {
    animation: grow var(--_ms) ease;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes grow {
    from {
      opacity: 0;
      transform: translate(var(--from-x, 0), var(--from-y, 0))
        scale(var(--from-scale, 0.7));
    }
  }
  @keyframes slide {
    from {
      transform: translateX(var(--slide-from, 2rem));
      opacity: 0;
    }
  }
  .frame {
    position: relative;
    display: grid;
    grid-template-rows: auto 1fr auto;
    block-size: 100%;
    padding: var(--war-lightbox-padding, 0);
    box-sizing: border-box;
  }
  .ambient {
    position: absolute;
    inset: -2rem;
    background-size: cover;
    background-position: center;
    filter: blur(var(--war-lightbox-ambient-blur, 40px));
    opacity: 0.55;
    pointer-events: none;
  }
  .bar,
  .foot {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
    padding: var(--_gap);
    z-index: 3;
  }
  .bar .spacer {
    flex: 1;
  }
  dialog[data-autohide] .bar {
    opacity: 0;
    transition: opacity var(--_ms);
  }
  dialog[data-autohide]:hover .bar,
  dialog[data-autohide] .bar:focus-within {
    opacity: 1;
  }
  .main {
    position: relative;
    display: flex;
    min-block-size: 0;
    min-inline-size: 0;
  }
  .stage {
    position: relative;
    flex: 1;
    display: grid;
    place-items: center;
    overflow: hidden;
    min-inline-size: 0;
    touch-action: none;
  }
  .slide {
    grid-area: 1 / 1;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
  }
  .slide[data-transition='fade'] {
    animation: fade var(--_ms) ease;
  }
  .slide[data-transition='slide'] {
    animation: slide var(--_ms) ease;
  }
  .view {
    position: relative;
    display: grid;
    place-items: center;
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    transform-origin: center;
  }
  .view[data-animate] {
    transition: transform var(--_ms) var(--war-lightbox-easing, ease);
  }
  .media {
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: 100%;
    block-size: 100%;
    object-fit: var(--war-lightbox-fit, contain);
    min-block-size: 0;
  }
  .zoomable .media {
    cursor: zoom-in;
  }
  audio.media {
    block-size: auto;
    inline-size: min(100%, 24rem);
  }
  iframe {
    border: 0;
    inline-size: min(100%, 48rem);
    max-block-size: 100%;
    aspect-ratio: var(--ratio, 16 / 9);
    background: var(--_surface);
  }
  .page,
  .html,
  .fallback {
    padding: 1rem;
    overflow: auto;
    max-block-size: 100%;
    box-sizing: border-box;
    white-space: pre-wrap;
  }
  .html {
    white-space: normal;
  }
  .panorama {
    inline-size: 100%;
    block-size: 100%;
    background-repeat: repeat-x;
    background-size: auto 100%;
    cursor: ew-resize;
  }
  .compare {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
  }
  .compare img {
    position: absolute;
    inset: 0;
  }
  .compare input {
    position: absolute;
    inset-inline: 1rem;
    inset-block-end: 0.5rem;
    inline-size: calc(100% - 2rem);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--_gap);
    inline-size: 100%;
    block-size: 100%;
  }
  .hotspot {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
  }
  .nav {
    position: absolute;
    inset-block-start: 50%;
    transform: translateY(-50%);
    z-index: 2;
    font-size: 1.5em;
  }
  .previous {
    inset-inline-start: var(--_gap);
  }
  .next {
    inset-inline-end: var(--_gap);
  }
`;

export const lightboxStyles = css`${lightboxStylesFirst}${lightboxStylesMore}`;
