import { t as e } from "./warui-rolldown-runtime.mjs";
import { t } from "./warui-text-area-field-normalize.mjs";
// packages/components/dist/components/text-area/text-area-editing-types.js
var n = 100, r = 1048576, i = 5e3, a = 12, o = [
	"",
	"🏻",
	"🏼",
	"🏽",
	"🏾",
	"🏿"
], s = [
	{
		char: "😀",
		name: "Grinning face",
		shortcodes: ["grinning", "smile"],
		category: "smileys"
	},
	{
		char: "😄",
		name: "Smiling face with open mouth",
		shortcodes: ["grin", "happy"],
		category: "smileys"
	},
	{
		char: "😊",
		name: "Smiling face with smiling eyes",
		shortcodes: ["blush"],
		category: "smileys"
	},
	{
		char: "😉",
		name: "Winking face",
		shortcodes: ["wink"],
		category: "smileys"
	},
	{
		char: "😍",
		name: "Smiling face with heart eyes",
		shortcodes: ["heart_eyes"],
		category: "smileys"
	},
	{
		char: "🤔",
		name: "Thinking face",
		shortcodes: ["thinking", "hmm"],
		category: "smileys"
	},
	{
		char: "🎉",
		name: "Party popper",
		shortcodes: ["tada", "party"],
		category: "objects"
	},
	{
		char: "🚀",
		name: "Rocket",
		shortcodes: ["rocket", "launch"],
		category: "objects"
	},
	{
		char: "🔥",
		name: "Fire",
		shortcodes: ["fire", "lit"],
		category: "objects"
	},
	{
		char: "✨",
		name: "Sparkles",
		shortcodes: ["sparkles"],
		category: "objects"
	},
	{
		char: "❤️",
		name: "Heart symbol",
		shortcodes: ["heart", "love"],
		category: "symbols"
	},
	{
		char: "💡",
		name: "Light bulb",
		shortcodes: ["bulb", "idea"],
		category: "objects"
	},
	{
		char: "📌",
		name: "Pushpin",
		shortcodes: ["pushpin", "pin"],
		category: "objects"
	},
	{
		char: "📝",
		name: "Memo",
		shortcodes: ["memo", "note"],
		category: "objects"
	},
	{
		char: "🐛",
		name: "Bug",
		shortcodes: ["bug"],
		category: "objects"
	},
	{
		char: "✅",
		name: "Check mark button",
		shortcodes: ["check", "done"],
		category: "symbols"
	},
	{
		char: "⚠️",
		name: "Warning sign",
		shortcodes: ["warning", "warn"],
		category: "symbols"
	},
	{
		char: "ℹ️",
		name: "Information symbol",
		shortcodes: ["info"],
		category: "symbols"
	},
	{
		char: "⭐",
		name: "Star",
		shortcodes: ["star"],
		category: "symbols"
	},
	{
		char: "👍",
		name: "Thumbs up",
		shortcodes: ["thumbsup", "+1"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "👎",
		name: "Thumbs down",
		shortcodes: ["thumbsdown", "-1"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "👋",
		name: "Waving hand",
		shortcodes: ["wave", "hello"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "👏",
		name: "Clapping hands",
		shortcodes: ["clap"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "🙏",
		name: "Folded hands",
		shortcodes: ["pray", "thanks"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "🙌",
		name: "Raising hands",
		shortcodes: ["raised_hands"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "👌",
		name: "OK hand",
		shortcodes: ["ok_hand"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "💪",
		name: "Flexed biceps",
		shortcodes: ["muscle", "strong"],
		category: "gestures",
		supportsSkinTone: !0
	},
	{
		char: "✓",
		name: "Check mark",
		shortcodes: ["checkmark"],
		category: "symbols"
	},
	{
		char: "→",
		name: "Rightwards arrow",
		shortcodes: ["arrow_right", "->"],
		category: "symbols"
	},
	{
		char: "←",
		name: "Leftwards arrow",
		shortcodes: ["arrow_left", "<-"],
		category: "symbols"
	},
	{
		char: "•",
		name: "Bullet point",
		shortcodes: ["bullet"],
		category: "symbols"
	},
	{
		char: "©",
		name: "Copyright sign",
		shortcodes: ["copyright", "c"],
		category: "symbols"
	},
	{
		char: "™",
		name: "Trade mark sign",
		shortcodes: ["tm"],
		category: "symbols"
	},
	{
		char: "€",
		name: "Euro sign",
		shortcodes: ["euro"],
		category: "symbols"
	},
	{
		char: "£",
		name: "Pound sign",
		shortcodes: ["pound"],
		category: "symbols"
	},
	{
		char: "°",
		name: "Degree sign",
		shortcodes: ["degree"],
		category: "symbols"
	},
	{
		char: "—",
		name: "Em dash",
		shortcodes: ["emdash"],
		category: "symbols"
	},
	{
		char: "…",
		name: "Horizontal ellipsis",
		shortcodes: ["ellipsis"],
		category: "symbols"
	}
];
// packages/components/dist/components/text-area/text-area-editing-mentions.js
function c(e) {
	return typeof e != "number" || !Number.isFinite(e) ? 100 : Math.max(0, Math.floor(e));
}
function l(e) {
	return e === "preserve" || e === "reset" || e === "record" ? e : "record";
}
function u(e) {
	return e === "indent" ? "indent" : "focus";
}
function d(e, t) {
	let n = typeof e == "string" ? e.split(",").map((e) => e.trim()).filter(Boolean) : Array.isArray(e) ? e.slice() : [];
	if (n.length === 0 && t) return [{ trigger: "@" }, { trigger: "#" }];
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let e of n) {
		let t = typeof e == "string" ? e.trim() ? { trigger: e.trim() } : void 0 : e && typeof e.trigger == "string" && e.trigger.trim() ? {
			...e,
			trigger: e.trigger.trim()
		} : void 0;
		t && !r.has(t.trigger) && (r.add(t.trigger), i.push(t));
	}
	return i;
}
function f(e, t, n) {
	if (n.length === 0 || t <= 0 || t > e.length) return;
	let r = e.slice(0, t), i;
	for (let e of n) {
		let n = r.lastIndexOf(e.trigger);
		if (n === -1) continue;
		let a = n > 0 ? r[n - 1] : "";
		if (a && !/[\s([\]{}"'.,;:]/.test(a)) continue;
		let o = r.slice(n + e.trigger.length);
		if (!e.allowSpaces && /\s/.test(o) || /[\r\n]/.test(o)) continue;
		let s = e.minQueryLength ?? 0;
		o.length < s || (!i || n > i.startIndex) && (i = {
			triggerConfig: e,
			query: o,
			startIndex: n,
			endIndex: t
		});
	}
	return i;
}
function p(e, t, n) {
	let r = t.trim().toLowerCase();
	return e.filter((e) => e.trigger && e.trigger !== n ? !1 : !r || [
		e.label,
		e.value ?? "",
		e.description ?? "",
		e.id
	].join(" ").toLowerCase().includes(r));
}
function m(e, t) {
	if (e.length === 0 || !t) return [];
	let n = [], r = 0;
	for (let i of e) {
		if (t.slice(i.start, i.end) === i.text) {
			n.push(i), r = Math.max(r, i.end);
			continue;
		}
		let e = t.indexOf(i.text, r);
		e !== -1 && (n.push({
			...i,
			start: e,
			end: e + i.text.length
		}), r = e + i.text.length);
	}
	return n;
}
// packages/components/dist/components/text-area/text-area-editing-snippets.js
function h(e, t) {
	if (!e.supportsSkinTone) return e.char;
	let n = o[Math.max(0, Math.min(o.length - 1, Math.floor(t)))] ?? "";
	return `${e.char}${n}`;
}
function g(e) {
	let t = e.trim().toLowerCase();
	return t ? s.filter((e) => e.name.toLowerCase().includes(t) || e.shortcodes.some((e) => e.toLowerCase().includes(t)) || e.char === t) : [...s];
}
function _(e, t, n = 0) {
	if (t <= 2 || t > e.length) return;
	let r = e.slice(0, t).match(/(?:^|[\s(])(:([a-z0-9_+\-<>]+):)$/i);
	if (!r) return;
	let i = r[1], a = r[2].toLowerCase(), o = s.find((e) => e.shortcodes.some((e) => e.toLowerCase() === a));
	if (!o) return;
	let c = h(o, n), l = t - i.length;
	return {
		text: `${e.slice(0, l)}${c}${e.slice(t)}`,
		caret: l + c.length,
		entry: o,
		inserted: c
	};
}
function v(e, t) {
	let n = [], r = "", i = 0, a = /\{\{([a-zA-Z0-9_-]+)(?::([^}]*))?\}\}|\$\{(\d+):([^}]*)\}|\$(\d+)/g, o;
	for (; (o = a.exec(e)) !== null;) {
		r += e.slice(i, o.index);
		let a = o[1] ?? `field${o[3] ?? o[5] ?? "1"}`, s = (o[2] ?? o[4] ?? "") || a, c = t + r.length;
		r += s;
		let l = c + s.length;
		n.push({
			name: a,
			defaultValue: s,
			start: c,
			end: l
		}), i = o.index + o[0].length;
	}
	return r += e.slice(i), {
		text: r,
		placeholders: n
	};
}
function y(e, t, n) {
	if (t <= 0 || n.length === 0) return;
	let r = e.slice(0, t);
	for (let e of n) {
		let n = e.shortcut?.trim();
		if (!n || /^(?:ctrl|alt|meta|shift)\+/i.test(n) || !r.endsWith(n)) continue;
		let i = t - n.length, a = i > 0 ? r[i - 1] : "";
		if (!a || /\s/.test(a)) return {
			snippet: e,
			start: i,
			end: t
		};
	}
}
// packages/components/dist/components/text-area/text-area-editing-find.js
function b(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function x(e, t, n = {}) {
	if (!e || !t) return [];
	let r = n.regex ? t : b(t);
	n.wholeWord && (r = `\\b(?:${r})\\b`);
	let i = n.caseSensitive ? "gu" : "giu", a;
	try {
		a = new RegExp(r, i);
	} catch {
		return [];
	}
	let o = [], s;
	for (; (s = a.exec(e)) !== null;) {
		let e = s.index, t = e + s[0].length;
		if (t > e && o.push({
			start: e,
			end: t
		}), s[0].length === 0 && (a.lastIndex += 1), o.length >= 5e3) break;
	}
	return o;
}
function S(e, t, n, r = {}) {
	let i = x(e, t, r);
	if (i.length === 0) return {
		text: e,
		count: 0
	};
	let a = "", o = 0;
	for (let t of i) a += e.slice(o, t.start), a += n, o = t.end;
	return a += e.slice(o), {
		text: a,
		count: i.length
	};
}
// packages/components/dist/components/text-area/text-area-editing-text-shortcuts.js
function C(e, n, r, i, a) {
	let o = t(n, e.length), s = Math.max(o, t(r, e.length)), c = e.slice(o, s);
	if (o >= i.length && e.slice(o - i.length, o) === i && e.slice(s, s + a.length) === a) return {
		text: e.slice(0, o - i.length) + c + e.slice(s + a.length),
		selectionStart: o - i.length,
		selectionEnd: s - i.length
	};
	if (c.length >= i.length + a.length && c.startsWith(i) && c.endsWith(a)) {
		let t = c.slice(i.length, c.length - a.length);
		return {
			text: e.slice(0, o) + t + e.slice(s),
			selectionStart: o,
			selectionEnd: o + t.length
		};
	}
	let l = `${e.slice(0, o)}${i}${c}${a}${e.slice(s)}`;
	return o === s ? {
		text: l,
		selectionStart: o + i.length,
		selectionEnd: o + i.length
	} : {
		text: l,
		selectionStart: o + i.length,
		selectionEnd: s + i.length
	};
}
function w(e, t, n) {
	if (t !== n) return;
	let r = e.lastIndexOf("\n", Math.max(0, t - 1)) + 1, i = e.slice(r, t), a = i.match(/^(\s*)([-*+])\s+\[([ xX])\]\s(.*)$/);
	if (a) {
		let [, i, o, , s] = a;
		if (!s.trim() && (e[t] === "\n" || t === e.length)) return {
			text: `${e.slice(0, r)}${e.slice(t)}`,
			caret: r
		};
		let c = `\n${i}${o} [ ] `;
		return {
			text: `${e.slice(0, t)}${c}${e.slice(n)}`,
			caret: t + c.length
		};
	}
	let o = i.match(/^(\s*)([-*+])\s(.*)$/);
	if (o) {
		let [, i, a, s] = o;
		if (!s.trim() && (e[t] === "\n" || t === e.length)) return {
			text: `${e.slice(0, r)}${e.slice(t)}`,
			caret: r
		};
		let c = `\n${i}${a} `;
		return {
			text: `${e.slice(0, t)}${c}${e.slice(n)}`,
			caret: t + c.length
		};
	}
	let s = i.match(/^(\s*)(\d+)([.)])\s(.*)$/);
	if (s) {
		let [, i, a, o, c] = s;
		if (!c.trim() && (e[t] === "\n" || t === e.length)) return {
			text: `${e.slice(0, r)}${e.slice(t)}`,
			caret: r
		};
		let l = `\n${i}${Number.parseInt(a, 10) + 1}${o} `;
		return {
			text: `${e.slice(0, t)}${l}${e.slice(n)}`,
			caret: t + l.length
		};
	}
	let c = i.match(/^(\s*>\s?)(.*)$/);
	if (c) {
		let [, i, a] = c;
		if (!a.trim() && (e[t] === "\n" || t === e.length)) return {
			text: `${e.slice(0, r)}${e.slice(t)}`,
			caret: r
		};
		let o = `\n${i}`;
		return {
			text: `${e.slice(0, t)}${o}${e.slice(n)}`,
			caret: t + o.length
		};
	}
}
function T(e, n, r, i, a) {
	let o = t(n, e.length), s = Math.max(o, t(r, e.length));
	if (!a && o === s) {
		let t = `${e.slice(0, o)}${i}${e.slice(s)}`, n = o + i.length;
		return {
			text: t,
			selectionStart: n,
			selectionEnd: n
		};
	}
	let c = e.lastIndexOf("\n", Math.max(0, o - 1)) + 1, l = e.indexOf("\n", s), u = l === -1 ? e.length : l, d = e.slice(c, u).split("\n"), f = 0, p = 0, m = d.map((e, t) => {
		if (!a) return t === 0 && (f = i.length), p += i.length, `${i}${e}`;
		let n = E(e, i);
		return t === 0 && (f = -n), p -= n, e.slice(n);
	}), h = e.slice(0, c) + m.join("\n") + e.slice(u), g = Math.max(c, o + f);
	return {
		text: h,
		selectionStart: g,
		selectionEnd: Math.max(g, s + p)
	};
}
function E(e, t) {
	let n = 0;
	return n = e.startsWith(t) ? t.length : e.startsWith("	") ? 1 : e.match(/^ {1,2}/)?.[0].length ?? 0, n;
}
function D(e, t) {
	let n = e;
	n = O(t, n);
	let r = !1;
	if (typeof t.maxLength == "number" && Number.isFinite(t.maxLength) && t.maxLength >= 0) {
		let e = Math.floor(t.maxLength);
		if (n.length > e) {
			let t = e, i = n.charCodeAt(t - 1), a = n.charCodeAt(t);
			i >= 55296 && i <= 56319 && a >= 56320 && a <= 57343 && --t, n = n.slice(0, t), r = !0;
		}
	}
	return {
		text: n,
		changed: n !== e,
		truncated: r
	};
}
function O(e, t) {
	if (e.stripHtml && (t = t.replace(/<[^>]+>/g, "")), e.stripControlChars !== !1 && (t = t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")), e.normalizeLineEndings) {
		let n = e.normalizeLineEndings === "crlf" ? "\r\n" : "\n";
		t = t.replace(/\r\n|\r|\n/g, n);
	}
	return e.smartQuotesToPlain && (t = t.replace(/[\u201C\u201D\u00AB\u00BB\u201E]/g, "\"").replace(/[\u2018\u2019]/g, "'").replace(/\u2014/g, "--").replace(/\u2013/g, "-").replace(/\u2026/g, "...")), e.collapseWhitespace && (t = t.replace(/[^\S\r\n]+/g, " ").replace(/(\r?\n){3,}/g, "$1$1")), e.trim && (t = t.trim()), t;
}
// packages/components/dist/components/text-area/text-area-editing-typography.js
function k(e) {
	let t = e.split("-")[0]?.toLowerCase() ?? "en";
	return t === "es" || t === "fr" ? {
		doubleOpen: "«",
		doubleClose: "»",
		singleOpen: "‘",
		singleClose: "’"
	} : t === "de" ? {
		doubleOpen: "„",
		doubleClose: "“",
		singleOpen: "‚",
		singleClose: "‘"
	} : {
		doubleOpen: "“",
		doubleClose: "”",
		singleOpen: "‘",
		singleClose: "’"
	};
}
function A(e, t, n, r) {
	if (t.length !== e.length + 1 || n < 1 || n > t.length) return;
	let i = t[n - 1], a = t.slice(0, n - 1), o = t.slice(n), s = k(r);
	if (i === "\"") {
		let e = a.length === 0 || /[\s([{\-\u2013\u2014]/.test(a.at(-1)) ? s.doubleOpen : s.doubleClose;
		return {
			text: `${a}${e}${o}`,
			caret: n,
			start: n - 1,
			original: "\"",
			replaced: e
		};
	}
	if (i === "'") {
		let e = a.length === 0 || /[\s([{\-\u2013\u2014]/.test(a.at(-1)) ? s.singleOpen : s.singleClose;
		return {
			text: `${a}${e}${o}`,
			caret: n,
			start: n - 1,
			original: "'",
			replaced: e
		};
	}
	if (i === "-" && a.endsWith("-")) {
		let e = n - 2;
		return {
			text: `${t.slice(0, e)}—${o}`,
			caret: e + 1,
			start: e,
			original: "--",
			replaced: "—"
		};
	}
	if (i === "." && a.endsWith("..")) {
		let e = n - 3;
		return {
			text: `${t.slice(0, e)}…${o}`,
			caret: e + 1,
			start: e,
			original: "...",
			replaced: "…"
		};
	}
}
function j(e) {
	return e.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}
function M(e, t) {
	let n = j(t);
	if (n.length === 0) return !1;
	let r = e.name.toLowerCase(), i = e.type.toLowerCase();
	return n.some((e) => {
		if (e === "*/*") return !0;
		if (e.startsWith(".")) return r.endsWith(e);
		if (e.endsWith("/*")) {
			let t = e.slice(0, e.length - 1);
			return i.startsWith(t);
		}
		return i === e;
	});
}
function N(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${Math.round(e / 1024)} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
function P() {
	return [
		{
			keys: "Ctrl/Cmd+B",
			action: "Wrap selection with **bold**"
		},
		{
			keys: "Ctrl/Cmd+I",
			action: "Wrap selection with *italic*"
		},
		{
			keys: "Ctrl/Cmd+E",
			action: "Wrap selection with `code`"
		},
		{
			keys: "Ctrl/Cmd+K",
			action: "Wrap selection as [link](url)"
		},
		{
			keys: "Ctrl/Cmd+Shift+S",
			action: "Wrap selection with ~~strikethrough~~"
		},
		{
			keys: "Ctrl/Cmd+]",
			action: "Indent selected lines"
		},
		{
			keys: "Ctrl/Cmd+[",
			action: "Outdent selected lines"
		},
		{
			keys: "Enter (in list)",
			action: "Continue or exit list item"
		}
	];
}
function F(e, t, n, r, i) {
	if (!e || i === "discrete" || e.groupKind !== i || r - e.timestamp > 600) return !1;
	let a = t.length - e.value.length;
	if (i === "insert" && a === 1) {
		let r = t.slice(Math.max(0, n - 1), n);
		return !r || /\s/.test(r) ? !1 : n === e.selectionEnd + 1;
	}
	return i === "delete" && a === -1 ? n === e.selectionStart - 1 || n === e.selectionStart : !1;
}
// packages/components/dist/components/text-area/text-area-editing-helpers.js
var I = /* @__PURE__ */ e({
	DEFAULT_DROP_MAX_BYTES: () => r,
	DEFAULT_HISTORY_LIMIT: () => 100,
	EMOJI_SKIN_TONES: () => o,
	HISTORY_GROUP_WINDOW_MS: () => 600,
	MAX_EMOJI_RECENTS: () => 12,
	MAX_FIND_MATCHES: () => i,
	WAR_TEXT_AREA_EMOJIS: () => s,
	applyShortcodeAtCaret: () => _,
	applySkinTone: () => h,
	applySmartTypography: () => A,
	applyWrapShortcut: () => C,
	cleanPastedText: () => D,
	continueListOnEnter: () => w,
	detectMentionTrigger: () => f,
	expandSnippetBody: () => v,
	filterEmojis: () => g,
	filterMentionItems: () => p,
	findTextMatches: () => x,
	formatByteSize: () => N,
	getFilteredEmojis: () => g,
	getFormattingShortcutDocs: () => P,
	getNormalizedMentionTriggers: () => d,
	getReconciledMentionTokens: () => m,
	getTypographyQuotePair: () => k,
	indentSelectedLines: () => T,
	isAcceptedDropFile: () => M,
	matchSnippetShortcut: () => y,
	normalizeHistoryLimit: () => c,
	normalizeHistoryProgrammatic: () => l,
	normalizeMentionTriggers: () => d,
	normalizeTabBehavior: () => u,
	parseAcceptTokens: () => j,
	reconcileMentionTokens: () => m,
	replaceAllTextMatches: () => S,
	replaceShortcodeAtCaret: () => _,
	shouldCoalesceHistoryEdit: () => F
});
export { u as C, a as D, n as E, f as S, r as T, p as _, M as a, c as b, D as c, x as d, _ as f, y as g, v as h, P as i, w as l, g as m, A as n, T as o, h as p, N as r, C as s, I as t, S as u, d as v, o as w, l as x, m as y };
