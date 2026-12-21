import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-sidebar-url.mjs";
// packages/components/dist/components/sidebar/features/bar.js
function r(n) {
	return n.customizable && !n.rail ? e`${n.button(n.text("sidebarEdit"), "✎", () => {
		n.editing = !n.editing;
	}, n.editing)}${n.editing ? e`${n.button(n.text("sidebarUndo"), "↶", () => n.undo())}${n.button(n.text("sidebarReset"), "⟲", () => n.reset())}` : t}` : t;
}
function i(e) {
	return e.floating ? e.button(e.text("sidebarClose"), "✕", () => e.close()) : e.closable ? e.button(e.text("sidebarClose"), "✕", () => {
		e.closed = !0, e.notify(), e.updateComplete.then(() => e.renderRoot.querySelector(".reopen")?.focus());
	}) : t;
}
function a(e) {
	return e.pinnable && !e.floating ? e.button(e.text("sidebarPin"), "📌", () => {
		e.pinned = !e.pinned, e.save({ pinned: e.pinned }), e.notify();
	}, e.pinned) : t;
}
function o(o) {
	let s = (o.notifications ?? []).filter((e) => !e.read && !o.saved.read?.includes(e.id)).length;
	return e`<div class="bar">
${(o.quickActions ?? []).map((e) => o.button(e.shortcut ? `${e.label} (${e.shortcut})` : e.label, e.icon ?? e.label.slice(0, 1), () => o.change("action", e.id, { action: "quick" })))}
${o.notifications ? o.button(`${o.text("sidebarNotifications")} (${o.number(s)})`, `🔔${s ? o.number(s) : ""}`, () => {
		o.put("showNotifications", !o.ui.showNotifications);
	}) : t}
${n(o.helpHref) ? e`<a
class="tool"
href=${o.helpHref}
aria-label=${o.text("sidebarHelp")}
>?</a
>` : t}
${r(o)} ${a(o)}
${i(o)}
</div>`;
}
export { o as render };
