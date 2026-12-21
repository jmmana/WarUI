import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-signature-model.mjs";
// packages/components/dist/components/signature-pad/features/handoff.js
function r(e) {
	e.send("handoff", { state: e.handoffState }), e.speak(e.text(`signatureHandoff${e.handoffState[0].toUpperCase()}${e.handoffState.slice(1)}`), "minimal");
}
function i(e, t) {
	return Promise.race([e.handoff({
		id: globalThis.crypto?.randomUUID?.() ?? String(Math.random()),
		signal: t.signal,
		offer: (t) => {
			e.handoffCode = t, e.speak(e.text("signatureHandoffWaiting", { code: t }), "minimal");
		}
	}), new Promise((e, n) => t.signal.addEventListener("abort", () => n(new DOMException("Stopped", "AbortError"))))]);
}
async function a(e) {
	if (!e.handoff || e.handoffState === "waiting" || e.locked) return !1;
	let t = new AbortController();
	e.handoffAbort = t;
	let a = !1;
	e.handoffState = "waiting", e.handoffCode = "";
	let o = setTimeout(() => {
		a = !0, t.abort();
	}, e.handoffTimeout);
	e.speak(e.text("signatureHandoffWaiting", { code: "" }), "minimal");
	try {
		e.setStrokes(n(await i(e, t))), e.handoffState = "done";
	} catch (n) {
		e.handoffState = a ? "timeout" : t.signal.aborted ? "cancelled" : "error", e.handoffState === "error" && e.fail(n);
	} finally {
		clearTimeout(o), e.handoffAbort = void 0;
	}
	return r(e), e.handoffState === "done";
}
function o(n) {
	if (!n.handoff) return t;
	let r = n.handoffState;
	return e`<div part="handoff" class="toolbar">
    ${r === "waiting" ? e`<p role="status">
              ${n.text("signatureHandoffWaiting", { code: n.handoffCode })}
            </p>
            <button
              type="button"
              data-action="handoff-cancel"
              @click=${() => void n.cancelHandoff()}
            >
              ${n.text("signatureHandoffCancel")}
            </button>` : e`<button
              type="button"
              data-action="handoff"
              ?disabled=${n.locked}
              @click=${() => void n.startHandoff()}
            >
              ${n.text("signatureHandoffStart")}
            </button>
            ${r === "idle" ? t : e`<p role="status">
                    ${n.text(`signatureHandoff${r[0].toUpperCase()}${r.slice(1)}`)}
                  </p>`}`}
  </div>`;
}
export { a as handleHandoffStart, a as start, o as render };
