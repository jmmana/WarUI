import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/progress-bar/features/actions.js
function n(e, t) {
	let n = e, r = new CustomEvent("war-action", {
		detail: { action: t },
		bubbles: !0,
		composed: !0,
		cancelable: !0
	});
	e.dispatchEvent(r) && (e.onUsage?.("war-action", { action: t }), t === "retry" ? n.reset() : e[t]());
}
function r(r) {
	if (!r.controls) return t;
	let i = r, a = r.status === "active" ? i.state === "complete" ? [] : ["pause", "cancel"] : r.status === "paused" ? ["resume", "cancel"] : r.status === "success" ? [] : ["retry"];
	return e`<div class="actions" part="actions">
    ${a.map((t) => e`<button
          type="button"
          data-action=${t}
          ?disabled=${r.disabled}
          @click=${() => n(r, t)}
        >
          ${i.text(`progressBar${t[0]?.toUpperCase()}${t.slice(1)}`)}
        </button>`)}
  </div>`;
}
export { r as render };
