// packages/components/dist/components/date-time-picker/day-rules.js
var e = 864e5, t = (e) => new Date(e).toISOString().slice(0, 10);
function n(e) {
	let n = Date.parse(`${e}T00:00:00Z`);
	return Number.isNaN(n) || t(n) !== e ? void 0 : n;
}
function r(e) {
	return !!(e.weekdays?.length || e.dates?.length || e.ranges?.length || e.predicate || e.unavailable?.size);
}
function i(e, n) {
	let r = t(e);
	if (n.weekdays?.includes(new Date(e).getUTCDay())) return {
		code: "weekday",
		message: "This weekday is not available."
	};
	if (n.dates?.includes(r)) return {
		code: "date",
		message: "This date is not available."
	};
	let i = n.ranges?.find((e) => r >= e.start && r <= e.end);
	if (i) return {
		code: "range",
		message: i.reason ?? "This period is not available."
	};
	let a = n.predicate?.(/* @__PURE__ */ new Date(`${r}T00:00:00Z`));
	if (a) return {
		code: "predicate",
		message: typeof a == "string" ? a : "This date is not available."
	};
	if (n.unavailable?.has(r)) return {
		code: "unavailable",
		message: "This date is fully booked."
	};
}
function a(t, n, a) {
	if (!r(a) || n - t > 3456e7) return !1;
	for (let r = t; r <= n; r += e) if (!i(r, a)) return !1;
	return !0;
}
// packages/components/dist/components/date-time-picker/presets.js
var o = (e) => n(e) ?? 0, s = (e, n, r) => t(Date.UTC(e, n, r));
function c(n, r) {
	let i = o(r.today), a = new Date(i), c = a.getUTCFullYear(), l = a.getUTCMonth(), u = (n) => t(i + n * e), d = (e) => ({
		start: e,
		end: e
	}), [f, p, m] = n.split(":");
	if (f === "today") return d(r.today);
	if (f === "yesterday") return d(u(-1));
	if (f === "tomorrow") return d(u(1));
	let h = r.fiscalStart - 1, g = (n, o) => {
		if (n === "week") {
			let n = (a.getUTCDay() - r.weekStartsOn + 7) % 7, s = i - (n + o * 7) * e;
			return {
				start: t(s),
				end: t(s + 6 * e)
			};
		}
		let u = n === "month" ? 1 : n === "quarter" ? 3 : 12, d = Math.floor(l / u) * u - o * u;
		return {
			start: s(c, d, 1),
			end: s(c, d + u, 0)
		};
	};
	if (f === "this" && p) return g(p, 0);
	if (f === "previous" && p) return g(p, 1);
	if (f === "todate" && p) return {
		start: g(p, 0).start,
		end: r.today
	};
	if (f === "fiscal") {
		let e = p === "quarter" ? 3 : 12, t = h + Math.floor((l - h + 12) % 12 / e) * e, n = l < h ? c - 1 : c;
		return {
			start: s(n, t, 1),
			end: s(n, t + e, 0)
		};
	}
	let _ = Number(p);
	if (f !== "last" || !Number.isInteger(_) || _ < 1 || !m) return;
	let v = r.includeToday ? i : i - e, y = new Date(v);
	return {
		start: t(m === "day" || m === "week" ? v - (_ * (m === "week" ? 7 : 1) - 1) * e : Date.UTC(y.getUTCFullYear() - (m === "year" ? _ : 0), y.getUTCMonth() - (m === "month" ? _ : 0), y.getUTCDate() + 1)),
		end: t(v)
	};
}
function l(e, t) {
	return e.resolve ? e.resolve(t.today) : c(e.expression ?? e.id, t);
}
function u(e) {
	return e.map((e) => typeof e == "string" ? {
		id: e,
		expression: e
	} : e);
}
function d(e, t) {
	return e?.start === t.start && e.end === t.end;
}
export { e as a, t as c, u as i, a as l, l as n, i as o, d as r, n as s, c as t };
