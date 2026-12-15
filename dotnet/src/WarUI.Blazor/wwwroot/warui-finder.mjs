import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/search-box/features/finder.js
function n(n) {
	if (!n.findIn || !n.value) return t;
	let { current: r, total: i } = n.findState;
	return e`<div class="find" part="find">
    <span>${n.msg("searchBoxFindCount", {
		current: r,
		total: i
	})}</span>
    <button
      type="button"
      aria-label=${n.msg("searchBoxFindPrevious")}
      ?disabled=${!i}
      @click=${() => n.stepFind(-1)}
    >
      ↑
    </button>
    <button
      type="button"
      aria-label=${n.msg("searchBoxFindNext")}
      ?disabled=${!i}
      @click=${() => n.stepFind(1)}
    >
      ↓
    </button>
  </div>`;
}
export { n as render };
