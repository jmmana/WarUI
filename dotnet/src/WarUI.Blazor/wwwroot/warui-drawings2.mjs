import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-lit-html.mjs";
import { s as n } from "./warui-spinner-shared.mjs";
// packages/components/dist/components/spinner/bars.js
var r = e`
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
function i(e) {
	let r = e.barCount;
	return t`<div
    part="bars indicator"
    class=${`bars ${e.barLayout}`}
    style=${`--war-spinner-count: ${r}; --war-spinner-bar-width: ${e.barWidth}`}
    aria-hidden="true"
  >
    ${Array.from({ length: r }, (i, a) => t`<span
          class="bar"
          style=${`--war-spinner-angle: ${360 / r * a}deg`}
          ><i style=${`animation-delay: ${n(-(r - 1 - a) * e.phaseDelay)}`}></i
        ></span>`)}
  </div>`;
}
// packages/components/dist/components/spinner/dots.js
var a = e`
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
function o(e) {
	let n = e.dotCount;
	return t`<div
    part="dots indicator"
    class=${`dots ${e.dotMotion}`}
    style=${`--war-spinner-count: ${n}`}
    aria-hidden="true"
  >
    ${Array.from({ length: n }, (e, r) => t`<span
          class="dot"
          style=${`--war-spinner-index: ${r}; --war-spinner-angle: ${360 / n * r}deg`}
          ><i></i
        ></span>`)}
  </div>`;
}
// packages/components/dist/components/spinner/image.js
var s = e`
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
function c(e) {
	let n = e.reveal === void 0 ? "" : `clip-path: inset(${(1 - e.reveal) * 100}% 0 0 0)`;
	return t`<span
    part="image indicator"
    class=${`image ${e.imageMotion}`}
    style=${n}
    aria-hidden="true"
  >
    <img
      src=${e.imageSrc}
      alt=""
      decoding="async"
      @error=${e.onImageError}
    />
  </span>`;
}
// packages/components/dist/components/spinner/orbit.js
var l = e`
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
function u(e) {
	let n = 36 / e.orbits;
	return t`<div part="orbit indicator" class="orbits" aria-hidden="true">
    ${Array.from({ length: e.orbits }, (r, i) => {
		let a = e.orbitSpeeds[i] ?? 0, o = [
			"orbit",
			a === 0 ? "still" : "",
			a < 0 ? "reverse" : ""
		].filter(Boolean).join(" "), s = a === 0 ? 0 : 1 / Math.abs(a);
		return t`<span
        class=${o}
        data-speed=${a}
        style=${`--war-spinner-inset: ${i * n}%; --war-spinner-orbit-duration: ${s}s`}
      ></span>`;
	})}
  </div>`;
}
// packages/components/dist/components/spinner/pulse.js
var d = e`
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
function f(e) {
	let r = e.rippleCount * e.interval;
	return t`<div
    part="pulse indicator"
    class="pulse"
    style=${`--war-spinner-ripple-duration: ${n(r)}`}
    aria-hidden="true"
  >
    <span class="core"></span>
    ${Array.from({ length: e.rippleCount }, (r, i) => t`<i
          class="ripple"
          style=${`animation-delay: ${n(i * e.interval)}`}
        ></i>`)}
  </div>`;
}
// packages/components/dist/components/spinner/features/drawings.js
var p = e`
  ${a}
  ${r}
  ${d}
  ${l}
  ${s}
`;
function m(e, t, n) {
	switch (t) {
		case "image": return c(n);
		case "dots": return o(n);
		case "bars": return i(n);
		case "pulse": return f(n);
		default: return u(n);
	}
}
export { m as render, p as styles };
