import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { r as n } from "./warui-dev-warn.mjs";
// packages/components/dist/components/signature-pad/features/diagnostics-panel.js
function r(r) {
	if (!n()) return t;
	let i = r.diagnostics();
	return e`<details part="diagnostics" open>
    <summary>${r.text("signatureDiagnostics")}</summary>
    <dl>
      <dt>renders</dt>
      <dd>${i.renders}</dd>
      <dt>last render</dt>
      <dd>${i.lastRenderMs} ms</dd>
      <dt>strokes</dt>
      <dd>${i.strokes}</dd>
      <dt>points</dt>
      <dd>${i.points}</dd>
      <dt>warnings</dt>
      <dd>${i.warnings.join(", ") || "–"}</dd>
    </dl>
    <button
      type="button"
      data-action="replay-seed"
      @click=${() => r.applySeed(i.seed)}
    >
      ${r.text("signatureReplaySeed")}
    </button>
  </details>`;
}
export { r as render };
