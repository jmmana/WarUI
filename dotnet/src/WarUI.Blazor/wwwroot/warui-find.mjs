import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-area/features/find.js
function n(n) {
	if (!n.findOpen) return t;
	let s = n.findQuery ? n.findMatches.length > 0 ? n.t("textAreaFindCount", {
		current: n.findCurrentIndex + 1,
		total: n.findMatches.length
	}) : n.t("textAreaFindNoMatches") : "";
	return e`<div part="find-bar" class="find-bar" role="search">
    ${r(n)}
    ${a(s)}
    ${i(n)}
    ${o(n)}
    <button
      type="button"
      class="tool-btn"
      aria-label=${n.t("textAreaFindClose")}
      @click=${() => n.closeFind()}
    >
      ×
    </button>
  </div>`;
}
function r(t) {
	return e`<input
      type="search"
      part="find-input"
      class="find-input"
      .value=${t.findQuery}
      placeholder=${t.t("textAreaFindPlaceholder")}
      aria-label=${t.t("textAreaFindPlaceholder")}
      @input=${(e) => {
		t.find(e.target.value);
	}}
      @keydown=${(e) => {
		e.key === "Enter" ? (e.preventDefault(), e.shiftKey ? t.findPrevious() : t.findNext()) : e.key === "Escape" && (e.preventDefault(), t.closeFind());
	}}
    />`;
}
function i(t) {
	return e`<button
      type="button"
      part="find-prev"
      class="tool-btn"
      aria-label=${t.t("textAreaFindPrevious")}
      ?disabled=${t.findMatches.length === 0}
      @click=${() => t.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="find-next"
      class="tool-btn"
      aria-label=${t.t("textAreaFindNext")}
      ?disabled=${t.findMatches.length === 0}
      @click=${() => t.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${t.t("textAreaFindCaseSensitive")}
      aria-pressed=${t.findCaseSensitive ? "true" : "false"}
      @click=${() => {
		t.findCaseSensitive = !t.findCaseSensitive, t.refreshFindMatches(!0);
	}}
    >
      Aa
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${t.t("textAreaFindWholeWord")}
      aria-pressed=${t.findWholeWord ? "true" : "false"}
      @click=${() => {
		t.findWholeWord = !t.findWholeWord, t.refreshFindMatches(!0);
	}}
    >
      \\b
    </button>`;
}
function a(n) {
	return n ? e`<span part="find-count" class="find-count" aria-live="polite"
          >${n}</span
        >` : t;
}
function o(n) {
	return n.readOnly ? t : e`<input
            type="text"
            part="replace-input"
            class="find-input"
            .value=${n.findReplaceText}
            placeholder=${n.t("textAreaReplacePlaceholder")}
            aria-label=${n.t("textAreaReplacePlaceholder")}
            @input=${(e) => {
		n.findReplaceText = e.target.value;
	}}
            @keydown=${(e) => {
		e.key === "Escape" && (e.preventDefault(), n.closeFind());
	}}
          />
          <button
            type="button"
            part="replace-one"
            class="tool-btn"
            ?disabled=${n.disabled || n.findMatches.length === 0}
            @click=${() => n.replaceNext()}
          >
            ${n.t("textAreaReplaceOne")}
          </button>
          <button
            type="button"
            part="replace-all"
            class="tool-btn"
            ?disabled=${n.disabled || n.findMatches.length === 0}
            @click=${() => n.replaceAll()}
          >
            ${n.t("textAreaReplaceAll")}
          </button>`;
}
export { n as renderFindBar };
