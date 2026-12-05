import { css, html } from 'lit';
import type { SpinnerContext } from './spinner-shared.js';

export const imageStyles = css`
  .image {
    display: block;
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
    transition: clip-path var(--war-spinner-transition, var(--war-duration-slow))
      ease-out;
  }
  .image img {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
    animation-duration: var(--war-spinner-duration);
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .image.fade img {
    animation-name: war-spinner-fade;
  }
  .image.scale img {
    animation-name: war-spinner-scale;
  }
  .image.turn img {
    animation-name: war-spinner-spin-image;
    animation-timing-function: linear;
    animation-direction: var(--war-spinner-direction, normal);
    animation-delay: var(--war-spinner-delay, 0ms);
  }
  @keyframes war-spinner-fade {
    0%,
    100% {
      opacity: 0.3;
    }
    50% {
      opacity: 1;
    }
  }
  @keyframes war-spinner-scale {
    0%,
    100% {
      transform: scale(0.85);
    }
    50% {
      transform: scale(1);
    }
  }
  @keyframes war-spinner-spin-image {
    to {
      transform: rotate(1turn);
    }
  }
`;

/** Image or logo scaled into the spinner box, optionally revealed with the value. */
export function renderImage(ctx: SpinnerContext) {
  const clip =
    ctx.reveal === undefined
      ? ''
      : `clip-path: inset(${(1 - ctx.reveal) * 100}% 0 0 0)`;
  return html`<span
    part="image indicator"
    class=${`image ${ctx.imageMotion}`}
    style=${clip}
    aria-hidden="true"
  >
    <img
      src=${ctx.imageSrc}
      alt=""
      decoding="async"
      @error=${ctx.onImageError}
    />
  </span>`;
}
