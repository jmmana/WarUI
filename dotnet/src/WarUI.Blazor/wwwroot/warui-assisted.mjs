import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/signature-pad/features/assisted.js
function n(n) {
	let r = n.assistedNote;
	return e`<div part="assisted">
    <p part="statement" role="note">
      ${n.text("signatureAssistedStatement")}
    </p>
    <div class="toolbar">
      <button
        type="button"
        data-action="type"
        ?disabled=${n.locked}
        @click=${() => n.mode = "type"}
      >
        ${n.text("signatureTyped")}
      </button>
      ${n.canListen ? e`<button
              type="button"
              data-action="speak"
              ?disabled=${n.locked}
              @click=${() => void n.listen().catch(() => void 0)}
            >
              ${n.text("signatureSpeak")}
            </button>` : t}
    </div>
    ${r ? e`<p part="audit" role="status">
            ${n.text("signatureAuditNote", {
		method: n.text(`signatureMethod${r.method === "voice" ? "Voice" : "Typed"}`),
		time: r.at
	})}
          </p>` : t}
  </div>`;
}
export { n as render };
