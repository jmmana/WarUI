// packages/components/dist/components/tabs/tabs-persistence.js
function e(e) {
	if (e.persistKey) try {
		return e.storage ?? e.ownerDocument.defaultView?.localStorage;
	} catch {
		return;
	}
}
function t(e, t) {
	try {
		let n = e.store()?.getItem(t);
		return n ? JSON.parse(n) : void 0;
	} catch {
		return;
	}
}
function n(e, t, n) {
	try {
		e.store()?.setItem(t, JSON.stringify(n));
	} catch (t) {
		e.report("storage", t);
	}
}
function r(e) {
	let t = e.readJson(e.persistKey);
	if (!t) return;
	let n = e.clock?.() ?? Date.now();
	if (!(e.persistTtl && n - t.at > e.persistTtl)) return e.find(t.value) ? t.value : void 0;
}
function i(e, t) {
	e.writeJson(e.persistKey, {
		value: t,
		at: e.clock?.() ?? Date.now()
	});
}
function a(e) {
	for (let t of [
		"",
		":layout",
		":fields"
	]) e.store()?.removeItem(e.persistKey + t);
}
function o(e) {
	(e.pattern === "workspace" || e.tabs().some((e) => e.pinned)) && e.writeJson(`${e.persistKey}:layout`, e.items);
}
function s(e) {
	let t = e.readJson(`${e.persistKey}:layout`);
	Array.isArray(t) && (e.items = t);
}
function c(e) {
	let t = e.ownerDocument.defaultView?.location;
	if (!t) return;
	if (e.hashTarget && t.hash) {
		e.openTarget(t.hash.slice(1));
		return;
	}
	if (!e.syncUrl) return;
	let n;
	n = e.syncUrl === "query" ? new URLSearchParams(t.search).get(e.urlParam) : e.syncUrl === "hash" ? new URLSearchParams(t.hash.slice(1)).get(e.urlParam) : t.pathname.split("/").pop();
	let r = n ? e.find(n) : void 0;
	r && !r.disabled && r.value !== e.current() && e.commit(e.detail(r.value, e.current(), "url"));
}
function l(e, t) {
	let n = e.ownerDocument.defaultView;
	if (!e.syncUrl || !n) return;
	let r = new URL(n.location.href);
	if (e.syncUrl === "query" ? r.searchParams.set(e.urlParam, t) : e.syncUrl === "hash" ? r.hash = new URLSearchParams({ [e.urlParam]: t }).toString() : r.pathname = r.pathname.replace(/[^/]*$/, t), e.fire("navigate", {
		value: t,
		href: r.href
	}, { cancelable: !0 })) try {
		n.history.pushState(n.history.state, "", r);
	} catch (t) {
		e.report("address", t);
	}
}
// packages/components/dist/components/tabs/features/persistence.js
var u = /* @__PURE__ */ new WeakSet();
function d(e) {
	if (u.has(e)) return;
	u.add(e), e.restoreLayout();
	let t = e.readStored();
	!e.value && t && e.apply(t, "storage"), e.readAddress(), !e.value && e.defaultValue && (e.value = e.defaultValue);
}
export { a as forget, c as readAddress, t as readJson, r as readStored, s as restoreLayout, o as saveLayout, d as setInitialState, e as store, l as writeAddress, n as writeJson, i as writeStored };
