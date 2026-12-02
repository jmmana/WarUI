import { css, html } from 'lit';
import type { SpinnerContext } from './spinner-shared.js';

export const dotsStyles = css`
  .dots {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
    --war-spinner-dot: min(
      calc(var(--war-spinner-size) / 4),
      calc(var(--war-spinner-size) / (var(--war-spinner-count) * 1.6))
    );
  }
  .dots .dot {
    display: flex;
    justify-content: center;
  }
  .dots i {
    display: block;
    inline-size: var(--war-spinner-dot);
    block-size: var(--war-spinner-dot);
    border-radius: var(--war-radius-full);
    background: currentColor;
    animation-duration: var(--war-spinner-duration);
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;
    animation-delay: calc(
      var(--war-spinner-duration) *
        (var(--war-spinner-index) / var(--war-spinner-count) - 1)
    );
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .dots.bounce i {
    animation-name: war-spinner-bounce;
  }
  .dots.pulse i {
    animation-name: war-spinner-dot-pulse;
  }
  .dots.orbit .dot {
    position: absolute;
    inset: 0;
    align-items: flex-start;
    transform: rotate(var(--war-spinner-angle));
  }
  .dots.orbit i {
    animation-name: war-spinner-dot-pulse;
  }
  @keyframes war-spinner-bounce {
    0%,
    80%,
    100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(calc(var(--war-spinner-size) / -3));
    }
  }
  @keyframes war-spinner-dot-pulse {
    0%,
    80%,
    100% {
      opacity: 0.25;
      transform: scale(0.6);
    }
    40% {
      opacity: 1;
      transform: scale(1);
    }
  }
`;

/** Dots that bounce, pulse or orbit in sequence, evenly spaced. */
export function renderDots(ctx: SpinnerContext) {
  const count = ctx.dotCount;
  return html`<div
    part="dots indicator"
    class=${`dots ${ctx.dotMotion}`}
    style=${`--war-spinner-count: ${count}`}
    aria-hidden="true"
  >
    ${Array.from(
      { length: count },
      (_, index) =>
        html`<span
          class="dot"
          style=${`--war-spinner-index: ${index}; --war-spinner-angle: ${(360 / count) * index}deg`}
          ><i></i
        ></span>`,
    )}
  </div>`;
}
