import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-area/features/diagnostics.js
var r = e`
  .debug-grid {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-sm, 0.5rem);
  }

  .diagnostics-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs, 0.35rem);
  }

  .diagnostics-body {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
    max-block-size: 10rem;
    overflow-y: auto;
  }
`;
function i(e, t, n) {
	let r = t.indexOf(e.diagnosticsTab);
	if (r === -1) return;
	let i = -1;
	n.key === "ArrowRight" ? i = (r + 1) % t.length : n.key === "ArrowLeft" ? i = (r - 1 + t.length) % t.length : n.key === "Home" ? i = 0 : n.key === "End" && (i = t.length - 1), i >= 0 && (n.preventDefault(), e.diagnosticsTab = t[i], e.updateComplete.then(() => {
		e.shadowRoot?.querySelector(`[data-diag-tab="${e.diagnosticsTab}"]`)?.focus();
	}));
}
function a(e) {
	if (!e.testing || !e.testHooks) return n;
	let r = e.getState();
	return t`<div
    part="debug-panel"
    class="debug-panel"
    role="region"
    aria-label=${e.t("textAreaDebugLabel")}
  >
    <div class="debug-grid">
      <span>len:${r.charCount}</span>
      <span>words:${r.wordCount}</span>
      <span>lines:${r.lineCount}</span>
      <span>sel:${r.selectionStart}..${r.selectionEnd}</span>
      <span>valid:${String(r.valid)}</span>
      <span>dirty:${String(r.dirty)}</span>
      <span>touched:${String(r.touched)}</span>
    </div>
  </div>`;
}
function o(e) {
	if (!e.diagnosticsPanel || !e.testHooks) return n;
	let r = e.diagnostics(), a = [
		"timings",
		"warnings",
		"events"
	];
	return t`<div
    part="diagnostics-panel"
    data-testid=${e.testIdAttr("diagnostics")}
    class="diagnostics-panel"
    role="region"
    aria-label=${e.t("textAreaDiagnosticsLabel")}
  >
    <div class="panel-header">
      <div
        class="diagnostics-tabs"
        role="tablist"
        aria-label=${e.t("textAreaDiagnosticsLabel")}
        @keydown=${(t) => i(e, a, t)}
      >
        ${s(e, a)}
      </div>
      <span class="draft-bar-actions">
        <button
          type="button"
          class="tool-btn"
          @click=${() => e.replaySeed(r.seed)}
        >
          ${e.t("textAreaDiagnosticsReplay")}
        </button>
        <button
          type="button"
          class="tool-btn"
          @click=${() => {
		e.clearEventLog(), e.requestUpdate();
	}}
        >
          ${e.t("textAreaDiagnosticsClear")}
        </button>
      </span>
    </div>
    <div class="diagnostics-body" role="tabpanel">
      ${c(e, r)}
    </div>
  </div>`;
}
function s(e, n) {
	return n.map((n) => t`<button
            type="button"
            role="tab"
            class="pattern-tab"
            data-diag-tab=${n}
            aria-selected=${e.diagnosticsTab === n ? "true" : "false"}
            tabindex=${e.diagnosticsTab === n ? "0" : "-1"}
            @click=${() => {
		e.diagnosticsTab = n;
	}}
          >
            ${n}
          </button>`);
}
function c(e, n) {
	return e.diagnosticsTab === "timings" ? t`<span>
              render:${n.perf.lastRenderMs}ms / budget:${n.perf.renderBudgetMs}ms
              (avg:${n.perf.avgRenderMs}ms, reads:${n.perf.layoutReadCount},
              batched:${n.perf.batchedUpdates}, instances:${n.resources.activeInstances})
            </span>` : e.diagnosticsTab === "warnings" ? n.warnings.length > 0 ? n.warnings.map((e) => t`<span>• ${e}</span>`) : t`<span>No warnings</span>` : n.eventLog.length > 0 ? n.eventLog.slice(-8).map((e) => t`<span>#${e.seq} ${e.name} @${e.timestamp}</span>`) : t`<span>No events recorded</span>`;
}
export { a as renderDebugPanel, o as renderDiagnosticsPanel, r as styles };
