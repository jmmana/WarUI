import { css } from 'lit';

/** artwork motion rules of the spinner component. */
export const SPINNER_ARTWORK_MOTION_STYLES = css`
  .artwork {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
    overflow: hidden;
    animation-duration: var(--war-spinner-duration);
    animation-iteration-count: infinite;
    animation-timing-function: linear;
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .artwork[hidden] {
    display: none;
  }
  .artwork ::slotted(*) {
    max-inline-size: 100%;
    max-block-size: 100%;
  }
  .artwork ::slotted(svg) {
    inline-size: 100%;
    block-size: 100%;
  }
  .artwork.rotate {
    animation-name: war-spinner-spin-plain;
    animation-direction: var(--war-spinner-direction, normal);
    animation-delay: var(--war-spinner-delay, 0ms);
  }
  .artwork.pulse {
    animation-name: war-spinner-artwork-pulse;
    animation-timing-function: ease-in-out;
  }
  .artwork.bounce {
    animation-name: war-spinner-artwork-bounce;
    animation-timing-function: ease-in-out;
  }
  @keyframes war-spinner-artwork-pulse {
    0%,
    100% {
      opacity: 0.4;
      transform: scale(0.85);
    }
    50% {
      opacity: 1;
      transform: scale(1);
    }
  }
  @keyframes war-spinner-artwork-bounce {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(calc(var(--war-spinner-size) / -4));
    }
  }
  @keyframes war-spinner-spin-plain {
    to {
      transform: rotate(1turn);
    }
  }
  :host([outcome='success']) {
    --war-spinner-variant-color: var(--war-color-success);
  }
  :host([outcome='error']) {
    --war-spinner-variant-color: var(--war-color-danger);
  }
`;
