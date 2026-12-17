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
function i(e) {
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
function a(e) {
	if (!e.diagnosticsPanel || !e.testHooks) return n;
	let r = e.diagnostics(), i = [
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
        @keydown=${(t) => {
		let n = i.indexOf(e.diagnosticsTab);
		if (n === -1) return;
		let r = -1;
		t.key === "ArrowRight" ? r = (n + 1) % i.length : t.key === "ArrowLeft" ? r = (n - 1 + i.length) % i.length : t.key === "Home" ? r = 0 : t.key === "End" && (r = i.length - 1), r >= 0 && (t.preventDefault(), e.diagnosticsTab = i[r], e.updateComplete.then(() => {
			e.shadowRoot?.querySelector(`[data-diag-tab="${e.diagnosticsTab}"]`)?.focus();
		}));
	}}
      >
        ${i.map((n) => t`<button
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
          </button>`)}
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
      ${e.diagnosticsTab === "timings" ? t`<span>
              render:${r.perf.lastRenderMs}ms / budget:${r.perf.renderBudgetMs}ms
              (avg:${r.perf.avgRenderMs}ms, reads:${r.perf.layoutReadCount},
              batched:${r.perf.batchedUpdates}, instances:${r.resources.activeInstances})
            </span>` : e.diagnosticsTab === "warnings" ? r.warnings.length > 0 ? r.warnings.map((e) => t`<span>• ${e}</span>`) : t`<span>No warnings</span>` : r.eventLog.length > 0 ? r.eventLog.slice(-8).map((e) => t`<span>#${e.seq} ${e.name} @${e.timestamp}</span>`) : t`<span>No events recorded</span>`}
    </div>
  </div>`;
}
export { i as renderDebugPanel, a as renderDiagnosticsPanel, r as styles };
