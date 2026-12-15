// packages/components/dist/components/countdown/features/persist.js
function e(e) {
	try {
		let t = e.ownerDocument.defaultView;
		return e.persistStorage === "session" ? t?.sessionStorage : t?.localStorage;
	} catch {
		return;
	}
}
function t(e) {
	return e.startedAt === void 0 ? "" : JSON.stringify({
		s: e.startedAt,
		h: e.shift,
		p: e.pausedAt ?? null
	});
}
function n(t) {
	let n = t, r = n.persistKey;
	if (!r || !n.usesStart() || n.startedAt !== void 0) return;
	let i = e(n)?.getItem(`war-countdown:${r}`);
	i && n.apply(i);
}
function r(e) {
	let t = e;
	t.channel?.close(), t.channel = void 0;
	let n = t.syncKey;
	n && typeof BroadcastChannel == "function" && (t.channel = new BroadcastChannel(`war-countdown:${n}`), t.channel.onmessage = (e) => {
		typeof e.data == "string" && e.data !== t.lastSnapshot && t.apply(e.data);
	});
}
function i(n) {
	let r = n, i = t(r);
	if (i === r.lastSnapshot) return;
	r.lastSnapshot = i;
	let a = r.persistKey;
	if (a) try {
		let t = e(r);
		i ? t?.setItem(`war-countdown:${a}`, i) : t?.removeItem(`war-countdown:${a}`);
	} catch {}
	r.channel?.postMessage(i);
}
export { r as openSync, i as publish, n as restore };
