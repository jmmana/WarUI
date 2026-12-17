// ../gemini-lote3/packages/core/dist/datetime/zone.js
var e = 864e5, t = /* @__PURE__ */ new Map();
function n(e) {
	return e === void 0 || e === "" || e === "local" ? new Intl.DateTimeFormat().resolvedOptions().timeZone : e;
}
function r(e) {
	try {
		return new Intl.DateTimeFormat("en-US", { timeZone: e }), !0;
	} catch {
		return !1;
	}
}
function i(e) {
	let n = t.get(e);
	return n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: e,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric"
	}), t.set(e, n)), n;
}
function a(e, t) {
	if (t === "UTC") return 0;
	let n = /* @__PURE__ */ new Map();
	for (let r of i(t).formatToParts(new Date(e))) n.set(r.type, Number(r.value));
	return Date.UTC(n.get("year") ?? 1970, (n.get("month") ?? 1) - 1, n.get("day") ?? 1, (n.get("hour") ?? 0) % 24, n.get("minute") ?? 0, n.get("second") ?? 0) - (e - (e % 1e3 + 1e3) % 1e3);
}
function o(e, t) {
	return e + a(e, t);
}
function s(t, n, r = "earlier") {
	if (n === "UTC") return t;
	let i = a(t - e, n), o = a(t + e, n), s = [];
	for (let e of /* @__PURE__ */ new Set([i, o])) {
		let r = t - e;
		a(r, n) === e && s.push(r);
	}
	return s.length === 0 ? t - i : (s.sort((e, t) => e - t), (r === "earlier" ? s[0] : s.at(-1)) ?? t - i);
}
function c(e) {
	let t = new Date(e);
	return {
		year: t.getUTCFullYear(),
		month: t.getUTCMonth() + 1,
		day: t.getUTCDate(),
		hour: t.getUTCHours(),
		minute: t.getUTCMinutes(),
		second: t.getUTCSeconds(),
		millisecond: t.getUTCMilliseconds()
	};
}
function l(e) {
	let t = e.year ?? 1970, n = e.month ?? 1, r = e.day ?? 1, i = /* @__PURE__ */ new Date(0);
	if (i.setUTCFullYear(t, n - 1, r), i.setUTCHours(e.hour ?? 0, e.minute ?? 0, e.second ?? 0, e.millisecond ?? 0), !(i.getUTCFullYear() !== t || i.getUTCMonth() !== n - 1 || i.getUTCDate() !== r || (e.hour ?? 0) > 23 || (e.minute ?? 0) > 59 || (e.second ?? 0) > 59)) return i.getTime();
}
export { n as a, l as i, r as n, c as o, a as r, s, o as t };
