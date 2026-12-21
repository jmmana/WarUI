import { a as e, n as t, o as n, r, s as i, t as a } from "./warui-zone.mjs";
// packages/components/dist/components/date-time-picker/zone-identity.js
var o = 6e4, s = 36e5, c = 864e5, l = {
	"Asia/Calcutta": "Asia/Kolkata",
	"Asia/Katmandu": "Asia/Kathmandu",
	"Asia/Saigon": "Asia/Ho_Chi_Minh",
	"Asia/Rangoon": "Asia/Yangon",
	"Europe/Kiev": "Europe/Kyiv",
	"US/Eastern": "America/New_York",
	"US/Central": "America/Chicago",
	"US/Mountain": "America/Denver",
	"US/Pacific": "America/Los_Angeles",
	"America/Buenos_Aires": "America/Argentina/Buenos_Aires",
	"Etc/UTC": "UTC",
	"Etc/GMT": "UTC",
	GMT: "UTC",
	Z: "UTC",
	Zulu: "UTC"
}, u = (e, t = 2) => String(Math.abs(e)).padStart(t, "0");
function d(t, n) {
	return r(t, e(n)) / o;
}
function f(n, r = "UTC", i, a = t) {
	if (n === void 0 || n === "" || n === "local") return {
		zone: e(void 0),
		requested: n,
		valid: !0,
		fallbackUsed: !1,
		aliased: !1
	};
	let o = l[n], s = o ?? n;
	return a(s) ? {
		zone: s,
		requested: n,
		valid: !0,
		fallbackUsed: !1,
		aliased: o !== void 0
	} : {
		zone: r === "local" ? e(void 0) : r === "previous" ? i ?? "UTC" : "UTC",
		requested: n,
		valid: !1,
		fallbackUsed: !0,
		aliased: !1
	};
}
function p(e, t = "iso", n = "round") {
	let r = e < 0 ? "-" : "+", i = Math.abs(e) * 60, a = n === "seconds" ? Math.round(i) : (n === "truncate" ? Math.floor : Math.round)(i / 60) * 60, o = Math.floor(a / 3600), s = Math.floor(a % 3600 / 60), c = a % 60, l = `${r}${u(o)}:${u(s)}${n === "seconds" && c ? `:${u(c)}` : ""}`;
	return t === "iso" ? l : t === "gmt" ? `GMT${l}` : t === "long" ? `UTC${l}` : `UTC${r}${o}${s ? `:${u(s)}` : ""}`;
}
function m(e, t, n = "short", r = "round") {
	return p(d(e, t), n, r);
}
// packages/components/dist/components/date-time-picker/zone-parsing.js
function h(e, t = "second") {
	let r = n(e), i = `${u(r.year, 4)}-${u(r.month)}-${u(r.day)}`, a = `${u(r.hour)}:${u(r.minute)}`;
	if (t === "minute") return `${i}T${a}`;
	let o = `${a}:${u(r.second)}`;
	return `${i}T${t === "ms" || r.millisecond ? `${o}.${u(r.millisecond, 3)}` : o}`;
}
function g(t, n) {
	let r = e(n.displayZone), i = e(n.valueZone ?? n.displayZone);
	switch (n.mode) {
		case "utc": return `${h(t)}Z`;
		case "floating": return h(a(t, r));
		case "offset": {
			let e = n.preservedOffset ?? d(t, i);
			return `${h(t + e * o)}${p(e, "iso", "seconds")}`;
		}
		case "zoned": {
			let e = d(t, i);
			return `${h(t + e * o)}${p(e, "iso", "seconds")}[${i}]`;
		}
	}
}
var _ = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?(Z|[+-]\d\d(?::?\d\d)?)?(?:\[([^\]]+)\])?$/;
function v(e, t = {}) {
	let r = _.exec(e.trim());
	if (!r) return;
	let [, a, s, c, l, u, p, m, h, g] = r, v = Date.UTC(Number(a), Number(s) - 1, Number(c), Number(l), Number(u), Number(p ?? 0), Number((m ?? "0").padEnd(3, "0")));
	if (Number.isNaN(v) || n(v).day !== Number(c)) return;
	let y = null;
	if (h === "Z") y = 0;
	else if (h) {
		let e = h.replace(":", "");
		y = (h.startsWith("-") ? -1 : 1) * (Number(e.slice(1, 3)) * 60 + Number(e.slice(3, 5) || 0));
	}
	let b = g ? f(g).zone : null, x = null, S = !1;
	if (b && y !== null) {
		let e = v - y * o;
		S = d(e, b) !== y;
		let n = t.offsetConflictPolicy ?? "offset";
		if (S && n === "reject") return {
			instant: null,
			wall: v,
			offset: y,
			zone: b,
			conflict: S
		};
		x = S && n === "zone" ? i(v, b) : e;
	} else y === null ? b && (x = i(v, b)) : x = v - y * o;
	return {
		instant: x,
		wall: v,
		offset: y,
		zone: b,
		conflict: S
	};
}
function y(t, n) {
	let i = e(n), a = r(t - c, i), o = r(t + c, i);
	if (a === o) return "valid";
	let s = /* @__PURE__ */ new Set();
	for (let e of [a, o]) {
		let n = t - e;
		r(n, i) === e && s.add(n);
	}
	return s.size === 0 ? "gap" : s.size === 2 ? "overlap" : "valid";
}
function b(t, n, o = {}) {
	let s = e(n), l = y(t, s);
	if (l === "valid") return {
		instant: i(t, s),
		status: l,
		action: "none",
		wall: t
	};
	if (l === "gap") {
		let e = o.gap ?? "forward";
		if (e === "reject") return {
			instant: null,
			status: l,
			action: "rejected",
			wall: null
		};
		let n = i(t, s), u = r(t + c, s) - r(t - c, s), d = e === "forward" ? n : n - u;
		return {
			instant: d,
			status: l,
			action: "shifted",
			wall: a(d, s)
		};
	}
	let u = o.overlap ?? "earlier";
	return u === "reject" ? {
		instant: null,
		status: l,
		action: "rejected",
		wall: null
	} : {
		instant: i(t, s, u),
		status: l,
		action: u,
		wall: t
	};
}
function x(t, n) {
	let r = e(n);
	return y(t, r) === "overlap" ? [i(t, r, "earlier"), i(t, r, "later")] : null;
}
// packages/components/dist/components/date-time-picker/zone-day-slots.js
function S(t, n) {
	let r = e(n), a = Math.floor(t / c) * c, o = i(a, r, "earlier");
	return (i(a + c, r, "earlier") - o) / s;
}
function C(t, n, r, s = {}) {
	let l = e(n), u = Math.floor(t / c) * c, d = i(u, l, "earlier"), f = i(u + c, l, "earlier"), p = r * o, m = [], g = /* @__PURE__ */ new Set();
	for (let e = d; e < f; e += p) {
		let t = a(e, l), n = g.has(t);
		if (g.add(t), n && s.showDuplicates === !1) continue;
		let r = y(t, l) === "overlap";
		m.push({
			label: h(t, "minute").slice(11),
			wall: t,
			instant: e,
			status: r ? n ? "overlap-second" : "overlap-first" : "valid"
		});
	}
	if (s.showGaps) {
		for (let e = u; e < u + c; e += p) y(e, l) === "gap" && m.push({
			label: h(e, "minute").slice(11),
			wall: e,
			instant: null,
			status: "gap"
		});
		m.sort((e, t) => e.wall - t.wall || (e.instant ?? 0) - (t.instant ?? 0));
	}
	return m;
}
function w(t, n, r, s = "elapsed") {
	let c = e(r);
	return s === "elapsed" ? t + n * o : i(a(t, c) + n * o, c);
}
function T(e, t, n = {}) {
	let r = v(e);
	if (!r) return;
	let i = b(r.wall, t, n);
	return {
		value: i.instant === null ? null : g(i.instant, {
			mode: "zoned",
			valueZone: t,
			displayZone: t
		}),
		resolved: i
	};
}
function E(t, n) {
	let r = v(t);
	if (r) return r.instant === null ? h(r.wall) : h(a(r.instant, e(n)));
}
function D(t, n, r, i, o = {}) {
	return i === "keep-instant" ? {
		instant: t,
		status: "valid",
		action: "none",
		wall: a(t, e(r))
	} : b(a(t, e(n)), r, o);
}
function O(e, t, n) {
	return t === null ? null : (e === void 0 ? void 0 : v(e))?.instant === t && e !== void 0 ? e : n(t);
}
function k(e, t) {
	if (typeof e == "number") return e;
	let n = v(e);
	if (n) return n.instant ?? i(n.wall, t);
}
function A(t, n) {
	let r = e(n.constraintTimeZone), i = n.min === void 0 ? void 0 : k(n.min, r), a = n.max === void 0 ? void 0 : k(n.max, r);
	if (i !== void 0 && t < i) return "before-min";
	if (a !== void 0 && t > a) return "after-max";
	for (let e of n.disabledRanges ?? []) {
		let n = k(e.start, r), i = k(e.end, r);
		if (n !== void 0 && i !== void 0 && t >= n && t < i) return "disabled";
	}
	return "ok";
}
// packages/components/dist/components/date-time-picker/zone-listing.js
var j = {
	UTC: 0,
	GMT: 0,
	Z: 0,
	EST: -300,
	EDT: -240,
	CST: -360,
	CDT: -300,
	MST: -420,
	MDT: -360,
	PST: -480,
	PDT: -420,
	CET: 60,
	CEST: 120,
	IST: 330,
	JST: 540
};
function M(e, t = j) {
	let n = e.trim(), r = /\s*(?:UTC|GMT)?([+-])(\d\d)(?::?(\d\d))?$/.exec(n);
	if (r) {
		let e = Number(r[2]) * 60 + Number(r[3] ?? 0);
		return {
			text: n.slice(0, r.index).trim(),
			offset: r[1] === "-" ? -e : e,
			zone: null
		};
	}
	let i = /\s+([A-Za-z]+\/[A-Za-z_/+-]+)$/.exec(n);
	if (i?.[1]) {
		let e = f(i[1]);
		if (e.valid) return {
			text: n.slice(0, i.index).trim(),
			offset: null,
			zone: e.zone
		};
	}
	let a = /\s+([A-Z]{1,5})$/.exec(n);
	return a?.[1] && t[a[1]] !== void 0 ? {
		text: n.slice(0, a.index).trim(),
		offset: t[a[1]] ?? null,
		zone: null
	} : {
		text: n,
		offset: null,
		zone: null
	};
}
var N = [
	"UTC",
	"America/New_York",
	"America/Chicago",
	"America/Denver",
	"America/Los_Angeles",
	"America/Bogota",
	"America/Sao_Paulo",
	"Europe/London",
	"Europe/Berlin",
	"Europe/Paris",
	"Africa/Cairo",
	"Asia/Dubai",
	"Asia/Kolkata",
	"Asia/Kathmandu",
	"Asia/Tokyo",
	"Australia/Sydney",
	"Australia/Lord_Howe",
	"Pacific/Auckland"
];
function P(e, t, n = {}) {
	return e.map((e) => {
		let r = m(t, e, n.offsetFormat ?? "short"), i = e.split("/").at(-1)?.replace(/_/g, " ") ?? e, a = n.groupBy === "none" ? "" : n.groupBy === "offset" ? r : e.split("/")[0] ?? e;
		return {
			id: e,
			label: n.labelFormatter?.(e, r) ?? `${i} (${r})`,
			group: a,
			offset: r
		};
	});
}
function F(e, t) {
	let n = t.trim().toLowerCase().replace(/\s+/g, "_");
	if (!n) return [...e];
	let r = (e) => {
		let t = e.id.toLowerCase();
		return (t.split("/").at(-1) ?? t).startsWith(n) ? 0 : t.includes(n) ? 1 : e.offset.toLowerCase().includes(n.replace(/_/g, "")) ? 2 : 3;
	};
	return e.map((e) => [e, r(e)]).filter(([, e]) => e < 3).sort((e, t) => e[1] - t[1]).map(([e]) => e);
}
function I(e, t = "rules-1") {
	return {
		version: t,
		isValid: (t) => t in e,
		offsetMinutes: (t, n) => {
			let r = e[n];
			if (!r) throw Error(`Unknown zone ${n}`);
			return r(t);
		}
	};
}
function L(e, n, r, i) {
	if (r) try {
		return r.offsetMinutes(e, n);
	} catch (e) {
		i?.(e);
	}
	return t(n) ? d(e, n) : 0;
}
// packages/components/dist/components/date-time-picker/zone-clock-log.js
function R(t) {
	return {
		now: () => t?.now ?? Date.now(),
		runtimeTimeZone: t?.runtimeTimeZone ?? e(void 0)
	};
}
function z(e, t, n = "server") {
	return n === "server" ? e : t;
}
function B(e = 50, t = Date.now) {
	let n = [];
	return {
		entries: n,
		push(r, i) {
			n.push({
				type: r,
				detail: i,
				at: t()
			}), n.length > e && n.shift();
		},
		clear() {
			n.length = 0;
		}
	};
}
var V = {
	gapForward: "Moved forward to {time} because {requested} does not exist in {zone}.",
	gapBackward: "Moved back to {time} because {requested} does not exist in {zone}.",
	overlapEarlier: "{time} happens twice in {zone}; the earlier one was used.",
	overlapLater: "{time} happens twice in {zone}; the later one was used.",
	rejected: "{requested} is not a valid time in {zone}.",
	zoneChanged: "Times are now shown in {zone}."
};
function H(e, t, n = {}) {
	let r = (n.messages?.[e] ?? V[e]).replace(/\{(\w+)\}/g, (e, n) => String(t[n] ?? ""));
	if (n.verbosity === "terse") {
		let i = {
			gapForward: `Moved to ${t.time ?? ""}`,
			gapBackward: `Moved to ${t.time ?? ""}`,
			overlapEarlier: "Earlier time used",
			overlapLater: "Later time used",
			rejected: "Time not valid",
			zoneChanged: t.zone
		};
		return n.messages?.[e] === void 0 ? i[e] : r;
	}
	return r;
}
export { f as A, v as C, m as D, p as E, d as O, x as S, y as T, O as _, z as a, T as b, j as c, M as d, P as f, C as g, S as h, V as i, l as j, u as k, L as l, A as m, R as n, N as o, D as p, B as r, I as s, H as t, F as u, w as v, b as w, g as x, E as y };
