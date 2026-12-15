import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-box/features/suggestions.js
var n = /* @__PURE__ */ new WeakMap(), r = (e) => e.text;
function i(e) {
	let t = r(e);
	return t && e.inlineHint.startsWith(t) ? e.inlineHint.slice(t.length) : "";
}
function a(e) {
	i(e) && e.setValue(e.inlineHint, { emit: !0 });
}
async function o(e, t) {
	if (!e.suggestionProvider) return;
	n.get(e)?.abort();
	let r = new AbortController();
	n.set(e, r);
	try {
		let n = await e.suggestionProvider(t, r.signal);
		r.signal.aborted || (e.suggestions = n);
	} catch {
		r.signal.aborted || (e.suggestions = []);
	}
}
function s(e) {
	n.get(e)?.abort();
}
function c(n, a, o) {
	if (a === "list") return n.suggestions ? e`<datalist id=${`${o}-list`}>
          ${n.suggestions.map((t) => e`<option value=${t}></option>`)}
        </datalist>` : t;
	let s = i(n);
	return s ? e`<div class="note" part="inline-hint" aria-hidden="true">
        ${r(n)}<b>${s}</b> ⇥
      </div>` : t;
}
export { a as accept, c as render, i as rest, s as stop, o as suggest };
