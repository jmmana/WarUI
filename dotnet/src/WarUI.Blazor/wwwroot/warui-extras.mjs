// packages/components/dist/components/search-box/extras.js
var e = {
	now: () => Date.now(),
	setTimeout: (e, t) => setTimeout(e, t),
	clearTimeout: (e) => clearTimeout(e)
}, t = [
	"today",
	"yesterday",
	"last-week",
	"last-month"
], n = {
	today: [0, "day"],
	yesterday: [-1, "day"],
	"last-week": [-1, "week"],
	"last-month": [-1, "month"]
};
function r(e) {
	try {
		return new Intl.RelativeTimeFormat(e, { numeric: "auto" });
	} catch {
		return new Intl.RelativeTimeFormat("en", { numeric: "auto" });
	}
}
function i(e, t) {
	return r(t).format(...n[e]);
}
var a = (e) => e.toISOString().slice(0, 10);
function o(e, t) {
	let n = new Date(t), r = (e) => new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + e));
	if (e === "today") return {
		from: a(r(0)),
		to: a(r(0))
	};
	if (e === "yesterday") return {
		from: a(r(-1)),
		to: a(r(-1))
	};
	let i = (r(0).getUTCDay() + 6) % 7;
	if (e === "last-week") return {
		from: a(r(-i - 7)),
		to: a(r(-i - 1))
	};
	let o = n.getUTCFullYear(), s = n.getUTCMonth();
	return {
		from: a(new Date(Date.UTC(o, s - 1, 1))),
		to: a(new Date(Date.UTC(o, s, 0)))
	};
}
function s(e, n, r) {
	let a = e.toLocaleLowerCase(n || void 0);
	for (let e of t) if ([i(e, n), i(e, "en")].some((e) => a.includes(e.toLocaleLowerCase(n || "en")))) return o(e, r);
}
var c = {
	kilometer: [
		"imperial",
		"mile",
		.621371
	],
	mile: [
		"metric",
		"kilometer",
		1.609344
	],
	kilogram: [
		"imperial",
		"pound",
		2.204623
	],
	pound: [
		"metric",
		"kilogram",
		.453592
	]
};
function l(e, t) {
	let n = new Date(e);
	if (Number.isNaN(n.getTime())) return "";
	try {
		return t.dateFormat === "relative" ? r(t.locale).format(Math.round((n.getTime() - t.now) / 864e5), "day") : new Intl.DateTimeFormat(t.locale, {
			dateStyle: t.dateFormat,
			...t.calendar && { calendar: t.calendar },
			...t.timeZone && { timeZone: t.timeZone }
		}).format(n);
	} catch {
		return n.toISOString().slice(0, 10);
	}
}
function u(e, t) {
	if (!Number.isFinite(e)) return "";
	let n = e, r = t.unit, i = c[r];
	i && i[0] === t.unitSystem && (r = i[1], n *= i[2]);
	try {
		let e = t.currency ? {
			style: "currency",
			currency: t.currency
		} : r ? {
			style: "unit",
			unit: r,
			maximumFractionDigits: 1
		} : {};
		return new Intl.NumberFormat(t.locale, e).format(n);
	} catch {
		return String(e);
	}
}
function d(e, t, n) {
	if (!(t > 0)) return e;
	let r = typeof Intl.Segmenter == "function" ? [...new Intl.Segmenter(n || void 0).segment(e)].map((e) => e.segment) : [...e];
	return r.length <= t ? e : `${r.slice(0, Math.max(1, t - 1)).join("").trimEnd()}…`;
}
var f = class {
	maxGap;
	times = [];
	constructor(e = 50) {
		this.maxGap = e;
	}
	key(e) {
		let t = this.times[this.times.length - 1];
		t !== void 0 && e - t > this.maxGap && (this.times = []), this.times.push(e);
	}
	finish(e) {
		let t = this.times[this.times.length - 1], n = this.times.length >= 4 && t !== void 0 && e - t <= this.maxGap * 2;
		return this.times = [], n;
	}
}, p = "àƀçðéƒĝĥîĵķļɱñöþǫŕšţüṽŵẋýž";
function m(e) {
	return `[${e.replace(/[a-z]/g, (e) => p[e.charCodeAt(0) - 97] ?? e)} ~~~]`;
}
export { l as a, o as c, u as i, m as l, d as n, s as o, t as r, i as s, f as t, e as u };
