import { x as e } from "./warui-text-area-field-normalize.mjs";
// packages/components/dist/components/text-area/text-area-text-counting.js
function t(e, t = "en") {
	if (!e) return [];
	let n = Intl.Segmenter;
	if (typeof n == "function") {
		let r = new n(t || "en", { granularity: "grapheme" });
		return Array.from(r.segment(e), (e) => ({
			segment: e.segment,
			index: e.index
		}));
	}
	let r = [], i = 0;
	for (let t of e) r.push({
		segment: t,
		index: i
	}), i += t.length;
	return r;
}
function n(n, r, i = "en") {
	if (!n) return 0;
	switch (r) {
		case "grapheme": return t(n, i).length;
		case "codepoint": return Array.from(n).length;
		case "utf16": return n.length;
		case "byte": return e.encode(n).length;
	}
}
function r(e, t, n, r = "en") {
	return !e || t <= 0 ? {
		sliced: "",
		overflow: e,
		splitIndex: 0
	} : n === "grapheme" ? i(e, t, r) : n === "codepoint" ? a(e, t) : n === "utf16" ? o(e, t) : s(e, t, r);
}
function i(e, n, r) {
	let i = t(e, r);
	if (i.length <= n) return {
		sliced: e,
		overflow: "",
		splitIndex: e.length
	};
	let a = i[n].index;
	return {
		sliced: e.slice(0, a),
		overflow: e.slice(a),
		splitIndex: a
	};
}
function a(e, t) {
	let n = Array.from(e);
	if (n.length <= t) return {
		sliced: e,
		overflow: "",
		splitIndex: e.length
	};
	let r = n.slice(0, t).join("");
	return {
		sliced: r,
		overflow: e.slice(r.length),
		splitIndex: r.length
	};
}
function o(e, t) {
	if (e.length <= t) return {
		sliced: e,
		overflow: "",
		splitIndex: e.length
	};
	let n = t, r = e.charCodeAt(n - 1), i = e.charCodeAt(n);
	return r >= 55296 && r <= 56319 && i >= 56320 && i <= 57343 && --n, {
		sliced: e.slice(0, n),
		overflow: e.slice(n),
		splitIndex: n
	};
}
function s(n, r, i) {
	let a = t(n, i), o = 0;
	for (let t of a) {
		let i = e.encode(t.segment).length;
		if (o + i > r) {
			let e = t.index;
			return {
				sliced: n.slice(0, e),
				overflow: n.slice(e),
				splitIndex: e
			};
		}
		o += i;
	}
	return {
		sliced: n,
		overflow: "",
		splitIndex: n.length
	};
}
function c(e, t = "en") {
	if (!e.trim()) return 0;
	let n = 0, r = e.replace(/(?:https?:\/\/|www\.)\S+/gi, () => (n += 1, " "));
	if (!r.trim()) return n;
	let i = Intl.Segmenter;
	if (typeof i == "function") {
		let e = new i(t || "en", { granularity: "word" }), a = 0;
		for (let t of e.segment(r)) t.isWordLike && (a += 1);
		return n + a;
	}
	return n + r.trim().split(/\s+/).filter(Boolean).length;
}
function l(e) {
	return e ? e.split(/\r\n|\r|\n/) : [];
}
function u(e) {
	return e.length === 0 ? 0 : l(e).length;
}
function d(e, t = 200) {
	return e <= 0 ? {
		bucket: "zero",
		minutes: 0
	} : e < t ? {
		bucket: "under-one",
		minutes: 1
	} : {
		bucket: "minutes",
		minutes: Math.max(1, Math.ceil(e / t))
	};
}
// packages/components/dist/components/text-area/text-area-presentation-normalize.js
var f = 5e4, p = /* @__PURE__ */ new Set([
	"sm",
	"md",
	"lg"
]), m = /* @__PURE__ */ new Set([
	"compact",
	"comfortable",
	"spacious"
]), h = /* @__PURE__ */ new Set([
	"outlined",
	"filled",
	"underline",
	"borderless"
]), g = /* @__PURE__ */ new Set([
	"auto",
	"styled",
	"native",
	"hidden"
]), _ = /* @__PURE__ */ new Set([
	"header",
	"footer",
	"both"
]);
function v(e) {
	let t = e?.trim().toLowerCase();
	return t && p.has(t) ? t : "md";
}
function y(e) {
	let t = e?.trim().toLowerCase();
	return t && m.has(t) ? t : "comfortable";
}
function b(e) {
	let t = e?.trim().toLowerCase();
	return t === "underlined" ? "underline" : t && h.has(t) ? t : "outlined";
}
function x(e) {
	let t = e?.trim().toLowerCase();
	return t && g.has(t) ? t : "auto";
}
function S(e) {
	let t = e?.trim().toLowerCase();
	return t && _.has(t) ? t : "header";
}
function C(e, t) {
	if (!e || typeof e == "boolean") return {
		headerItems: [],
		footerItems: [],
		showHeaderSlot: t === "header" || t === "both",
		showFooterSlot: t === "footer" || t === "both"
	};
	if (typeof e == "string") {
		let t = S(e);
		return {
			headerItems: [],
			footerItems: [],
			showHeaderSlot: t === "header" || t === "both",
			showFooterSlot: t === "footer" || t === "both"
		};
	}
	if (Array.isArray(e)) {
		let n = S(t);
		return {
			headerItems: n === "header" || n === "both" ? e : [],
			footerItems: n === "footer" || n === "both" ? e : [],
			showHeaderSlot: n === "header" || n === "both",
			showFooterSlot: n === "footer" || n === "both"
		};
	}
	let n = e, r = S(n.position ?? t), i = Array.isArray(n.items) ? n.items : [], a = Array.isArray(n.footerItems) ? n.footerItems : [];
	return {
		headerItems: r === "header" || r === "both" ? i : [],
		footerItems: a.length > 0 ? a : r === "footer" || r === "both" ? i : [],
		showHeaderSlot: r === "header" || r === "both",
		showFooterSlot: a.length > 0 || r === "footer" || r === "both"
	};
}
// packages/components/dist/components/text-area/text-area-presentation-send-keys.js
function w(e, t) {
	if (e === !1) return "none";
	if (e === !0) return "enter";
	if (typeof e == "string") {
		let t = e.trim().toLowerCase();
		if (t === "enter" || t === "mod-enter" || t === "ctrl-enter" || t === "meta-enter" || t === "shift-enter" || t === "none") return t;
		if (t === "true" || t === "") return "enter";
		if (t === "false" || t === "off") return "none";
	}
	return t ? "enter" : "none";
}
function T(e, t) {
	if (t === "none" || e.key !== "Enter") return !1;
	let n = e.ctrlKey || e.metaKey;
	switch (t) {
		case "enter": return !e.shiftKey && !n && !e.altKey;
		case "shift-enter": return e.shiftKey && !n && !e.altKey;
		case "mod-enter": return n && !e.shiftKey && !e.altKey;
		case "ctrl-enter": return e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
		case "meta-enter": return e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
		default: return !1;
	}
}
// packages/components/dist/components/text-area/text-area-a11y-types.js
function E(e) {
	return e === "off" || e === "verbose" || e === "brief" ? e : "brief";
}
function D(e) {
	return e === "visible" || e === "assistive" || e === "hidden" ? e : e === "sr-only" ? "assistive" : "hidden";
}
function O(e) {
	return e === "reduce" || e === "full" || e === "auto" ? e : "auto";
}
// packages/components/dist/components/text-area/text-area-a11y-line-items.js
function k(e) {
	let t = [{
		id: "select-text",
		pointerAction: "Drag pointer to select text",
		keys: ["Shift+ArrowKeys", "Ctrl/Cmd+A"],
		steps: ["Move caret with Arrow keys", "Hold Shift with Arrow keys to adjust selection, or press Ctrl/Cmd+A to select all"],
		label: "Select text: Shift+Arrow keys or Ctrl/Cmd+A"
	}];
	return e.resizeEnabled && t.push({
		id: "resize-drag",
		pointerAction: "Drag resize handle",
		keys: [
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight",
			"Home"
		],
		buttonLabel: "Resize text area",
		steps: [
			"Tab to the Resize text area handle",
			"Press Arrow keys to adjust height or width",
			"Press Home to reset size or Escape to cancel"
		],
		label: "Resize: Tab to Resize handle, then use Arrow keys or Home"
	}), (e.attachable || e.dropText) && t.push({
		id: "file-drop",
		pointerAction: "Drag and drop file onto field",
		keys: [
			"Enter",
			"Space",
			"Ctrl/Cmd+V"
		],
		buttonLabel: "Upload file",
		steps: ["Tab to the Upload or Attach file button", "Press Enter or Space to browse files, or paste with Ctrl/Cmd+V"],
		label: "Upload or drop file: Activate Upload/Attach button with Enter or Space"
	}), e.hasTooltip && t.push({
		id: "hover-tooltip",
		pointerAction: "Hover to read tooltip",
		keys: [
			"Tab",
			"F1",
			"Alt+H",
			"Escape"
		],
		steps: ["Focus the text area or press F1 / Alt+H to open details", "Press Escape to dismiss without leaving the field"],
		label: "Tooltip details: Focus field or press F1 / Alt+H; Escape to dismiss"
	}), (e.clearable || e.copyButton || e.fullscreenEnabled || e.hasToolbar) && t.push({
		id: "action-buttons",
		pointerAction: "Click toolbar or corner actions",
		keys: [
			"Tab",
			"Enter",
			"Space"
		],
		steps: ["Tab to the desired action button", "Press Enter or Space to trigger the action"],
		label: "Actions: Tab to any action button and press Enter or Space"
	}), e.hasSnippets && t.push({
		id: "snippet-placeholders",
		pointerAction: "Click placeholder ranges to fill template",
		keys: [
			"Tab",
			"Shift+Tab",
			"Escape"
		],
		steps: ["Insert a template from the Templates button or shortcut", "Press Tab to jump to each placeholder, Escape when finished"],
		label: "Template placeholders: Tab for next placeholder, Escape to finish"
	}), t;
}
function A(e, t) {
	let n = Math.max(0, Math.min(t, e.length)), r = 0;
	for (let t = 0; t < n; t += 1) e.charCodeAt(t) === 10 && (r += 1);
	return r;
}
function j(e, t) {
	if (t <= 0) return 0;
	let n = 0;
	for (let r = 0; r < e.length; r += 1) if (e.charCodeAt(r) === 10 && (n += 1, n === t)) return r + 1;
	return e.length;
}
function M(e) {
	let t = /^(#{1,6})\s+(.+)$/.exec(e.trim());
	if (t) return {
		level: t[1].length,
		group: `Heading ${t[1].length}`
	};
	let n = /^(\s+)/.exec(e);
	if (n) {
		let e = n[1].replace(/\t/g, "  ").length, t = Math.min(6, 1 + Math.floor(e / 2));
		return t > 1 ? {
			level: t,
			group: `Indent level ${t}`
		} : { level: 1 };
	}
	return { level: 1 };
}
function N(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r += 1) t?.has(r) || n.push({
		index: r,
		text: e[r] ?? ""
	});
	return n;
}
function P(e) {
	let t = e.value.split("\n"), n = F(e), r = N(t, e.hiddenLineIndices), i = r.length;
	return r.map((t, r) => {
		let a = t.index + 1, o = n.get(a), s = e.maxLineLength !== void 0 && t.text.length > e.maxLineLength, c = e.maxLines !== void 0 && a > e.maxLines, l = o?.tone === "error" || s || c, u = l ? "error" : o?.tone === "warning" ? "warning" : t.text.length === 0 ? "empty" : "normal", { level: d, group: f } = M(t.text);
		return {
			index: t.index,
			lineNumber: a,
			name: `Line ${a}`,
			value: t.text,
			length: t.text.length,
			position: r + 1,
			setSize: i,
			role: "listitem",
			active: t.index === e.activeLineIndex,
			invalid: l,
			level: d,
			group: f,
			state: u,
			hidden: !1
		};
	});
}
function F(e) {
	let t = /* @__PURE__ */ new Map();
	if (e.gutterMarkers && typeof e.gutterMarkers == "object") for (let [n, r] of Object.entries(e.gutterMarkers)) {
		let e = Number(n);
		r && Number.isInteger(e) && e > 0 && t.set(e, r);
	}
	return t;
}
function I(e, t, n = 100) {
	if (e.length <= n) return e;
	let r = Math.max(0, e.findIndex((e) => e.index === t)), i = Math.floor(n / 2), a = Math.max(0, r - i);
	return a + n > e.length && (a = Math.max(0, e.length - n)), e.slice(a, a + n);
}
// packages/components/dist/components/text-area/text-area-a11y-changes.js
function L(e) {
	return {
		value: e.value,
		lines: e.value.split("\n"),
		charCount: n(e.value, e.countMode),
		lineCount: u(e.value),
		error: e.error,
		disabled: e.disabled,
		readOnly: e.readOnly,
		attachmentsCount: e.attachmentsCount
	};
}
function R(e, t, n) {
	let r = [];
	return e.value !== t.value && B(z(e, t), t, e, r), e.error !== t.error && r.push(t.error ? `error: "${t.error}"` : "validation error cleared"), e.disabled !== t.disabled && r.push(t.disabled ? "now disabled" : "enabled again"), e.readOnly !== t.readOnly && r.push(t.readOnly ? "now read-only" : "editable again"), e.attachmentsCount !== t.attachmentsCount && r.push(`attachments changed from ${e.attachmentsCount} to ${t.attachmentsCount}`), r.length === 0 ? {
		summary: "No changes.",
		changed: !1
	} : {
		summary: `${n.trim() || "Text area"}: ${r.join("; ")}.`,
		changed: !0
	};
}
function z(e, t) {
	let n = Math.min(e.lines.length, t.lines.length), r = [];
	for (let i = 0; i < n; i += 1) {
		let n = e.lines[i] ?? "", a = t.lines[i] ?? "";
		if (n !== a) {
			let e = a.length - n.length, t = e >= 0 ? `+${e}` : `${e}`;
			r.push(`line ${i + 1} changed (${t} chars, ${n.length} to ${a.length})`);
		}
	}
	if (t.lines.length > e.lines.length) {
		let n = t.lines.length - e.lines.length, i = e.lines.length + 1, a = t.lines.length, o = n === 1 ? `line ${i}` : `lines ${i}–${a}`;
		r.push(`added ${n} ${n === 1 ? "line" : "lines"} (${o})`);
	} else if (t.lines.length < e.lines.length) {
		let n = e.lines.length - t.lines.length, i = t.lines.length + 1, a = e.lines.length, o = n === 1 ? `line ${i}` : `lines ${i}–${a}`;
		r.push(`removed ${n} ${n === 1 ? "line" : "lines"} (${o})`);
	}
	return r;
}
function B(e, t, n, r) {
	let i = e.slice(0, 3), a = e.length - i.length, o = t.charCount - n.charCount, s = o >= 0 ? `+${o}` : `${o}`;
	i.length > 0 ? r.push(`${i.join("; ")}${a > 0 ? `; and ${a} more line changes` : ""} (total ${t.charCount} chars, ${s})`) : r.push(`text updated (${s} chars, total ${t.charCount})`);
}
export { c as C, l as E, n as S, r as T, C as _, k as a, u as b, E as c, T as d, w as f, v as g, x as h, j as i, O as l, y as m, R as n, P as o, f as p, A as r, I as s, L as t, D as u, S as v, t as w, d as x, b as y };
