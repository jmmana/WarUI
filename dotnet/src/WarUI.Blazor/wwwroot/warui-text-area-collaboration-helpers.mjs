import { t as e } from "./warui-rolldown-runtime.mjs";
import { t } from "./warui-text-area-field-normalize.mjs";
import { c as n } from "./warui-text-area-i18n-helpers.mjs";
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
function l(e, t, r, i, a) {
	if (!(a?.calendar || a?.timeZone || a?.dateFormat)) {
		let n = Math.max(0, Math.floor((t - e) / 1e3));
		if (n < 10) return i("textAreaSaveSavedJustNow");
		if (n < 60) return i("textAreaSaveSavedSecondsAgo", { seconds: n });
		let r = Math.floor(n / 60);
		if (r < 60) return i("textAreaSaveSavedMinutesAgo", { minutes: r });
	}
	return i("textAreaSaveSavedAt", { time: n(e, {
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
function d(e, n, r) {
	if (e.length === 0 || n === r) return [...e];
	let { start: i, oldEnd: a, newEnd: o, delta: s } = u(n, r);
	return e.map((e) => {
		let c = t(e.start, n.length), { nextStart: l, nextEnd: u } = f(c, Math.max(c, t(e.end, n.length)), i, a, s, o);
		return l = t(l, r.length), u = Math.max(l, t(u, r.length)), {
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
function p(e, n) {
	if (!e) return [];
	let r = n.filter((e) => !e.resolved).map((n) => ({
		id: n.id,
		start: t(n.start, e.length),
		end: t(n.end, e.length)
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
	let n = h(e), r = h(t), i = n.length, a = r.length, o = [];
	if (i * a <= 25e4) {
		let e = new Int32Array((i + 1) * (a + 1)), t = a + 1;
		for (let o = i - 1; o >= 0; --o) for (let i = a - 1; i >= 0; --i) e[o * t + i] = n[o] === r[i] ? 1 + e[(o + 1) * t + (i + 1)] : Math.max(e[(o + 1) * t + i], e[o * t + (i + 1)]);
		let s = 0, c = 0;
		for (; s < i && c < a;) n[s] === r[c] ? (o.push({
			kind: "equal",
			text: n[s]
		}), s += 1, c += 1) : e[(s + 1) * t + c] >= e[s * t + (c + 1)] ? (o.push({
			kind: "delete",
			text: n[s]
		}), s += 1) : (o.push({
			kind: "insert",
			text: r[c]
		}), c += 1);
		for (; s < i;) o.push({
			kind: "delete",
			text: n[s]
		}), s += 1;
		for (; c < a;) o.push({
			kind: "insert",
			text: r[c]
		}), c += 1;
	} else {
		let { start: n, oldEnd: r, newEnd: i } = u(e, t);
		o = [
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
	let s = g(o), c = 0, l = 0;
	for (let e of s) e.kind === "insert" ? c += e.text.length : e.kind === "delete" && (l += e.text.length);
	return {
		fromValue: e,
		toValue: t,
		chunks: s,
		addedCount: c,
		removedCount: l,
		summary: `${c} added, ${l} removed`
	};
}
function v(e, t = 20) {
	let n = Math.max(1, Math.floor(t));
	return e.length <= n ? [...e] : e.slice(e.length - n);
}
// packages/components/dist/components/text-area/text-area-collab-remote.js
function y(e, n, r, i) {
	let a = t(n, e.length), o = Math.max(a, t(r, e.length));
	if (typeof i.value == "string") {
		let t = i.value, { start: n, oldEnd: r, newEnd: s, delta: c } = u(e, t), l = b(a, o, n, r, s - n, c, t.length);
		return {
			value: t,
			selectionStart: l.start,
			selectionEnd: l.end,
			appliedStart: n,
			appliedEnd: r,
			insertedLength: s - n
		};
	}
	let s = t(i.start, e.length), c = Math.max(s, t(i.end, e.length)), l = i.text ?? "", d = e.slice(0, s) + l + e.slice(c), f = l.length - (c - s), p = b(a, o, s, c, l.length, f, d.length);
	return {
		value: d,
		selectionStart: p.start,
		selectionEnd: p.end,
		appliedStart: s,
		appliedEnd: c,
		insertedLength: l.length
	};
}
function b(e, n, r, i, a, o, s) {
	let c = e, l = n;
	return i <= e ? (c = e + o, l = n + o) : r >= n || (e === n ? (c = r + a, l = c) : (c = e <= r ? e : r + a, l = n >= i ? n + o : r + a)), c = t(c, s), l = Math.max(c, t(l, s)), {
		start: c,
		end: l
	};
}
function x(e, n) {
	let r = n.map((n) => {
		let r = t(n.index, e.length), i = n.selectionEnd === void 0 ? r : Math.max(r, t(n.selectionEnd, e.length));
		return {
			...n,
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
function S(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	for (let e of n) i.set(e.id, e);
	for (let e of r) for (let t of e.items ?? []) i.has(t.id) || i.set(t.id, t);
	let a = [...i.values()], o = a.length > 0, s = /* @__PURE__ */ new Map(), c = [];
	for (let n of t) {
		if (e.slice(n.start, n.end) !== n.text) continue;
		c.push({
			start: n.start,
			end: n.end
		});
		let t = i.get(n.id), r = !!(t && t.label !== n.label), a = o && !t, l = s.get(n.id);
		l ? l.occurrences.push({
			start: n.start,
			end: n.end
		}) : s.set(n.id, {
			id: n.id,
			label: n.label,
			trigger: n.trigger,
			text: n.text,
			occurrences: [{
				start: n.start,
				end: n.end
			}],
			...r ? { renamed: !0 } : {},
			...a ? { deleted: !0 } : {},
			...t?.data ?? n.data ? { data: t?.data ?? n.data } : {}
		});
	}
	if (a.length > 0 && e.length > 0) {
		let t = r.length > 0 ? r.map((e) => e.trigger) : ["@", "#"];
		for (let n of a) {
			let r = n.trigger ?? t[0] ?? "@", i = [`${r}${n.value ?? n.label}`, `${r}${n.label}`];
			for (let t of new Set(i)) {
				if (!t || t.length <= r.length) continue;
				let i = 0;
				for (; i < e.length;) {
					let a = e.indexOf(t, i);
					if (a === -1) break;
					let o = a + t.length, l = a > 0 ? e[a - 1] : "", u = o < e.length ? e[o] : "", d = (!l || /[\s([\]{}"'.,;:]/.test(l)) && (!u || /[\s.,;:!?)\]}'"]/.test(u)), f = c.some((e) => !(o <= e.start || a >= e.end));
					if (d && !f) {
						c.push({
							start: a,
							end: o
						});
						let e = s.get(n.id);
						e ? e.occurrences.push({
							start: a,
							end: o
						}) : s.set(n.id, {
							id: n.id,
							label: n.label,
							trigger: r,
							text: t,
							occurrences: [{
								start: a,
								end: o
							}],
							...n.data ? { data: n.data } : {}
						});
					}
					i = o;
				}
			}
		}
	}
	return [...s.values()].map((e) => ({
		...e,
		occurrences: [...e.occurrences].sort((e, t) => e.start - t.start)
	}));
}
// packages/components/dist/components/text-area/text-area-collab-files.js
function C(e, t) {
	if (t === "preserve") return e;
	let n = e.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
	return t === "crlf" ? n.replace(/\n/g, "\r\n") : n;
}
function w(e, t) {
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
function T(e, t = "utf-8") {
	let n = new Uint8Array(e), r = t.trim().toLowerCase(), i = r === "utf-16" || r === "utf-16le" ? "utf-16le" : r === "latin1" || r === "iso-8859-1" ? "iso-8859-1" : "utf-8", a;
	if (typeof TextDecoder < "u") try {
		a = new TextDecoder(i).decode(n);
	} catch {
		a = new TextDecoder("utf-8").decode(n);
	}
	else a = Array.from(n, (e) => String.fromCharCode(e)).join("");
	return a.replace(/^\uFEFF/, "");
}
function E(e) {
	if (!e) return [];
	try {
		let t = JSON.parse(e);
		if (Array.isArray(t)) return t.filter((e) => typeof e == "string");
	} catch {}
	return [];
}
function D(e, t, n = 10) {
	if (!t.trim()) return [...e];
	let r = Math.max(1, Math.floor(n));
	return [t, ...e.filter((e) => e !== t)].slice(0, r);
}
function O(e, t, n, r) {
	if (typeof Blob > "u" || typeof URL > "u" || typeof URL.createObjectURL != "function") return;
	let i = new Blob([t], { type: n }), a = URL.createObjectURL(i), o = e.createElement("a");
	o.href = a, o.download = r, o.style.display = "none", e.body.append(o), o.click(), o.remove(), typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(a);
}
// packages/components/dist/components/text-area/text-area-collaboration-helpers.js
var k = /* @__PURE__ */ e({
	DEFAULT_AUTOSAVE_MS: () => r,
	DEFAULT_LARGE_IMPORT_WARN_BYTES: () => o,
	DEFAULT_MAX_RECENT_VALUES: () => 10,
	DEFAULT_MAX_VERSIONS: () => 20,
	applyRemoteEditToText: () => y,
	buildAnnotationSegments: () => p,
	buildRemoteCursorSegments: () => x,
	computeTextDiff: () => _,
	computeTextEditDelta: () => u,
	decodeTextBytes: () => T,
	encodeTextBytes: () => w,
	formatSavedTimestamp: () => l,
	getNormalizedLineEndings: () => C,
	getReconciledAnnotations: () => d,
	getTextBytes: () => w,
	getVersionsWithinLimit: () => v,
	handleDownloadFile: () => O,
	normalizeAutosaveInterval: () => s,
	normalizeLineEndings: () => C,
	parseDraftRecord: () => c,
	parseRecentValuesStorage: () => E,
	pushRecentValue: () => D,
	reconcileAnnotations: () => d,
	resolveMentionsFromText: () => S,
	trimVersionsToLimit: () => v
});
export { s as _, O as a, i as b, S as c, _ as d, v as f, c as g, d as h, w as i, y as l, l as m, D as n, E as o, p, C as r, T as s, k as t, x as u, o as v, a as y };
