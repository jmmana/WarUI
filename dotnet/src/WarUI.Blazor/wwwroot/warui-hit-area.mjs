import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-emit-dev-warning.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-is-button-development.mjs";
import { t as a } from "./warui-apply-enum-fallback.mjs";
import { t as o } from "./warui-set-base-styles.mjs";
import { o as s } from "./warui-button-layout.mjs";
import { t as c } from "./warui-parse-length-approx-px.mjs";
import { t as l } from "./warui-get-layout-value.mjs";
import { t as u } from "./warui-parse-css-length.mjs";
// packages/components/dist/functions/layout/resolve-hit-area-length.js
function d(e) {
	if (e == null || e === "none" || e === "") return;
	if (e === "aa") return "24px";
	if (e === "aaa") return "44px";
	let t = u(e);
	if (!t.isNegative && t.value && t.value !== "0px") return t.value;
}
// packages/components/dist/components/button/features/hit-area.js
var f = e`
  @layer war.components {
    [part='base'][data-hit-area='always']::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);
      min-inline-size: max(100%, var(--_btn-hit-area, 0px));
      min-block-size: max(100%, var(--_btn-hit-area, 0px));
      border-radius: inherit;
      background: transparent;
      pointer-events: auto;
    }

    @media (pointer: coarse) {
      [part='base'][data-hit-area='coarse']::after {
        content: '';
        position: absolute;
        inset-block-start: 50%;
        inset-inline-start: 50%;
        transform: translate(-50%, -50%);
        min-inline-size: max(100%, var(--_btn-hit-area, 0px));
        min-block-size: max(100%, var(--_btn-hit-area, 0px));
        border-radius: inherit;
        background: transparent;
        pointer-events: auto;
      }
    }

    :host([data-pointer='coarse']) [part='base'][data-hit-area='coarse']::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);
      min-inline-size: max(100%, var(--_btn-hit-area, 0px));
      min-block-size: max(100%, var(--_btn-hit-area, 0px));
      border-radius: inherit;
      background: transparent;
      pointer-events: auto;
    }
  }
`;
function p(e, t) {
	let r = e.parentElement;
	if (!i(e) || !e.isConnected || !r) return;
	let a = (e, t) => {
		let n = e.getBoundingClientRect();
		return {
			empty: n.width === 0 && n.height === 0,
			width: Math.max(n.width, t),
			height: Math.max(n.height, t),
			x: n.left + n.width / 2,
			y: n.top + n.height / 2
		};
	}, o = a(e, t);
	if (!o.empty) for (let i of r.children) {
		if (i === e || i.localName !== "war-button") continue;
		let r = a(i, c(d(i.hitArea)) ?? 0);
		if (!(r.empty || Math.abs(o.x - r.x) >= (o.width + r.width) / 2 - .5 || Math.abs(o.y - r.y) >= (o.height + r.height) / 2 - .5)) {
			n(e, {
				code: "hit-area-overlap",
				prop: "hitArea",
				value: String(e.hitArea),
				suggestion: "increase spacing between adjacent buttons",
				message: "extended hit-area overlaps an adjacent war-button; add gap or reduce hit-area."
			}, `hit-overlap:${t}`);
			return;
		}
	}
}
function m(e) {
	return {
		willUpdate(t) {
			e.hitAreaPointer !== void 0 && a(e, t, "hitAreaPointer", s, "always");
		},
		updated() {
			let n = d(l(e, "hitArea"));
			t(r(e), "data-hit-area", n ? `${l(e, "hitAreaPointer") ?? "always"}` : void 0), o(e, "hitArea", { "--_btn-hit-area": n });
			let i = c(n);
			i && i > 0 && p(e, i);
		}
	};
}
export { m as createController, p as emitHitAreaOverlapWarning, f as styles };
