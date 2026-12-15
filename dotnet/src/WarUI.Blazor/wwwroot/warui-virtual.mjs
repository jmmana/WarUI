import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-cssom-style.mjs";
// packages/components/dist/components/dropdown/features/virtual.js
var r = e`
  [part='viewport'] {
    overflow: auto;
    max-block-size: var(--_viewport, none);
  }
`;
function i(e, r, i) {
	let a = e.maxHeight || 240, o = Math.max(0, Math.floor(e.scrolled / e.itemHeight) - 3), s = o + Math.ceil(a / e.itemHeight) + 6;
	return t`<div
    part="viewport"
    style=${n({ "--_viewport": `${a}px` })}
    @scroll=${e.onScroll}
  >
    <div
      style=${n({
		"block-size": `${r.length * e.itemHeight}px`,
		position: "relative"
	})}
    >
      <div
        style=${n({
		position: "absolute",
		"inset-inline": "0",
		top: `${o * e.itemHeight}px`
	})}
      >
        ${e.list(r.slice(o, s), i, o, r.length)}
      </div>
    </div>
  </div>`;
}
function a(e, t) {
	let n = e.visibleItems().findIndex((e) => e.id === t), r = e.renderRoot.querySelector("[part=\"viewport\"]");
	if (!r) return;
	let i = n * e.itemHeight;
	i < r.scrollTop ? r.scrollTop = i : i + e.itemHeight > r.scrollTop + r.clientHeight && (r.scrollTop = i + e.itemHeight - r.clientHeight), e.scrolled = r.scrollTop;
}
export { i as render, a as scrollTo, r as styles };
