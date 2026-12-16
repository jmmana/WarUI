import { r as e } from "./warui-lit.mjs";
import { a as t, s as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/progress-bar/features/shape.js
var r = e`
  .cells {
    display: flex;
    gap: var(--war-space-xs);
    background: none;
  }
  .cell {
    flex: 1;
    min-inline-size: 0;
    background: var(--war-progress-bar-track, var(--war-color-border-subtle));
    border-radius: var(--war-radius-sm);
  }
  .cell[data-filled] {
    background: var(--war-progress-bar-fill, var(--war-color-primary));
  }
  svg {
    display: block;
    inline-size: var(--war-progress-bar-circle-size, 6rem);
    max-inline-size: 100%;
    fill: none;
    stroke-linecap: round;
  }
  .arc-track {
    stroke: var(--war-progress-bar-track, var(--war-color-border-subtle));
  }
  .arc {
    stroke: var(--war-progress-bar-fill, var(--war-color-primary));
    transition: stroke-dasharray var(--war-progress-bar-duration, 180ms);
  }
  svg[data-indeterminate] {
    animation: spin 1.4s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @media (forced-colors: active) {
    .cell {
      border: 1px solid CanvasText;
    }
    .cell[data-filled] {
      background: Highlight;
      forced-color-adjust: none;
    }
    .arc {
      stroke: Highlight;
    }
  }
`;
function i(e) {
	let r = e, i = e.shape === "semicircle", a = i ? Math.PI * 42 : 2 * Math.PI * 42, o = a * (e.indeterminate ? .25 : r.range.ratio), s = i ? "M 8 50 A 42 42 0 0 1 92 50" : "M 50 8 A 42 42 0 1 1 49.99 8";
	return t`<svg
    viewBox=${i ? "0 0 100 56" : "0 0 100 100"}
    aria-hidden="true"
    ?data-indeterminate=${e.indeterminate && !i}
  >
    ${n`<path class="arc-track" d=${s} stroke-width="8"></path>
    <path class="arc" part="fill" d=${s} stroke-width="8"
      stroke-dasharray=${`${o} ${a}`}></path>`}
  </svg>`;
}
function a(e) {
	let { ratio: n } = e.range, r = Math.min(200, Math.max(1, Math.trunc(e.blocks) || 10));
	return Array.from({ length: r }, (i, a) => t`<span
        class="cell"
        ?data-filled=${!e.indeterminate && (a + 1) / r <= n}
      ></span>`);
}
export { i as arc, a as cells, r as styles };
