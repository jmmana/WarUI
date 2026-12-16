import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-get-closest-option.mjs";
import { t as r } from "./warui-emit-dev-warning.mjs";
import { t as i } from "./warui-get-button-base.mjs";
import { t as a } from "./warui-set-base-styles.mjs";
import { t as o } from "./warui-parse-css-length.mjs";
import { n as s, r as c } from "./warui-resolve-breakpoint-series.mjs";
import { f as l } from "./warui-button-layout.mjs";
import { t as u } from "./warui-emit-breakpoint-key-warnings.mjs";
import { t as d } from "./warui-get-base-layout-value.mjs";
import { t as f } from "./warui-get-layout-value.mjs";
import { t as p } from "./warui-parse-button-size.mjs";
// packages/components/dist/components/button/features/size.js
var m = e`
  @layer war.components {
    [part='base'][data-size='xs'] {
      --_btn-size-height: 1.75rem;
      --_btn-size-padding-inline: 0.5rem;
      --_btn-size-font-size: 0.75rem;
      --_btn-size-icon-size: 0.875rem;
      --_btn-size-gap: 0.25rem;
    }

    [part='base'][data-size='sm'] {
      --_btn-size-height: 2rem;
      --_btn-size-padding-inline: 0.625rem;
      --_btn-size-font-size: 0.875rem;
      --_btn-size-icon-size: 1rem;
      --_btn-size-gap: 0.375rem;
    }

    [part='base'][data-size='lg'] {
      --_btn-size-height: 2.75rem;
      --_btn-size-padding-inline: 1rem;
      --_btn-size-font-size: 1.125rem;
      --_btn-size-icon-size: 1.25rem;
      --_btn-size-gap: 0.5rem;
    }

    [part='base'][data-size='xl'] {
      --_btn-size-height: 3.25rem;
      --_btn-size-padding-inline: 1.25rem;
      --_btn-size-font-size: 1.25rem;
      --_btn-size-icon-size: 1.5rem;
      --_btn-size-gap: 0.625rem;
    }
  }
`;
function h(e) {
	let t = e.size;
	if (typeof t == "string") {
		if (l.includes(t)) return;
		let i = n(t, l) ?? "md";
		e.size = "md", r(e, {
			code: "invalid-size",
			prop: "size",
			value: t,
			suggestion: i,
			message: `unknown size "${t}", falling back to "md". Did you mean "${i}"?`
		});
	} else if (s(t)) for (let [n, i] of Object.entries(t)) i !== void 0 && o(i).isNegative && r(e, {
		code: "negative-size-value",
		prop: `size.${n}`,
		value: String(i),
		suggestion: "positive CSS length",
		message: `negative value "${String(i)}" for size.${n} is invalid and will be ignored.`
	}, `neg-size:${n}:${String(i)}`);
	else c(t) ? u(e, "size", t) : t !== void 0 && (e.size = "md", r(e, {
		code: "invalid-size",
		prop: "size",
		value: JSON.stringify(t) ?? "",
		suggestion: "md",
		message: `invalid size value "${JSON.stringify(t) ?? ""}", falling back to "md".`
	}));
}
function g(e) {
	let t = i(e)?.getAttribute("data-size") ?? "md";
	if (e.size !== void 0 || e.getAttribute("size") === t) return;
	let n = e.constructor.getPropertyOptions("size"), { converter: r } = n;
	n.converter = { fromAttribute: () => void 0 };
	try {
		e.setAttribute("size", t);
	} finally {
		n.converter = r;
	}
}
function _(e) {
	return {
		willUpdate(t) {
			t.has("size") && h(e);
		},
		updated() {
			let n = d(e, f(e, "size"), "md", p), r = i(e), s = typeof n == "string" ? void 0 : n;
			t(r, "data-size", s ? "md" : n), t(r, "data-custom-size", !!s);
			let c = (e) => o(e).value;
			a(e, "size", {
				"--war-button-height": c(s?.height),
				"--war-button-padding-inline": c(s?.paddingInline),
				"--war-button-font-size": c(s?.fontSize),
				"--war-button-icon-size": c(s?.iconSize),
				"--war-button-gap": c(s?.gap)
			}), g(e);
		}
	};
}
export { h as applySizeFallback, _ as createController, m as styles, g as syncSizeAttribute };
