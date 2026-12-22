/** Docked mode and the auto-hiding top bar: styles only. */
import { css } from 'lit';

export const styles = css`
  dialog[data-mode='dock'] {
    position: fixed;
    inset: auto 1rem 1rem auto;
    margin: 0;
    inline-size: var(--war-lightbox-width, min(24rem, 92vw));
    block-size: var(--war-lightbox-height, min(20rem, 60vh));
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
`;
