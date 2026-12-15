import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-area/features/find.js
function n(n) {
	if (!n.findOpen) return t;
	let r = n.findQuery ? n.findMatches.length > 0 ? n.t("textAreaFindCount", {
		current: n.findCurrentIndex + 1,
		total: n.findMatches.length
	}) : n.t("textAreaFindNoMatches") : "";
	return e`<div part="find-bar" class="find-bar" role="search">
    <input
      type="search"
      part="find-input"
      class="find-input"
      .value=${n.findQuery}
      placeholder=${n.t("textAreaFindPlaceholder")}
      aria-label=${n.t("textAreaFindPlaceholder")}
      @input=${(e) => {
		n.find(e.target.value);
	}}
      @keydown=${(e) => {
		e.key === "Enter" ? (e.preventDefault(), e.shiftKey ? n.findPrevious() : n.findNext()) : e.key === "Escape" && (e.preventDefault(), n.closeFind());
	}}
    />
    ${r ? e`<span part="find-count" class="find-count" aria-live="polite"
          >${r}</span
        >` : t}
    <button
      type="button"
      part="find-prev"
      class="tool-btn"
      aria-label=${n.t("textAreaFindPrevious")}
      ?disabled=${n.findMatches.length === 0}
      @click=${() => n.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="find-next"
      class="tool-btn"
      aria-label=${n.t("textAreaFindNext")}
      ?disabled=${n.findMatches.length === 0}
      @click=${() => n.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${n.t("textAreaFindCaseSensitive")}
      aria-pressed=${n.findCaseSensitive ? "true" : "false"}
      @click=${() => {
		n.findCaseSensitive = !n.findCaseSensitive, n.refreshFindMatches(!0);
	}}
    >
      Aa
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${n.t("textAreaFindWholeWord")}
      aria-pressed=${n.findWholeWord ? "true" : "false"}
      @click=${() => {
		n.findWholeWord = !n.findWholeWord, n.refreshFindMatches(!0);
	}}
    >
      \\b
    </button>
    ${n.readOnly ? t : e`<input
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
          </button>`}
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
export { n as renderFindBar };
