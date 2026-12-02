import { css, html } from 'lit';
import type { SpinnerContext } from './spinner-shared.js';

export const orbitStyles = css`
  .orbits {
    position: relative;
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
    aspect-ratio: 1;
    flex: none;
    --war-spinner-satellite: calc(var(--war-spinner-size) / 8);
  }
  .orbits .orbit {
    position: absolute;
    inset: var(--war-spinner-inset);
    border: calc(var(--war-border-width) * 2) solid transparent;
    border-block-start-color: currentColor;
    border-radius: var(--war-radius-full);
    animation: war-spinner-spin-plain var(--war-spinner-orbit-duration) linear
      infinite;
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .orbits .orbit.reverse {
    animation-direction: reverse;
  }
  .orbits .orbit.still {
    animation: none;
  }
  .orbits .orbit::before {
    content: '';
    position: absolute;
    inset-block-start: calc(var(--war-spinner-satellite) / -2 - var(--war-border-width));
    inset-inline-start: calc(50% - var(--war-spinner-satellite) / 2);
    inline-size: var(--war-spinner-satellite);
    block-size: var(--war-spinner-satellite);
    border-radius: var(--war-radius-full);
    background: currentColor;
  }
  @keyframes war-spinner-spin-plain {
    to {
      transform: rotate(1turn);
    }
  }
`;

/** Two or three concentric orbits, each with its own signed speed (turns per second). */
export function renderOrbit(ctx: SpinnerContext) {
  const step = 36 / ctx.orbits;
  return html`<div part="orbit indicator" class="orbits" aria-hidden="true">
    ${Array.from({ length: ctx.orbits }, (_, index) => {
      const speed = ctx.orbitSpeeds[index] ?? 0;
      const classes = [
        'orbit',
        speed === 0 ? 'still' : '',
        speed < 0 ? 'reverse' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const duration = speed === 0 ? 0 : 1 / Math.abs(speed);
      return html`<span
        class=${classes}
        data-speed=${speed}
        style=${`--war-spinner-inset: ${index * step}%; --war-spinner-orbit-duration: ${duration}s`}
      ></span>`;
    })}
  </div>`;
}
