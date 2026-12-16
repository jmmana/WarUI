import { t as e } from "./warui-rolldown-runtime.mjs";
import { a as t, n, o as r, r as i, s as a, t as o } from "./warui-zone.mjs";
// packages/components/dist/components/date-time-picker/zones.js
var s = /* @__PURE__ */ e({
	announceAdjustment: () => W,
	changeDisplayZone: () => k,
	checkInstant: () => M,
	commonZones: () => F,
	createRuleProvider: () => R,
	createZoneClock: () => B,
	createZoneLog: () => H,
	dayLengthHours: () => w,
	daySlots: () => T,
	defaultAbbreviations: () => N,
	defaultZoneMessages: () => U,
	expressInstant: () => v,
	formatOffset: () => h,
	hydrationZone: () => V,
	offsetLabel: () => g,
	offsetMinutes: () => p,
	overlapChoices: () => C,
	parseZonedValue: () => b,
	providerOffset: () => z,
	resolveWall: () => S,
	resolveZoneId: () => m,
	roundTrip: () => A,
	searchZones: () => L,
	splitZoneSuffix: () => P,
	stepInstant: () => E,
	toFloating: () => O,
	toZoned: () => D,
	wallStatus: () => x,
	zoneAliases: () => d,
	zoneOptions: () => I
}), c = 6e4, l = 36e5, u = 864e5, d = {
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
}, f = (e, t = 2) => String(Math.abs(e)).padStart(t, "0");
function p(e, n) {
	return i(e, t(n)) / c;
}
function m(e, r = "UTC", i, a = n) {
	if (e === void 0 || e === "" || e === "local") return {
		zone: t(void 0),
		requested: e,
		valid: !0,
		fallbackUsed: !1,
		aliased: !1
	};
	let o = d[e], s = o ?? e;
	return a(s) ? {
		zone: s,
		requested: e,
		valid: !0,
		fallbackUsed: !1,
		aliased: o !== void 0
	} : {
		zone: r === "local" ? t(void 0) : r === "previous" ? i ?? "UTC" : "UTC",
		requested: e,
		valid: !1,
		fallbackUsed: !0,
		aliased: !1
	};
}
function h(e, t = "iso", n = "round") {
	let r = e < 0 ? "-" : "+", i = Math.abs(e) * 60, a = n === "seconds" ? Math.round(i) : (n === "truncate" ? Math.floor : Math.round)(i / 60) * 60, o = Math.floor(a / 3600), s = Math.floor(a % 3600 / 60), c = a % 60, l = `${r}${f(o)}:${f(s)}${n === "seconds" && c ? `:${f(c)}` : ""}`;
	return t === "iso" ? l : t === "gmt" ? `GMT${l}` : t === "long" ? `UTC${l}` : `UTC${r}${o}${s ? `:${f(s)}` : ""}`;
}
function g(e, t, n = "short", r = "round") {
	return h(p(e, t), n, r);
}
function _(e, t = "second") {
	let n = r(e), i = `${f(n.year, 4)}-${f(n.month)}-${f(n.day)}`, a = `${f(n.hour)}:${f(n.minute)}`;
	if (t === "minute") return `${i}T${a}`;
	let o = `${a}:${f(n.second)}`;
	return `${i}T${t === "ms" || n.millisecond ? `${o}.${f(n.millisecond, 3)}` : o}`;
}
function v(e, n) {
	let r = t(n.displayZone), i = t(n.valueZone ?? n.displayZone);
	switch (n.mode) {
		case "utc": return `${_(e)}Z`;
		case "floating": return _(o(e, r));
		case "offset": {
			let t = n.preservedOffset ?? p(e, i);
			return `${_(e + t * c)}${h(t, "iso", "seconds")}`;
		}
		case "zoned": {
			let t = p(e, i);
			return `${_(e + t * c)}${h(t, "iso", "seconds")}[${i}]`;
		}
	}
}
var y = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?(Z|[+-]\d\d(?::?\d\d)?)?(?:\[([^\]]+)\])?$/;
function b(e, t = {}) {
	let n = y.exec(e.trim());
	if (!n) return;
	let [, i, o, s, l, u, d, f, h, g] = n, _ = Date.UTC(Number(i), Number(o) - 1, Number(s), Number(l), Number(u), Number(d ?? 0), Number((f ?? "0").padEnd(3, "0")));
	if (Number.isNaN(_) || r(_).day !== Number(s)) return;
	let v = null;
	if (h === "Z") v = 0;
	else if (h) {
		let e = h.replace(":", "");
		v = (h.startsWith("-") ? -1 : 1) * (Number(e.slice(1, 3)) * 60 + Number(e.slice(3, 5) || 0));
	}
	let b = g ? m(g).zone : null, x = null, S = !1;
	if (b && v !== null) {
		let e = _ - v * c;
		S = p(e, b) !== v;
		let n = t.offsetConflictPolicy ?? "offset";
		if (S && n === "reject") return {
			instant: null,
			wall: _,
			offset: v,
			zone: b,
			conflict: S
		};
		x = S && n === "zone" ? a(_, b) : e;
	} else v === null ? b && (x = a(_, b)) : x = _ - v * c;
	return {
		instant: x,
		wall: _,
		offset: v,
		zone: b,
		conflict: S
	};
}
function x(e, n) {
	let r = t(n), a = i(e - u, r), o = i(e + u, r);
	if (a === o) return "valid";
	let s = /* @__PURE__ */ new Set();
	for (let t of [a, o]) {
		let n = e - t;
		i(n, r) === t && s.add(n);
	}
	return s.size === 0 ? "gap" : s.size === 2 ? "overlap" : "valid";
}
function S(e, n, r = {}) {
	let s = t(n), c = x(e, s);
	if (c === "valid") return {
		instant: a(e, s),
		status: c,
		action: "none",
		wall: e
	};
	if (c === "gap") {
		let t = r.gap ?? "forward";
		if (t === "reject") return {
			instant: null,
			status: c,
			action: "rejected",
			wall: null
		};
		let n = a(e, s), l = i(e + u, s) - i(e - u, s), d = t === "forward" ? n : n - l;
		return {
			instant: d,
			status: c,
			action: "shifted",
			wall: o(d, s)
		};
	}
	let l = r.overlap ?? "earlier";
	return l === "reject" ? {
		instant: null,
		status: c,
		action: "rejected",
		wall: null
	} : {
		instant: a(e, s, l),
		status: c,
		action: l,
		wall: e
	};
}
function C(e, n) {
	let r = t(n);
	return x(e, r) === "overlap" ? [a(e, r, "earlier"), a(e, r, "later")] : null;
}
function w(e, n) {
	let r = t(n), i = Math.floor(e / u) * u, o = a(i, r, "earlier");
	return (a(i + u, r, "earlier") - o) / l;
}
function T(e, n, r, i = {}) {
	let s = t(n), l = Math.floor(e / u) * u, d = a(l, s, "earlier"), f = a(l + u, s, "earlier"), p = r * c, m = [], h = /* @__PURE__ */ new Set();
	for (let e = d; e < f; e += p) {
		let t = o(e, s), n = h.has(t);
		if (h.add(t), n && i.showDuplicates === !1) continue;
		let r = x(t, s) === "overlap";
		m.push({
			label: _(t, "minute").slice(11),
			wall: t,
			instant: e,
			status: r ? n ? "overlap-second" : "overlap-first" : "valid"
		});
	}
	if (i.showGaps) {
		for (let e = l; e < l + u; e += p) x(e, s) === "gap" && m.push({
			label: _(e, "minute").slice(11),
			wall: e,
			instant: null,
			status: "gap"
		});
		m.sort((e, t) => e.wall - t.wall || (e.instant ?? 0) - (t.instant ?? 0));
	}
	return m;
}
function E(e, n, r, i = "elapsed") {
	let s = t(r);
	return i === "elapsed" ? e + n * c : a(o(e, s) + n * c, s);
}
function D(e, t, n = {}) {
	let r = b(e);
	if (!r) return;
	let i = S(r.wall, t, n);
	return {
		value: i.instant === null ? null : v(i.instant, {
			mode: "zoned",
			valueZone: t,
			displayZone: t
		}),
		resolved: i
	};
}
function O(e, n) {
	let r = b(e);
	if (r) return r.instant === null ? _(r.wall) : _(o(r.instant, t(n)));
}
function k(e, n, r, i, a = {}) {
	return i === "keep-instant" ? {
		instant: e,
		status: "valid",
		action: "none",
		wall: o(e, t(r))
	} : S(o(e, t(n)), r, a);
}
function A(e, t, n) {
	return t === null ? null : (e === void 0 ? void 0 : b(e))?.instant === t && e !== void 0 ? e : n(t);
}
function j(e, t) {
	if (typeof e == "number") return e;
	let n = b(e);
	if (n) return n.instant ?? a(n.wall, t);
}
function M(e, n) {
	let r = t(n.constraintTimeZone), i = n.min === void 0 ? void 0 : j(n.min, r), a = n.max === void 0 ? void 0 : j(n.max, r);
	if (i !== void 0 && e < i) return "before-min";
	if (a !== void 0 && e > a) return "after-max";
	for (let t of n.disabledRanges ?? []) {
		let n = j(t.start, r), i = j(t.end, r);
		if (n !== void 0 && i !== void 0 && e >= n && e < i) return "disabled";
	}
	return "ok";
}
var N = {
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
function P(e, t = N) {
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
		let e = m(i[1]);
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
var F = [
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
function I(e, t, n = {}) {
	return e.map((e) => {
		let r = g(t, e, n.offsetFormat ?? "short"), i = e.split("/").at(-1)?.replace(/_/g, " ") ?? e, a = n.groupBy === "none" ? "" : n.groupBy === "offset" ? r : e.split("/")[0] ?? e;
		return {
			id: e,
			label: n.labelFormatter?.(e, r) ?? `${i} (${r})`,
			group: a,
			offset: r
		};
	});
}
function L(e, t) {
	let n = t.trim().toLowerCase().replace(/\s+/g, "_");
	if (!n) return [...e];
	let r = (e) => {
		let t = e.id.toLowerCase();
		return (t.split("/").at(-1) ?? t).startsWith(n) ? 0 : t.includes(n) ? 1 : e.offset.toLowerCase().includes(n.replace(/_/g, "")) ? 2 : 3;
	};
	return e.map((e) => [e, r(e)]).filter(([, e]) => e < 3).sort((e, t) => e[1] - t[1]).map(([e]) => e);
}
function R(e, t = "rules-1") {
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
function z(e, t, r, i) {
	if (r) try {
		return r.offsetMinutes(e, t);
	} catch (e) {
		i?.(e);
	}
	return n(t) ? p(e, t) : 0;
}
function B(e) {
	return {
		now: () => e?.now ?? Date.now(),
		runtimeTimeZone: e?.runtimeTimeZone ?? t(void 0)
	};
}
function V(e, t, n = "server") {
	return n === "server" ? e : t;
}
function H(e = 50, t = Date.now) {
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
var U = {
	gapForward: "Moved forward to {time} because {requested} does not exist in {zone}.",
	gapBackward: "Moved back to {time} because {requested} does not exist in {zone}.",
	overlapEarlier: "{time} happens twice in {zone}; the earlier one was used.",
	overlapLater: "{time} happens twice in {zone}; the later one was used.",
	rejected: "{requested} is not a valid time in {zone}.",
	zoneChanged: "Times are now shown in {zone}."
};
function W(e, t, n = {}) {
	let r = (n.messages?.[e] ?? U[e]).replace(/\{(\w+)\}/g, (e, n) => String(t[n] ?? ""));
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
export { h as a, S as c, P as d, I as f, v as i, m as l, k as n, b as o, s as p, F as r, z as s, W as t, L as u };
