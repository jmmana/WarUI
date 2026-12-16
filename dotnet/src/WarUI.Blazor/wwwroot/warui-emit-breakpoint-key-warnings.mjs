import { t as e } from "./warui-is-plain-object.mjs";
import { t } from "./warui-button-layout.mjs";
import { t as n } from "./warui-emit-dev-warning.mjs";
// packages/components/dist/functions/layout/get-unknown-breakpoint-keys.js
function r(n) {
	return e(n) ? Object.keys(n).filter((e) => !t.has(e)) : [];
}
// packages/components/dist/functions/layout/emit-breakpoint-key-warnings.js
function i(e, t, i) {
	for (let a of r(i)) n(e, {
		code: "invalid-breakpoint-key",
		prop: t,
		value: a,
		suggestion: "base | sm | md | lg | xl",
		message: t === "size" ? `unknown breakpoint key "${a}" in size map; expected base, sm, md, lg, or xl.` : `unknown breakpoint key "${a}" in ${t} map.`
	}, `bp:${t}:${a}`);
}
export { i as t };
