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
	t.waitingDelay = e.testMode ? 0 : e.confirmDelay, t.waitingDelay && t.applyLater("delay", () => {
		t.waitingDelay = 0, t.requestUpdate();
	}, t.waitingDelay);
}
function s(e) {
	let t = i(e);
	t.sessionLeft = e.sessionSeconds, t.sessionLeft && c(e);
}
function c(e) {
	let t = i(e);
	t.applyLater("session", () => {
		t.sessionLeft--, t.requestUpdate(), t.sessionLeft > 0 ? c(e) : t.handleValue("timeout");
	}, 1e3), t.requestUpdate();
}
function l(e) {
	let t = i(e);
	e.cooldownMs && (t.isCooling = !0, t.applyLater("cooldown", () => t.isCooling = !1, e.cooldownMs));
}
function u(e, t) {
	let n = i(e);
	e.undoMs && (n.isUndoPending = !0, n.requestUpdate(), n.applyLater("undo", () => {
		n.isUndoPending = !1, n.requestUpdate(), n.emit("commit", t);
	}, e.undoMs));
}
function d(e) {
	let t = i(e);
	clearTimeout(t.timers.get("undo")), t.isUndoPending = !1, t.requestUpdate(), t.emit("undo", {});
}
function f(e) {
	let t = i(e);
	!e.holdMs || t.isHolding || t.blocked || (t.isHolding = !0, t.requestUpdate(), t.applyLater("hold", () => {
		p(e), t.confirm();
	}, e.holdMs));
}
function p(e) {
	let t = i(e);
	clearTimeout(t.timers.get("hold")), t.isHolding && (t.isHolding = !1, t.requestUpdate());
}
function m(e, a, o) {
	let s = i(e);
	if (a === "session") return !e.sessionSeconds || !o ? n : t`<p class="session" role="timer">
      ${r(s.language, s.sessionLeft, o.seconds, o.seconds)}
    </p>`;
	if (!s.isUndoPending) return n;
	let c = s.getText();
	return t`<div class="undo" part="undo" role="status">
    <span>${c.done}</span>
    <button type="button" @click=${() => d(e)}>${c.undo}</button>
  </div>`;
}
export { l as applyCooldown, l as startCooldown, o as applyDelay, o as startDelay, s as applySession, s as startSession, u as applyUndo, u as startUndo, p as handleHoldEnd, d as handleUndo, m as render, f as startHold, f as updateHold, a as styles };
