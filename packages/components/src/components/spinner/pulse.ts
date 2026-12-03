import { css, html } from 'lit';
import { ms, type SpinnerContext } from './spinner-shared.js';

export const pulseStyles = css`
  .pulse {
    position: relative;
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
  }
  .pulse .core {
    position: absolute;
    inset: 35%;
    border-radius: var(--war-radius-full);
    background: currentColor;
  }
  .pulse .ripple {
    position: absolute;
    inset: 0;
    border: calc(var(--war-border-width) * 2) solid currentColor;
    border-radius: var(--war-radius-full);
    opacity: 0;
    animation: war-spinner-ripple var(--war-spinner-ripple-duration)
      ease-out infinite;
    animation-play-state: var(--war-spinner-play-state, running);
  }
  @keyframes war-spinner-ripple {
    0% {
      opacity: 0.8;
      transform: scale(0.3);
    }
    100% {
      opacity: 0;
      transform: scale(1);
    }
  }
`;

/**
 * Concentric ripples. Ripple `n` starts `n * interval` after the first and
 * each one runs for `rippleCount * interval`, so the cycle repeats at a
 * fixed rhythm and the last ripple always fades to nothing.
 */
export function renderPulse(ctx: SpinnerContext) {
  const duration = ctx.rippleCount * ctx.interval;
  return html`<div
    part="pulse indicator"
    class="pulse"
    style=${`--war-spinner-ripple-duration: ${ms(duration)}`}
    aria-hidden="true"
  >
    <span class="core"></span>
    ${Array.from(
      { length: ctx.rippleCount },
      (_, index) =>
        html`<i
          class="ripple"
          style=${`animation-delay: ${ms(index * ctx.interval)}`}
        ></i>`,
    )}
  </div>`;
}
