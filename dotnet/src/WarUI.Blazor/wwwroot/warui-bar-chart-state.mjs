// packages/components/dist/components/bar-chart/bar-chart-state.js
var e = [
	"viewport",
	"drill",
	"hidden",
	"selected",
	"orientation",
	"table"
], t = (e) => Array.isArray(e) && e.every((e) => typeof e == "string"), n = {
	viewport: (e) => {
		let t = e;
		return Number.isFinite(t?.start) && Number.isFinite(t?.end) && t.start >= 0 && t.end > t.start;
	},
	drill: t,
	hidden: t,
	selected: t,
	orientation: (e) => e === "vertical" || e === "horizontal",
	table: (e) => typeof e == "boolean"
};
function r(e) {
	let t = {}, r = [], i = e && typeof e == "object" ? Object.entries(e) : [];
	for (let [e, a] of i) a !== void 0 && ((Object.hasOwn(n, e) ? n[e] : void 0)?.(a) ? t[e] = a : r.push(e));
	return {
		state: t,
		dropped: r
	};
}
function i(e, t = {}) {
	return JSON.stringify({
		...t,
		v: t.v ?? 1,
		state: e
	});
}
function a(e, t = {}, n) {
	let { v: r } = e, i = e.state;
	for (; Object.hasOwn(t, r);) i = t[r](i), n?.(r, r + 1), r += 1;
	return {
		...e,
		v: r,
		state: i
	};
}
function o(e, t = {}) {
	let n;
	try {
		n = JSON.parse(e);
	} catch {
		throw Error("Saved state is not valid JSON");
	}
	if (typeof n?.v != "number" || typeof n.state != "object") throw Error("Saved state needs a numeric \"v\" and a \"state\" object");
	if (t.chartId && n.chartId && n.chartId !== t.chartId) throw Error(`Saved state belongs to chart "${n.chartId}"`);
	let i = r(a(n, t.migrations, t.onMigrate).state);
	if (t.strict && i.dropped.length) throw Error(`Invalid saved slices: ${i.dropped.join(", ")}`);
	return i;
}
var s = {
	viewport: "zoom",
	drill: "drill",
	hidden: "hide",
	selected: "sel",
	orientation: "or",
	table: "table"
};
function c(t, n = {}) {
	let r = n.prefix ?? "bc.", i = new URLSearchParams();
	for (let a of e) {
		let e = t[a];
		if (e !== void 0 && n.slices?.includes(a) !== !1) {
			if (Array.isArray(e)) for (let t of e) i.append(r + s[a], t);
			else typeof e == "object" ? i.set(r + s[a], `${e.start}..${e.end}`) : i.set(r + s[a], String(e));
		}
	}
	return i;
}
function l(t, n = {}) {
	let i = n.prefix ?? "bc.", a = new URLSearchParams(t), o = a.get(`${i}s`);
	if (o) return d(o);
	let c = {};
	for (let t of e) {
		let e = a.getAll(i + s[t]);
		if (e.length) {
			if (t === "viewport") {
				let [n, r] = e[0].split("..").map(Number);
				c[t] = {
					start: n,
					end: r
				};
			} else c[t] = t === "table" ? e[0] === "true" : t === "orientation" ? e[0] : e;
		}
	}
	return r(c).state;
}
function u(e) {
	let t = new TextEncoder().encode(JSON.stringify(e));
	return btoa(String.fromCharCode(...t)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function d(e) {
	try {
		let t = atob(e.replaceAll("-", "+").replaceAll("_", "/")), n = Uint8Array.from(t, (e) => e.charCodeAt(0));
		return r(JSON.parse(new TextDecoder().decode(n))).state;
	} catch {
		return {};
	}
}
var f = (e) => JSON.stringify(Array.isArray(e) ? [...e].sort() : e ?? null);
function p(t, n) {
	let r = {};
	for (let i of e) (i === "drill" ? JSON.stringify(t[i]) === JSON.stringify(n[i]) : f(t[i]) === f(n[i])) || (r[i] = {
		from: t[i],
		to: n[i]
	});
	return r;
}
var m = (e, t) => Object.keys(p(e, t)).length === 0;
function h(e = {}) {
	let t = e, n = /* @__PURE__ */ new Set();
	return {
		getState: () => t,
		setState(e) {
			let r = {
				...t,
				...e
			};
			if (!m(t, r)) {
				t = r;
				for (let e of [...n]) e(t);
			}
		},
		subscribe(e) {
			return n.add(e), () => void n.delete(e);
		}
	};
}
export { u as a, i as c, l as d, r as f, p as i, e as l, d as n, m as o, o as r, a as s, h as t, c as u };
