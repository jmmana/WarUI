import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-if-defined.mjs";
import { d as r } from "./warui-text-box-extras.mjs";
// packages/components/dist/components/text-box/features/actions.js
var i = (e) => e;
function a(t, r, a, o, s, c) {
	return e`<button
    type="button"
    class="action"
    part=${`action action-${r}`}
    aria-label=${a}
    aria-pressed=${n(c === void 0 ? void 0 : String(c))}
    ?disabled=${i(t).blocked}
    @mousedown=${(e) => e.preventDefault()}
    @click=${s}
  >
    <span aria-hidden="true">${o}</span>
  </button>`;
}
function o(e) {
	let t = new CustomEvent("war-clear", {
		bubbles: !0,
		composed: !0,
		cancelable: !0
	});
	e.dispatchEvent(t) && (e.clear(), e.focus());
}
async function s(e) {
	let t = i(e);
	try {
		await navigator.clipboard.writeText(t.text), t.copied = !0, t.emit("copy", { value: t.text }), setTimeout(() => {
			t.copied = !1;
		}, 1500);
	} catch {
		globalThis.process?.env?.NODE_ENV !== "production" && console.warn("WarTextBox: the clipboard is not available.");
	}
}
function c(n, c, l) {
	let u = i(n), d = (e) => u.localize.message(e);
	if (c === "start") return e`${n.clearable && u.text && !n.readonly && !u.blocked ? a(n, "clear", d("textBoxClear"), "×", () => o(n)) : t}${n.revealable && n.type === "password" ? a(n, "reveal", d(u.revealed ? "textBoxHide" : "textBoxShow"), u.revealed ? "◉" : "○", () => {
		u.revealed = !u.revealed;
	}, u.revealed) : t}${n.copyable ? a(n, "copy", d(u.copied ? "textBoxCopied" : "textBoxCopy"), "⧉", () => void s(n)) : t}`;
	let f = n.statusIcons ? l ? "⚠" : n.touched && u.text && n.validity.valid ? "✓" : "" : "";
	return e`${n.searchable ? a(n, "search", d("textBoxSearch"), "⌕", () => u.emit("search", { value: u.text })) : t}${r(n.actions ?? [], !!u.text, u.focused).map((e) => a(n, e.name, e.label, e.glyph, () => u.emit("action", {
		name: e.name,
		value: u.text
	})))}${f ? e`<span class="status" part="status-icon" aria-hidden="true">${f}</span>` : t}`;
}
export { o as clear, c as render };
