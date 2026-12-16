import { t as e } from "./warui-emit-dev-warning.mjs";
// packages/components/dist/functions/dom/emit-modifier-variant-warning.js
function t(t, n, r, i, a) {
	(n.has(r) || n.has("variant") || n.has("appearance")) && t[r] && t.resolvedVariant === i && e(t, {
		code: `${r}-with-${i}`,
		prop: r,
		value: i,
		suggestion: a.split("\"")[0] ?? "",
		message: `${r} cannot be combined with variant="${i}" and will be ignored; use variant="${a}".`
	});
}
export { t };
