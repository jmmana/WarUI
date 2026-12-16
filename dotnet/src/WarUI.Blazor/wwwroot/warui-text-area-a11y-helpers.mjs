import { a as e, o as t, s as n } from "./warui-text-area-helpers.mjs";
// packages/components/dist/components/text-area/text-area-presentation-helpers.js
var r = 500, i = 5e4, a = /* @__PURE__ */ new Set([
	"sm",
	"md",
	"lg"
]), o = /* @__PURE__ */ new Set([
	"compact",
	"comfortable",
	"spacious"
]), s = /* @__PURE__ */ new Set([
	"outlined",
	"filled",
	"underline",
	"borderless"
]), c = /* @__PURE__ */ new Set([
	"auto",
	"styled",
	"native",
	"hidden"
]), l = /* @__PURE__ */ new Set([
	"header",
	"footer",
	"both"
]);
function u(e) {
	let t = e?.trim().toLowerCase();
	return t && a.has(t) ? t : "md";
}
function d(e) {
	let t = e?.trim().toLowerCase();
	return t && o.has(t) ? t : "comfortable";
}
function f(e) {
	let t = e?.trim().toLowerCase();
	return t === "underlined" ? "underline" : t && s.has(t) ? t : "outlined";
}
function p(e) {
	let t = e?.trim().toLowerCase();
	return t && c.has(t) ? t : "auto";
}
function m(e) {
	let t = e?.trim().toLowerCase();
	return t && l.has(t) ? t : "header";
}
function h(e, t) {
	if (!e || typeof e == "boolean") return {
		headerItems: [],
		footerItems: [],
		showHeaderSlot: t === "header" || t === "both",
		showFooterSlot: t === "footer" || t === "both"
	};
	if (typeof e == "string") {
		let t = m(e);
		return {
			headerItems: [],
			footerItems: [],
			showHeaderSlot: t === "header" || t === "both",
			showFooterSlot: t === "footer" || t === "both"
		};
	}
	if (Array.isArray(e)) {
		let n = m(t);
		return {
			headerItems: n === "header" || n === "both" ? e : [],
			footerItems: n === "footer" || n === "both" ? e : [],
			showHeaderSlot: n === "header" || n === "both",
			showFooterSlot: n === "footer" || n === "both"
		};
	}
	let n = e, r = m(n.position ?? t), i = Array.isArray(n.items) ? n.items : [], a = Array.isArray(n.footerItems) ? n.footerItems : [];
	return {
		headerItems: r === "header" || r === "both" ? i : [],
		footerItems: a.length > 0 ? a : r === "footer" || r === "both" ? i : [],
		showHeaderSlot: r === "header" || r === "both",
		showFooterSlot: a.length > 0 || r === "footer" || r === "both"
	};
}
var g = {
	query: [
		{
			id: "keyword",
			pattern: /\b(?:SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|ORDER|BY|GROUP|HAVING|LIMIT|AS|JOIN|ON|LIKE)\b/gi,
			token: "keyword",
			decoration: "underline"
		},
		{
			id: "string",
			pattern: /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g,
			token: "string",
			decoration: "none"
		},
		{
			id: "number",
			pattern: /\b\d+(?:\.\d+)?\b/g,
			token: "number",
			decoration: "none"
		},
		{
			id: "mention",
			pattern: /(?:^|\s)(@[A-Za-z0-9_.-]+)/g,
			token: "mention",
			decoration: "pill"
		}
	],
	mentions: [{
		id: "mention",
		pattern: /@[A-Za-z0-9_.-]+/g,
		token: "mention",
		decoration: "pill"
	}, {
		id: "hashtag",
		pattern: /#[A-Za-z0-9_-]+/g,
		token: "hashtag",
		decoration: "underline"
	}],
	markdown: [
		{
			id: "code",
			pattern: /`[^`\n]+`/g,
			token: "operator",
			decoration: "pill"
		},
		{
			id: "mention",
			pattern: /@[A-Za-z0-9_.-]+/g,
			token: "mention",
			decoration: "underline"
		},
		{
			id: "hashtag",
			pattern: /#[A-Za-z0-9_-]+/g,
			token: "hashtag",
			decoration: "underline"
		},
		{
			id: "url",
			pattern: /https?:\/\/[^\s)]+/g,
			token: "url",
			decoration: "underline"
		}
	]
};
function _(e) {
	try {
		if (e instanceof RegExp) {
			let t = Array.from(new Set(`${e.flags}g`.replace(/[^dgimsuvy]/g, "").split(""))).join("");
			return new RegExp(e.source, t);
		}
		return e ? new RegExp(e, "g") : void 0;
	} catch {
		return;
	}
}
function v(t, n) {
	if (!n) return {
		active: !1,
		spans: []
	};
	if (!t) return {
		active: !0,
		spans: []
	};
	let a = t.length > i ? t.slice(0, i) : t;
	if (typeof n == "function") return {
		active: !0,
		spans: (n(a) ?? []).slice(0, r).map((t) => ({
			start: e(t.start, a.length),
			end: e(t.end, a.length),
			token: t.token ?? "accent",
			decoration: t.decoration ?? "underline",
			label: t.label
		})).filter((e) => e.end > e.start)
	};
	let o = [];
	Array.isArray(n) ? o = n : n === !0 ? o = g.markdown : typeof n == "string" && (o = g[n.trim().toLowerCase()] ?? g.markdown);
	let s = [];
	for (let e of o) {
		if (!e || e.pattern === void 0) continue;
		let t = _(e.pattern);
		if (!t) continue;
		let n;
		for (; (n = t.exec(a)) !== null;) {
			let i = n.index, a = n[0];
			n[1] !== void 0 && a.startsWith(" ") && (i += a.indexOf(n[1]), a = n[1]);
			let o = i + a.length;
			if (o > i && s.push({
				start: i,
				end: o,
				token: e.token ?? "accent",
				decoration: e.decoration ?? "underline",
				label: e.label
			}), n[0].length === 0 && (t.lastIndex += 1), s.length >= r) break;
		}
		if (s.length >= r) break;
	}
	return {
		active: !0,
		spans: s
	};
}
function y(t, n) {
	if (!t) return [];
	let r = n.map((n) => ({
		start: e(n.start, t.length),
		end: e(n.end, t.length),
		token: n.token ?? "accent",
		decoration: n.decoration ?? "underline",
		label: n.label
	})).filter((e) => e.end > e.start).sort((e, t) => e.start - t.start || e.end - t.end);
	if (r.length === 0) return [{ text: t }];
	let i = [], a = 0;
	for (let e of r) {
		let n = Math.max(a, e.start);
		n >= e.end || (n > a && i.push({ text: t.slice(a, n) }), i.push({
			text: t.slice(n, e.end),
			token: e.token,
			decoration: e.decoration,
			label: e.label
		}), a = e.end);
	}
	return a < t.length && i.push({ text: t.slice(a) }), i;
}
function b(e, t) {
	return (e ? e.split(/\r\n|\r|\n/) : [""]).map((e, n) => {
		let r = n + 1;
		return {
			lineNumber: r,
			text: e,
			marker: t?.[r]
		};
	});
}
function x(e, t) {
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
function S(e, t) {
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
function C(e) {
	return e === "off" || e === "verbose" || e === "brief" ? e : "brief";
}
function w(e) {
	return e === "visible" || e === "assistive" || e === "hidden" ? e : e === "sr-only" ? "assistive" : "hidden";
}
function T(e) {
	return e === "reduce" || e === "full" || e === "auto" ? e : "auto";
}
function E(e, t, n) {
	if (!t) return "";
	let r = e, i = n ?? void 0;
	return t.split(/\s+/).filter(Boolean).map((e) => {
		let t = typeof r?.getElementById == "function" ? r.getElementById(e) : null;
		return t?.textContent ? t.textContent.trim() : (typeof i?.getElementById == "function" ? i.getElementById(e) : null)?.textContent?.trim() ?? "";
	}).filter(Boolean).join(" ");
}
function D(e) {
	return e.ariaLabelledbyText?.trim() || e.label?.trim() || e.ariaLabel?.trim() || e.title?.trim() || e.fallback;
}
function O(e) {
	let t = [], n = [];
	e.required && n.push("required"), e.disabled && n.push("disabled"), e.readOnly && n.push("read-only");
	let r = n.length ? `${e.name} (${n.join(", ")})` : e.name;
	if (t.push(r), e.value.length === 0) t.push("Empty");
	else {
		let n = e.charCount === 1 ? "1 character" : `${e.charCount} characters`, r = e.lineCount === 1 ? "1 line" : `${e.lineCount} lines`;
		if (t.push(`${n}, ${r}`), e.includeExcerpt !== !1) {
			let n = e.value.replace(/\s+/g, " ").trim();
			if (n) {
				let r = n.length > 160 ? `${n.slice(0, 160)}… (${e.value.length} total characters)` : n;
				t.push(`Text: "${r}"`);
			}
		}
	}
	let i = [];
	return e.minLength !== void 0 && i.push(`min ${e.minLength} characters`), e.maxLength !== void 0 && i.push(`max ${e.maxLength} characters`), e.softLimit !== void 0 && i.push(`recommended max ${e.softLimit} characters`), e.hardLimit !== void 0 && i.push(`hard limit ${e.hardLimit} characters`), e.maxLines !== void 0 && i.push(`max ${e.maxLines} lines`), e.maxLineLength !== void 0 && i.push(`max ${e.maxLineLength} characters per line`), i.length > 0 && t.push(`Limits: ${i.join(", ")}`), e.error ? t.push(`Error: ${e.error}`) : e.warning ? t.push(`Warning: ${e.warning}`) : e.success && t.push(`Status: ${e.success}`), e.hint && t.push(e.hint), e.externalDescription && t.push(e.externalDescription), `${t.join(". ")}.`;
}
function k(e) {
	let t = [{
		id: "type",
		keys: [
			"Printable keys",
			"Enter",
			"Backspace"
		],
		action: "Edit text",
		description: "Type, insert new lines, and delete text natively (IME composition respected)",
		note: "Native browser editing; never intercepted during IME composition"
	}, {
		id: "select",
		keys: ["Shift+ArrowKeys", "Ctrl/Cmd+A"],
		action: "Select text",
		description: "Extend or select all text without dragging",
		pointerAction: "Drag across text to select"
	}];
	if (e.tabBehavior === "indent" ? t.push({
		id: "indent",
		keys: ["Tab", "Shift+Tab"],
		action: "Indent or outdent lines",
		description: "Indent or outdent selected lines; press Escape first to move focus"
	}, {
		id: "escape-tab",
		keys: ["Escape"],
		action: "Release Tab focus trap",
		description: "Allow the next Tab key press to move focus out of the text area"
	}) : t.push({
		id: "focus-next",
		keys: ["Tab", "Shift+Tab"],
		action: "Move focus",
		description: "Move focus to the next or previous interactive control"
	}), e.historyEnabled && t.push({
		id: "undo",
		keys: ["Ctrl/Cmd+Z"],
		action: "Undo",
		description: "Revert the last edit step"
	}, {
		id: "redo",
		keys: ["Ctrl/Cmd+Shift+Z", "Ctrl+Y"],
		action: "Redo",
		description: "Reapply the last undone edit step"
	}), e.findEnabled && t.push({
		id: "find",
		keys: ["Ctrl/Cmd+F", "Ctrl/Cmd+H"],
		action: "Find and replace",
		description: "Open the in-field find and replace bar",
		note: "Only active when find-enabled is set so browser find stays intact otherwise"
	}), e.shortcutsEnabled && t.push({
		id: "bold",
		keys: ["Ctrl/Cmd+B"],
		action: "Bold",
		description: "Wrap selection with **"
	}, {
		id: "italic",
		keys: ["Ctrl/Cmd+I"],
		action: "Italic",
		description: "Wrap selection with *"
	}, {
		id: "code",
		keys: ["Ctrl/Cmd+E"],
		action: "Inline code",
		description: "Wrap selection with backticks"
	}, {
		id: "link",
		keys: ["Ctrl/Cmd+K"],
		action: "Insert link",
		description: "Wrap selection as a Markdown link"
	}), e.sendMode !== "none") {
		let n = e.sendMode === "enter" ? "Enter" : e.sendMode === "shift-enter" ? "Shift+Enter" : e.sendMode === "ctrl-enter" ? "Ctrl+Enter" : e.sendMode === "meta-enter" ? "Cmd+Enter" : "Ctrl/Cmd+Enter";
		t.push({
			id: "send",
			keys: [n],
			action: "Send message",
			description: "Submit the current message"
		});
	}
	return e.resizeEnabled && t.push({
		id: "resize",
		keys: [
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight"
		],
		action: "Resize text area",
		description: "Resize height or width when focused on the resize handle",
		pointerAction: "Drag resize handle"
	}, {
		id: "resize-reset",
		keys: ["Home"],
		action: "Reset size",
		description: "Restore default dimensions when focused on the resize handle"
	}), e.hasTooltip && t.push({
		id: "tooltip",
		keys: ["F1", "Alt+H"],
		action: "Toggle tooltip",
		description: "Show or hide tooltip details; press Escape to dismiss",
		pointerAction: "Hover field for tooltip"
	}), (e.emojiPicker || e.snippetsEnabled || e.fullscreenEnabled || e.hasTooltip || e.inlineEditing || e.findEnabled) && t.push({
		id: "dismiss",
		keys: ["Escape"],
		action: "Dismiss popup or cancel",
		description: "Close open menus, tooltips, find bar, or fullscreen without losing text"
	}), t;
}
function A(e) {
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
function j(e, t) {
	let n = Math.max(0, Math.min(t, e.length)), r = 0;
	for (let t = 0; t < n; t += 1) e.charCodeAt(t) === 10 && (r += 1);
	return r;
}
function M(e, t) {
	if (t <= 0) return 0;
	let n = 0;
	for (let r = 0; r < e.length; r += 1) if (e.charCodeAt(r) === 10 && (n += 1, n === t)) return r + 1;
	return e.length;
}
function N(e) {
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
function P(e) {
	let t = e.value.split("\n"), n = /* @__PURE__ */ new Map();
	if (e.gutterMarkers && typeof e.gutterMarkers == "object") for (let [t, r] of Object.entries(e.gutterMarkers)) {
		let e = Number(t);
		r && Number.isInteger(e) && e > 0 && n.set(e, r);
	}
	let r = [];
	for (let n = 0; n < t.length; n += 1) e.hiddenLineIndices?.has(n) || r.push({
		index: n,
		text: t[n] ?? ""
	});
	let i = r.length;
	return r.map((t, r) => {
		let a = t.index + 1, o = n.get(a), s = e.maxLineLength !== void 0 && t.text.length > e.maxLineLength, c = e.maxLines !== void 0 && a > e.maxLines, l = o?.tone === "error" || s || c, u = l ? "error" : o?.tone === "warning" ? "warning" : t.text.length === 0 ? "empty" : "normal", { level: d, group: f } = N(t.text);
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
function F(e, t, n = 100) {
	if (e.length <= n) return e;
	let r = Math.max(0, e.findIndex((e) => e.index === t)), i = Math.floor(n / 2), a = Math.max(0, r - i);
	return a + n > e.length && (a = Math.max(0, e.length - n)), e.slice(a, a + n);
}
function I(e) {
	return {
		value: e.value,
		lines: e.value.split("\n"),
		charCount: n(e.value, e.countMode),
		lineCount: t(e.value),
		error: e.error,
		disabled: e.disabled,
		readOnly: e.readOnly,
		attachmentsCount: e.attachmentsCount
	};
}
function L(e, t, n) {
	let r = [];
	if (e.value !== t.value) {
		let n = Math.min(e.lines.length, t.lines.length), i = [];
		for (let r = 0; r < n; r += 1) {
			let n = e.lines[r] ?? "", a = t.lines[r] ?? "";
			if (n !== a) {
				let e = a.length - n.length, t = e >= 0 ? `+${e}` : `${e}`;
				i.push(`line ${r + 1} changed (${t} chars, ${n.length} to ${a.length})`);
			}
		}
		if (t.lines.length > e.lines.length) {
			let n = t.lines.length - e.lines.length, r = e.lines.length + 1, a = t.lines.length, o = n === 1 ? `line ${r}` : `lines ${r}–${a}`;
			i.push(`added ${n} ${n === 1 ? "line" : "lines"} (${o})`);
		} else if (t.lines.length < e.lines.length) {
			let n = e.lines.length - t.lines.length, r = t.lines.length + 1, a = e.lines.length, o = n === 1 ? `line ${r}` : `lines ${r}–${a}`;
			i.push(`removed ${n} ${n === 1 ? "line" : "lines"} (${o})`);
		}
		let a = i.slice(0, 3), o = i.length - a.length, s = t.charCount - e.charCount, c = s >= 0 ? `+${s}` : `${s}`;
		a.length > 0 ? r.push(`${a.join("; ")}${o > 0 ? `; and ${o} more line changes` : ""} (total ${t.charCount} chars, ${c})`) : r.push(`text updated (${c} chars, total ${t.charCount})`);
	}
	return e.error !== t.error && r.push(t.error ? `error: "${t.error}"` : "validation error cleared"), e.disabled !== t.disabled && r.push(t.disabled ? "now disabled" : "enabled again"), e.readOnly !== t.readOnly && r.push(t.readOnly ? "now read-only" : "editable again"), e.attachmentsCount !== t.attachmentsCount && r.push(`attachments changed from ${e.attachmentsCount} to ${t.attachmentsCount}`), r.length === 0 ? {
		summary: "No changes.",
		changed: !1
	} : {
		summary: `${n.trim() || "Text area"}: ${r.join("; ")}.`,
		changed: !0
	};
}
export { f as C, m as S, h as T, b as _, j as a, p as b, C as c, D as d, E as f, v as g, y as h, O as i, T as l, F as m, k as n, M as o, L as p, P as r, I as s, A as t, w as u, S as v, x as w, u as x, d as y };
