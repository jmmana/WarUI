import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-area/features/versions.js
var r = e`
  .versions-list {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-2xs, 0.25rem);
    max-block-size: 9rem;
    overflow-y: auto;
  }

  .version-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-space-xs, 0.25rem);
    padding: var(--war-space-2xs, 0.25rem) var(--war-space-xs, 0.4rem);
    border: 1px solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
  }
`;
function i(e) {
	if (!e.versionsOpen) return n;
	let r = e.selectedVersionId ?? e.versions.at(-1)?.id ?? void 0, i = r === void 0 ? void 0 : e.diff(r, e.value);
	return t`<div
    part="versions-panel"
    class="panel-section"
    role="region"
    aria-label=${e.t("textAreaVersionsLabel")}
  >
    <div class="panel-header">
      <span>${e.t("textAreaVersionsLabel")}</span>
      <span class="draft-bar-actions">
        ${a(e)}
        <button
          type="button"
          class="tool-btn"
          aria-label=${e.t("textAreaVersionsClose")}
          @click=${() => e.closeVersions()}
        >
          ×
        </button>
      </span>
    </div>
    ${o(e)}
    ${s(e, i)}
  </div>`;
}
function a(e) {
	return !e.disabled && !e.readOnly ? t`<button
              type="button"
              class="tool-btn"
              @click=${() => e.saveVersion()}
            >
              ${e.t("textAreaVersionsSave")}
            </button>` : n;
}
function o(e) {
	return e.versions.length === 0 ? t`<p class="option-meta">${e.t("textAreaVersionsEmpty")}</p>` : t`<div part="versions-list" class="versions-list" role="list">
          ${e.versions.map((r) => {
		let i = e.formatDateValue(r.timestamp, e.dateFormat ?? {
			hour: "numeric",
			minute: "2-digit",
			second: "2-digit"
		}) ?? String(r.timestamp);
		return t`<div class="version-row" role="listitem">
              <span>${r.label || i}</span>
              <span class="draft-bar-actions">
                <button
                  type="button"
                  class="tool-btn"
                  @click=${() => {
			e.selectedVersionId = r.id;
		}}
                >
                  ${e.t("textAreaVersionsCompare")}
                </button>
                ${!e.disabled && !e.readOnly ? t`<button
                      type="button"
                      class="tool-btn"
                      @click=${() => e.restoreVersion(r.id)}
                    >
                      ${e.t("textAreaVersionsRestore")}
                    </button>` : n}
              </span>
            </div>`;
	})}
        </div>`;
}
function s(e, r) {
	return r ? t`<div
          part="diff-view"
          class="diff-view"
          aria-label=${r.summary}
        >
          <div part="diff-summary" class="option-meta">
            ${r.summary}
          </div>
          <div>
            ${r.chunks.map((n) => n.kind === "insert" ? t`<ins
                    aria-label=${e.t("textAreaDiffAddedLabel", { text: n.text })}
                    >${n.text}</ins
                  >` : n.kind === "delete" ? t`<del
                      aria-label=${e.t("textAreaDiffRemovedLabel", { text: n.text })}
                      >${n.text}</del
                    >` : t`<span>${n.text}</span>`)}
          </div>
        </div>` : n;
}
export { i as renderVersionsPanel, r as styles };
