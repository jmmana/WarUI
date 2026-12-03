import { css, html } from 'lit';
import { ms, type SpinnerContext } from './spinner-shared.js';

export const barsStyles = css`
  .bars {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
  }
  .bars i {
    display: block;
    inline-size: min(
      calc(var(--war-spinner-size) * var(--war-spinner-bar-width) / 100),
      calc(var(--war-spinner-size) / var(--war-spinner-count) * 0.9)
    );
    block-size: 100%;
    border-radius: var(--war-radius-full);
    background: currentColor;
    animation: war-spinner-bar var(--war-spinner-duration) ease-in-out infinite;
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .bars.radial .bar {
    position: absolute;
    inset: 0;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    transform: rotate(var(--war-spinner-angle));
  }
  .bars.radial i {
    inline-size: calc(var(--war-spinner-size) * var(--war-spinner-bar-width) / 100);
    block-size: 30%;
    transform-origin: 50% 100%;
    animation-name: war-spinner-bar-radial;
  }
  @keyframes war-spinner-bar {
    0%,
    100% {
      transform: scaleY(0.3);
    }
    50% {
      transform: scaleY(1);
    }
  }
  @keyframes war-spinner-bar-radial {
    0%,
    100% {
      transform: scaleY(0.4);
      opacity: 0.4;
    }
    50% {
      transform: scaleY(1);
      opacity: 1;
    }
  }
`;

/** Bars that rise and fall with a phase offset, in a row or around a centre. */
export function renderBars(ctx: SpinnerContext) {
  const count = ctx.barCount;
  return html`<div
    part="bars indicator"
    class=${`bars ${ctx.barLayout}`}
    style=${`--war-spinner-count: ${count}; --war-spinner-bar-width: ${ctx.barWidth}`}
    aria-hidden="true"
  >
    ${Array.from(
      { length: count },
      (_, index) =>
        html`<span
          class="bar"
          style=${`--war-spinner-angle: ${(360 / count) * index}deg`}
          ><i style=${`animation-delay: ${ms(-(count - 1 - index) * ctx.phaseDelay)}`}></i
        ></span>`,
    )}
  </div>`;
}
