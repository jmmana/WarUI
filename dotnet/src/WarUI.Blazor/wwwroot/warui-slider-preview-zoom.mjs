// packages/components/dist/components/slider/slider-preview-zoom.js
var e = /* @__PURE__ */ new Set([
	"brightness",
	"contrast",
	"saturate",
	"hue",
	"temperature",
	"opacity",
	"custom"
]);
function t(t) {
	return typeof t == "string" && e.has(t);
}
var n = {
	fromAttribute(e) {
		if (e === null) return null;
		let t = e.trim();
		if (!t) return null;
		if (t.startsWith("[") || t.startsWith("{")) try {
			return JSON.parse(t);
		} catch {
			return t;
		}
		return t;
	},
	toAttribute(e) {
		return typeof e == "string" && e || null;
	}
};
function r(e) {
	let t = Math.max(0, (e - .5) * 2), n = Math.max(0, (.5 - e) * 2);
	return {
		filter: `sepia(${Math.round(t * 60)}%) hue-rotate(${Math.round(n * -24)}deg) saturate(${Math.round(100 + t * 35)}%)`,
		opacity: "1"
	};
}
function i(e, t) {
	return {
		filter: "none",
		opacity: (t > 1 ? Math.min(1, Math.max(0, e / t)) : Math.min(1, Math.max(0, e))).toFixed(3)
	};
}
function a(e, t, n) {
	let r = "none";
	if (typeof n == "function") try {
		r = n(e, t) || "none";
	} catch {
		r = "none";
	}
	return {
		filter: r,
		opacity: "1"
	};
}
function o(e, t, n, o, s) {
	let c = o - n, l = c > 0 ? Math.min(1, Math.max(0, (t - n) / c)) : .5, u = o <= 3 && n >= 0 ? t : t / 100, d = Math.max(0, Number.isFinite(u) ? u : 1);
	switch (e) {
		case "brightness": return {
			filter: `brightness(${d.toFixed(3)})`,
			opacity: "1"
		};
		case "contrast": return {
			filter: `contrast(${d.toFixed(3)})`,
			opacity: "1"
		};
		case "saturate": return {
			filter: `saturate(${d.toFixed(3)})`,
			opacity: "1"
		};
		case "hue": {
			let e = o <= 1 ? l * 360 : t;
			return {
				filter: `hue-rotate(${Math.round(e)}deg)`,
				opacity: "1"
			};
		}
		case "temperature": return r(l);
		case "opacity": return i(t, o);
		case "custom": return a(t, l, s);
	}
}
var s = [
	25,
	50,
	75,
	100,
	125,
	150,
	200,
	300,
	400
];
function c(e) {
	if (e === null) return !1;
	let t = e.trim(), n = t.toLowerCase();
	if (n === "" || n === "true") return !0;
	if (n === "false") return !1;
	if (t.startsWith("{") || t.startsWith("[")) try {
		return JSON.parse(t);
	} catch {
		return !0;
	}
	return !0;
}
var l = {
	fromAttribute: (e) => c(e),
	toAttribute: (e) => e ? "" : null
};
function u(e, t, n, r) {
	if (!e) return d(r);
	let i = typeof e == "object" ? e : {}, a = (e) => Math.min(n, Math.max(t, e)), o = a(t <= 100 && n >= 100 ? 100 : r), s = typeof i.defaultValue == "number" && Number.isFinite(i.defaultValue) ? a(i.defaultValue) : o, c = typeof i.fitValue == "number" && Number.isFinite(i.fitValue) ? a(i.fitValue) : s, l = f(i, t, n), u = n - t;
	return {
		enabled: !0,
		fitValue: c,
		defaultValue: s,
		snapLevels: l,
		snapRadius: typeof i.snapRadius == "number" && Number.isFinite(i.snapRadius) && i.snapRadius > 0 ? i.snapRadius : u > 0 ? Math.max(2, u * .025) : 0,
		showFit: i.showFit !== !1,
		showReset: i.showReset !== !1
	};
}
function d(e) {
	return {
		enabled: !1,
		fitValue: e,
		defaultValue: e,
		snapLevels: [],
		snapRadius: 0,
		showFit: !1,
		showReset: !1
	};
}
function f(e, t, n) {
	return (Array.isArray(e.snapLevels) ? e.snapLevels : s).filter((e) => typeof e == "number" && Number.isFinite(e) && e >= t && e <= n).sort((e, t) => e - t);
}
export { u as a, o as i, c as n, l as o, n as r, t };
