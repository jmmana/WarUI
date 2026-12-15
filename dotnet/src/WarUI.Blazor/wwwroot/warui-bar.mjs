import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-sidebar-url.mjs";
// packages/components/dist/components/sidebar/features/bar.js
function r(r) {
	let i = (r.notifications ?? []).filter((e) => !e.read && !r.saved.read?.includes(e.id)).length;
	return e`<div class="bar">
    ${(r.quickActions ?? []).map((e) => r.button(e.shortcut ? `${e.label} (${e.shortcut})` : e.label, e.icon ?? e.label.slice(0, 1), () => r.change("action", e.id, { action: "quick" })))}
    ${r.notifications ? r.button(`${r.text("sidebarNotifications")} (${r.number(i)})`, `🔔${i ? r.number(i) : ""}`, () => {
		r.put("showNotifications", !r.ui.showNotifications);
	}) : t}
    ${n(r.helpHref) ? e`<a
            class="tool"
            href=${r.helpHref}
            aria-label=${r.text("sidebarHelp")}
            >?</a
          >` : t}
    ${r.customizable && !r.rail ? e`${r.button(r.text("sidebarEdit"), "✎", () => {
		r.editing = !r.editing;
	}, r.editing)}${r.editing ? e`${r.button(r.text("sidebarUndo"), "↶", () => r.undo())}${r.button(r.text("sidebarReset"), "⟲", () => r.reset())}` : t}` : t}
    ${r.pinnable && !r.floating ? r.button(r.text("sidebarPin"), "📌", () => {
		r.pinned = !r.pinned, r.save({ pinned: r.pinned }), r.notify();
	}, r.pinned) : t}
    ${r.floating ? r.button(r.text("sidebarClose"), "✕", () => r.close()) : r.closable ? r.button(r.text("sidebarClose"), "✕", () => {
		r.closed = !0, r.notify(), r.updateComplete.then(() => r.renderRoot.querySelector(".reopen")?.focus());
	}) : t}
  </div>`;
}
export { r as render };
