import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-alert-dialog-i18n.mjs";
// packages/components/dist/components/alert-dialog/features/timers.js
var i = (e) => e, a = e`
  button[data-holding] {
    outline: 3px dashed var(--_accent);
  }
  .undo {
    position: fixed;
    inset-inline: 1rem;
    inset-block-end: 1rem;
    z-index: var(--war-z-modal, 1000);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    max-inline-size: 24rem;
    margin-inline: auto;
    padding: 0.5rem 1rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
`;
function o(e) {
	let t = i(e);
	t.waitingDelay = e.testMode ? 0 : e.confirmDelay, t.waitingDelay && t.later("delay", () => {
		t.waitingDelay = 0, t.requestUpdate();
	}, t.waitingDelay);
}
function s(e) {
	let t = i(e);
	t.sessionLeft = e.sessionSeconds, t.sessionLeft && c(e);
}
function c(e) {
	let t = i(e);
	t.later("session", () => {
		t.sessionLeft--, t.requestUpdate(), t.sessionLeft > 0 ? c(e) : t.request("timeout");
	}, 1e3), t.requestUpdate();
}
function l(e) {
	let t = i(e);
	e.cooldownMs && (t.cooling = !0, t.later("cooldown", () => t.cooling = !1, e.cooldownMs));
}
function u(e, t) {
	let n = i(e);
	e.undoMs && (n.undoPending = !0, n.requestUpdate(), n.later("undo", () => {
		n.undoPending = !1, n.requestUpdate(), n.emit("commit", t);
	}, e.undoMs));
}
function d(e) {
	let t = i(e);
	clearTimeout(t.timers.get("undo")), t.undoPending = !1, t.requestUpdate(), t.emit("undo", {});
}
function f(e) {
	let t = i(e);
	!e.holdMs || t.holding || t.blocked || (t.holding = !0, t.requestUpdate(), t.later("hold", () => {
		p(e), t.confirm();
	}, e.holdMs));
}
function p(e) {
	let t = i(e);
	clearTimeout(t.timers.get("hold")), t.holding && (t.holding = !1, t.requestUpdate());
}
function m(e, a, o) {
	let s = i(e);
	if (a === "session") return !e.sessionSeconds || !o ? n : t`<p class="session" role="timer">
      ${r(s.language, s.sessionLeft, o.seconds, o.seconds)}
    </p>`;
	if (!s.undoPending) return n;
	let c = s.text();
	return t`<div class="undo" part="undo" role="status">
    <span>${c.done}</span>
    <button type="button" @click=${() => d(e)}>${c.undo}</button>
  </div>`;
}
export { p as endHold, m as render, l as startCooldown, o as startDelay, f as startHold, s as startSession, u as startUndo, a as styles, d as undo };
