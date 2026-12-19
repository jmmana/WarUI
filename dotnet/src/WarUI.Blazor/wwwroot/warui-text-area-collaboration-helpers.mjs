import { t as e } from "./warui-rolldown-runtime.mjs";
import { c as t } from "./warui-text-area-i18n-helpers.mjs";
import { t as n } from "./warui-text-area-field-normalize.mjs";
// packages/components/dist/components/text-area/text-area-collab-types.js
var r = 1e3, i = 20, a = 10, o = 524288;
// packages/components/dist/components/text-area/text-area-collab-drafts-annotations.js
function s(e) {
	if (e === !0) return r;
	if (typeof e == "number" && Number.isFinite(e) && e > 0) return Math.max(50, Math.floor(e));
}
function c(e) {
	if (e) try {
		let t = JSON.parse(e);
		if (t && typeof t == "object" && typeof t.value == "string") {
			let e = Number(t.updatedAt);
			return {
				value: t.value,
				updatedAt: Number.isFinite(e) ? e : Date.now()
			};
		}
	} catch {
		return {
			value: e,
			updatedAt: Date.now()
		};
	}
}
function l(e, n, r, i, a) {
	if (!(a?.calendar || a?.timeZone || a?.dateFormat)) {
		let t = Math.max(0, Math.floor((n - e) / 1e3));
		if (t < 10) return i("textAreaSaveSavedJustNow");
		if (t < 60) return i("textAreaSaveSavedSecondsAgo", { seconds: t });
		let r = Math.floor(t / 60);
		if (r < 60) return i("textAreaSaveSavedMinutesAgo", { minutes: r });
	}
	return i("textAreaSaveSavedAt", { time: t(e, {
		locale: r || "en",
		dateFormat: a?.dateFormat ?? {
			hour: "numeric",
			minute: "2-digit"
		},
		calendar: a?.calendar,
		timeZone: a?.timeZone,
		numberingSystem: a?.numberingSystem
	}) ?? String(e) });
}
function u(e, t) {
	if (e === t) return {
		start: 0,
		oldEnd: 0,
		newEnd: 0,
		delta: 0
	};
	let n = 0, r = Math.min(e.length, t.length);
	for (; n < r && e[n] === t[n];) n += 1;
	let i = e.length, a = t.length;
	for (; i > n && a > n && e[i - 1] === t[a - 1];) --i, --a;
	return {
		start: n,
		oldEnd: i,
		newEnd: a,
		delta: t.length - e.length
	};
}
function d(e, t, r) {
	if (e.length === 0 || t === r) return [...e];
	let { start: i, oldEnd: a, newEnd: o, delta: s } = u(t, r);
	return e.map((e) => {
		let c = n(e.start, t.length), { nextStart: l, nextEnd: u } = f(c, Math.max(c, n(e.end, t.length)), i, a, s, o);
		return l = n(l, r.length), u = Math.max(l, n(u, r.length)), {
			...e,
			start: l,
			end: u,
			quote: u > l ? r.slice(l, u) : e.quote ?? ""
		};
	});
}
function f(e, t, n, r, i, a) {
	let o = e, s = t;
	return t <= n || (e >= r ? (o = e + i, s = t + i) : (e > n && (o = Math.min(a, e)), s = t < r ? Math.max(o, a) : Math.max(o, t + i))), {
		nextStart: o,
		nextEnd: s
	};
}
function p(e, t) {
	if (!e) return [];
	let r = t.filter((e) => !e.resolved).map((t) => ({
		id: t.id,
		start: n(t.start, e.length),
		end: n(t.end, e.length)
	})).filter((e) => e.end > e.start);
	if (r.length === 0) return [{
		text: e,
		annotationIds: []
	}];
	let i = /* @__PURE__ */ new Set([0, e.length]);
	for (let e of r) i.add(e.start), i.add(e.end);
	let a = [...i].sort((e, t) => e - t), o = [];
	for (let t = 0; t < a.length - 1; t += 1) {
		let n = a[t], i = a[t + 1];
		if (i <= n) continue;
		let s = r.filter((e) => e.start <= n && e.end >= i).map((e) => e.id);
		o.push({
			text: e.slice(n, i),
			annotationIds: s
		});
	}
	return o;
}
// packages/components/dist/components/text-area/text-area-collab-diff.js
var m = 700;
function h(e) {
	if (!e) return [];
	let t = e.match(/[^\s]+|\s+/g);
	return t && t.length <= m ? t : e.split(/(?<=\n)/);
}
function g(e) {
	let t = [];
	for (let n of e) {
		if (!n.text) continue;
		let e = t.at(-1);
		e && e.kind === n.kind ? e.text += n.text : t.push({ ...n });
	}
	return t;
}
function _(e, t) {
	let n = e.length, r = t.length, i = [], a = new Int32Array((n + 1) * (r + 1)), o = r + 1;
	for (let i = n - 1; i >= 0; --i) for (let n = r - 1; n >= 0; --n) a[i * o + n] = e[i] === t[n] ? 1 + a[(i + 1) * o + (n + 1)] : Math.max(a[(i + 1) * o + n], a[i * o + (n + 1)]);
	let s = 0, c = 0;
	for (; s < n && c < r;) e[s] === t[c] ? (i.push({
		kind: "equal",
		text: e[s]
	}), s += 1, c += 1) : a[(s + 1) * o + c] >= a[s * o + (c + 1)] ? (i.push({
		kind: "delete",
		text: e[s]
	}), s += 1) : (i.push({
		kind: "insert",
		text: t[c]
	}), c += 1);
	for (; s < n;) i.push({
		kind: "delete",
		text: e[s]
	}), s += 1;
	for (; c < r;) i.push({
		kind: "insert",
		text: t[c]
	}), c += 1;
	return i;
}
function v(e, t) {
	let { start: n, oldEnd: r, newEnd: i } = u(e, t);
	return [
		{
			kind: "equal",
			text: e.slice(0, n)
		},
		{
			kind: "delete",
			text: e.slice(n, r)
		},
		{
			kind: "insert",
			text: t.slice(n, i)
		},
		{
			kind: "equal",
			text: e.slice(r)
		}
	];
}
function y(e, t) {
	if (e === t) return {
		fromValue: e,
		toValue: t,
		chunks: e ? [{
			kind: "equal",
			text: e
		}] : [],
		addedCount: 0,
		removedCount: 0,
		summary: "0 added, 0 removed"
	};
	let n = h(e), r = h(t), i = g(n.length * r.length <= 25e4 ? _(n, r) : v(e, t)), a = 0, o = 0;
	for (let e of i) e.kind === "insert" ? a += e.text.length : e.kind === "delete" && (o += e.text.length);
	return {
		fromValue: e,
		toValue: t,
		chunks: i,
		addedCount: a,
		removedCount: o,
		summary: `${a} added, ${o} removed`
	};
}
function b(e, t = 20) {
	let n = Math.max(1, Math.floor(t));
	return e.length <= n ? [...e] : e.slice(e.length - n);
}
// packages/components/dist/components/text-area/text-area-collab-remote.js
function x(e, t, n, r) {
	let { start: i, oldEnd: a, newEnd: o, delta: s } = u(e, t), c = w(n, r, i, a, o - i, s, t.length);
	return {
		value: t,
		selectionStart: c.start,
		selectionEnd: c.end,
		appliedStart: i,
		appliedEnd: a,
		insertedLength: o - i
	};
}
function S(e, t, r, i) {
	let a = n(t.start, e.length), o = Math.max(a, n(t.end, e.length)), s = t.text ?? "", c = e.slice(0, a) + s + e.slice(o), l = s.length - (o - a), u = w(r, i, a, o, s.length, l, c.length);
	return {
		value: c,
		selectionStart: u.start,
		selectionEnd: u.end,
		appliedStart: a,
		appliedEnd: o,
		insertedLength: s.length
	};
}
function C(e, t, r, i) {
	let a = n(t, e.length), o = Math.max(a, n(r, e.length));
	return typeof i.value == "string" ? x(e, i.value, a, o) : S(e, i, a, o);
}
function w(e, t, r, i, a, o, s) {
	let c = e, l = t;
	return i <= e ? (c = e + o, l = t + o) : r >= t || (e === t ? (c = r + a, l = c) : (c = e <= r ? e : r + a, l = t >= i ? t + o : r + a)), c = n(c, s), l = Math.max(c, n(l, s)), {
		start: c,
		end: l
	};
}
function T(e, t) {
	let r = t.map((t) => {
		let r = n(t.index, e.length), i = t.selectionEnd === void 0 ? r : Math.max(r, n(t.selectionEnd, e.length));
		return {
			...t,
			index: r,
			selectionEnd: i
		};
	}), i = /* @__PURE__ */ new Set([0, e.length]);
	for (let e of r) i.add(e.index), i.add(e.selectionEnd);
	let a = [...i].sort((e, t) => e - t), o = [];
	for (let t = 0; t < a.length; t += 1) {
		let n = a[t], i = r.filter((e) => e.index === n), s = a[t + 1], c = s === void 0 ? "" : e.slice(n, s), l = s !== void 0 && s > n ? r.filter((e) => e.index <= n && e.selectionEnd >= s) : [];
		(i.length > 0 || c.length > 0) && o.push({
			text: c,
			cursors: i,
			selectedBy: l
		});
	}
	return o;
}
// packages/components/dist/components/text-area/text-area-collab-mentions.js
function E(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) n.set(t.id, t);
	for (let e of t) for (let t of e.items ?? []) n.has(t.id) || n.set(t.id, t);
	return n;
}
function D(e, t, n, r, i) {
	let a = n.size > 0;
	for (let o of t) {
		if (e.slice(o.start, o.end) !== o.text) continue;
		i.push({
			start: o.start,
			end: o.end
		});
		let t = n.get(o.id), s = !!(t && t.label !== o.label), c = a && !t, l = r.get(o.id);
		l ? l.occurrences.push({
			start: o.start,
			end: o.end
		}) : r.set(o.id, {
			id: o.id,
			label: o.label,
			trigger: o.trigger,
			text: o.text,
			occurrences: [{
				start: o.start,
				end: o.end
			}],
			...s ? { renamed: !0 } : {},
			...c ? { deleted: !0 } : {},
			...t?.data ?? o.data ? { data: t?.data ?? o.data } : {}
		});
	}
}
function O(e, t, n) {
	let r = [], i = 0;
	for (; i < e.length;) {
		let a = e.indexOf(t, i);
		if (a === -1) break;
		let o = a + t.length, s = a > 0 ? e[a - 1] : "", c = o < e.length ? e[o] : "", l = (!s || /[\s([\]{}"'.,;:]/.test(s)) && (!c || /[\s.,;:!?)\]}'"]/.test(c)), u = n.some((e) => !(o <= e.start || a >= e.end));
		l && !u && (n.push({
			start: a,
			end: o
		}), r.push({
			start: a,
			end: o
		})), i = o;
	}
	return r;
}
function k(e, t, n, r, i) {
	let a = n.length > 0 ? n.map((e) => e.trigger) : ["@", "#"];
	for (let n of t) {
		let t = n.trigger ?? a[0] ?? "@", o = [`${t}${n.value ?? n.label}`, `${t}${n.label}`];
		for (let a of new Set(o)) if (!(!a || a.length <= t.length)) for (let o of O(e, a, i)) {
			let e = r.get(n.id);
			e ? e.occurrences.push(o) : r.set(n.id, {
				id: n.id,
				label: n.label,
				trigger: t,
				text: a,
				occurrences: [o],
				...n.data ? { data: n.data } : {}
			});
		}
	}
}
function A(e, t, n, r) {
	let i = E(n, r), a = /* @__PURE__ */ new Map(), o = [];
	D(e, t, i, a, o);
	let s = [...i.values()];
	return s.length > 0 && e.length > 0 && k(e, s, r, a, o), [...a.values()].map((e) => ({
		...e,
		occurrences: [...e.occurrences].sort((e, t) => e.start - t.start)
	}));
}
// packages/components/dist/components/text-area/text-area-collab-files.js
function j(e, t) {
	if (t === "preserve") return e;
	let n = e.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
	return t === "crlf" ? n.replace(/\n/g, "\r\n") : n;
}
function M(e, t) {
	if (t === "utf-16le") {
		let t = new Uint8Array(2 + e.length * 2);
		t[0] = 255, t[1] = 254;
		for (let n = 0; n < e.length; n += 1) {
			let r = e.charCodeAt(n);
			t[2 + n * 2] = r & 255, t[2 + n * 2 + 1] = r >> 8 & 255;
		}
		return t;
	}
	if (t === "iso-8859-1") {
		let t = new Uint8Array(e.length);
		for (let n = 0; n < e.length; n += 1) {
			let r = e.charCodeAt(n);
			t[n] = r <= 255 ? r : 63;
		}
		return t;
	}
	return new TextEncoder().encode(e);
}
function N(e, t = "utf-8") {
	let n = new Uint8Array(e), r = t.trim().toLowerCase(), i = r === "utf-16" || r === "utf-16le" ? "utf-16le" : r === "latin1" || r === "iso-8859-1" ? "iso-8859-1" : "utf-8", a;
	if (typeof TextDecoder < "u") try {
		a = new TextDecoder(i).decode(n);
	} catch {
		a = new TextDecoder("utf-8").decode(n);
	}
	else a = Array.from(n, (e) => String.fromCharCode(e)).join("");
	return a.replace(/^\uFEFF/, "");
}
function P(e) {
	if (!e) return [];
	try {
		let t = JSON.parse(e);
		if (Array.isArray(t)) return t.filter((e) => typeof e == "string");
	} catch {}
	return [];
}
function F(e, t, n = 10) {
	if (!t.trim()) return [...e];
	let r = Math.max(1, Math.floor(n));
	return [t, ...e.filter((e) => e !== t)].slice(0, r);
}
function I(e, t, n, r) {
	if (typeof Blob > "u" || typeof URL > "u" || typeof URL.createObjectURL != "function") return;
	let i = new Blob([t], { type: n }), a = URL.createObjectURL(i), o = e.createElement("a");
	o.href = a, o.download = r, o.style.display = "none", e.body.append(o), o.click(), o.remove(), typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(a);
}
// packages/components/dist/components/text-area/text-area-collaboration-helpers.js
var L = /* @__PURE__ */ e({
	DEFAULT_AUTOSAVE_MS: () => r,
	DEFAULT_LARGE_IMPORT_WARN_BYTES: () => o,
	DEFAULT_MAX_RECENT_VALUES: () => 10,
	DEFAULT_MAX_VERSIONS: () => 20,
	applyRemoteEditToText: () => C,
	buildAnnotationSegments: () => p,
	buildRemoteCursorSegments: () => T,
	computeTextDiff: () => y,
	computeTextEditDelta: () => u,
	decodeTextBytes: () => N,
	encodeTextBytes: () => M,
	formatSavedTimestamp: () => l,
	getNormalizedLineEndings: () => j,
	getReconciledAnnotations: () => d,
	getTextBytes: () => M,
	getVersionsWithinLimit: () => b,
	handleDownloadFile: () => I,
	normalizeAutosaveInterval: () => s,
	normalizeLineEndings: () => j,
	parseDraftRecord: () => c,
	parseRecentValuesStorage: () => P,
	pushRecentValue: () => F,
	reconcileAnnotations: () => d,
	resolveMentionsFromText: () => A,
	trimVersionsToLimit: () => b
});
export { s as _, I as a, i as b, A as c, y as d, b as f, c as g, d as h, M as i, C as l, l as m, F as n, P as o, p, j as r, N as s, L as t, T as u, o as v, a as y };
