// packages/components/dist/components/radio-group/features/remote.js
var e = /* @__PURE__ */ new Map();
async function t(t) {
	let n = t, { loadItems: r } = n;
	if (!r) {
		n.errorState = "";
		return;
	}
	n.request?.abort();
	let i = new AbortController();
	n.request = i;
	let a = n.cacheKey ? e.get(n.cacheKey) : void 0;
	if (a) n.options = a;
	else {
		n.loading = !0, n.errorState = "";
		try {
			let t = await r(i.signal);
			if (i.signal.aborted) return;
			n.cacheKey && e.set(n.cacheKey, t), n.options = t, n.loading = !1;
		} catch (e) {
			if (i.signal.aborted) return;
			n.loading = !1, n.errorState = n.text("failed"), n.emit("error", {
				source: "load",
				error: e
			});
		}
	}
}
export { t as retry };
