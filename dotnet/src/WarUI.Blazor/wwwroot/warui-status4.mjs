import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/window/features/status.js
var r = (e) => e, i = e`
  :host([frameless]) {
    border: 0;
    background: transparent;
    box-shadow: none;
  }
  :host([frameless]) header {
    background: transparent;
  }
  :host([frameless]) header > :not(slot, .titles),
  :host([frameless]) .heading,
  :host([frameless]) .subtitle {
    display: none;
  }
  :host([density='compact']) {
    --war-window-header-padding: 0 4px;
    --war-window-padding: 6px;
    --war-window-target: 24px;
  }
  :host([density='spacious']) {
    --war-window-header-padding: 10px 14px;
    --war-window-padding: 20px;
    --war-window-target: 40px;
  }
  :host([grips]) .se,
  :host([grips]) .sw,
  :host([grips]) .ne,
  :host([grips]) .nw {
    border: 2px solid var(--war-color-focus-ring);
    background: var(--war-color-surface);
  }
  .badge {
    padding: 0 6px;
    border: 1px solid;
    border-radius: 999px;
    font-size: 0.8em;
  }
  .busy {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 8px;
    background: color-mix(in srgb, var(--war-color-surface) 88%, transparent);
  }
  .ask {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-block-end: 2px solid var(--war-color-focus-ring);
  }
`;
function a(e) {
	return t`${e.badge ? t`<span class="badge" part="badge">${e.badge}</span>` : n}${e.dirty ? t`<span class="badge" part="dirty" title="*">*</span>` : n}`;
}
function o(e, i) {
	let a = r(e);
	return a.asking ? t`<div class="ask" role="alertdialog" aria-label=${i ?? ""}>
        <span>${e.dirtyMessage || a.text("windowDiscard")}</span>
        <button type="button" @click=${() => a.answer?.(!0)}>
          ${a.text("windowDiscardYes")}
        </button>
        <button type="button" @click=${() => a.answer?.(!1)}>
          ${a.text("windowKeep")}
        </button>
      </div>` : n;
}
function s(e) {
	let i = r(e);
	return e.busy ? t`<div class="busy" part="busy" role="status">
        <progress></progress>
        <span>${e.busyMessage || i.text("windowLoading")}</span>
        <button
          type="button"
          @click=${() => {
		e.busy = !1, i.emit("busy-cancel", { cause: "user" });
	}}
        >
          ${i.text("windowCancel")}
        </button>
      </div>` : n;
}
function c(e, r, i) {
	return r === "badges" ? a(e) : r === "ask" ? o(e, i) : r === "busy" ? s(e) : e.diagnosticsPanel ? t`<pre part="diagnostics" class="alt">
${JSON.stringify(e.diagnostics())}</pre>` : n;
}
export { c as render, i as styles };
