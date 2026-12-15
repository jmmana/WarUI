import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-cssom-style.mjs";
// packages/components/dist/components/dropdown/features/remote.js
var r = e`
  [part='viewport'] {
    overflow: auto;
    max-block-size: var(--_viewport, none);
  }
`, i = /* @__PURE__ */ new WeakMap(), a = (e) => {
	let t = i.get(e);
	return t || i.set(e, t = {
		results: /* @__PURE__ */ new Map(),
		fetching: !1,
		noMore: !1,
		opened: !1
	}), t;
};
function o(e) {
	let t = i.get(e);
	t && (clearTimeout(t.timer), t.request?.abort());
}
function s(e) {
	i.get(e)?.results.clear();
}
function c(e) {
	a(e).noMore = !1;
}
function l(e) {
	let t = a(e);
	e.open ? t.opened || (t.opened = !0, e.loadItems && !e.loaded_ && d(e, "")) : t.opened = !1;
}
function u(e, t) {
	let n = a(e);
	n.noMore = !1, clearTimeout(n.timer), e.loadItems && (n.timer = setTimeout(() => void d(e, t), e.debounce));
}
async function d(e, t) {
	if (!e.loadItems || t.length < e.minChars) return;
	let n = a(e), r = e.cache ? n.results.get(t) : void 0;
	if (n.request?.abort(), r) {
		e.loaded_ = r, e.loading = !1;
		return;
	}
	let i = n.request = new AbortController();
	e.loading = !0, e.error = "";
	try {
		let r = await e.loadItems(t, i.signal);
		if (i.signal.aborted) return;
		n.results.set(t, r), e.loaded_ = r;
	} catch (t) {
		if (i.signal.aborted) return;
		e.error = e.text("popoverError"), e.fire("error", { error: String(t) });
	}
	e.loading = !1;
}
async function f(e) {
	a(e).results.delete(e.query), await d(e, e.query);
}
async function p(e, t) {
	let n = a(e);
	if (!(!e.loadMore || n.fetching || n.noMore || t.scrollTop + t.clientHeight < t.scrollHeight - e.itemHeight)) {
		n.fetching = !0;
		try {
			let t = await e.loadMore(e.source.length);
			t.length || (n.noMore = !0), e.loaded_ = [...e.source, ...t];
		} finally {
			n.fetching = !1;
		}
	}
}
function m(e, r, i, a) {
	return t`<div
    part="viewport"
    style=${n({ "--_viewport": `${e.maxHeight || 200}px` })}
    @scroll=${e.onScroll}
  >
    ${e.list(r, i, 0, a)}
  </div>`;
}
export { s as clear, d as fetch, p as more, f as refresh, o as release, m as render, c as reopen, u as schedule, r as styles, l as sync };
