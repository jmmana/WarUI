import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-area/features/recent-values.js
var r = e`
  .recent-values-menu {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-2xs, 0.2rem);
    padding: var(--war-space-xs, 0.4rem);
    border-block-start: 1px solid var(--war-color-border-subtle);
    background: var(--war-color-surface);
  }

  .recent-value-option {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    inline-size: 100%;
    min-block-size: var(--_control-min);
    padding-block: var(--war-space-2xs, 0.2rem);
    padding-inline: var(--war-space-xs, 0.4rem);
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
    color: var(--war-color-on-surface);
    font-size: var(--war-font-size-xs, 0.75rem);
    text-align: start;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
`;
function i(e) {
	if (!e.recentValuesOpen) return n;
	let r = e.getRecentValues();
	return t`<div
    part="recent-values-menu"
    class="recent-values-menu"
    role="menu"
    aria-label=${e.t("textAreaRecentValuesMenuLabel")}
    @keydown=${(t) => {
		t.key === "Escape" && (t.preventDefault(), e.closeRecentValuesMenu(), e.focusTextarea(void 0, !1));
	}}
  >
    ${a(e, r)}
    ${o(e, r)}
  </div>`;
}
function a(e, n) {
	return n.length === 0 ? t`<span class="option-meta">
          ${e.t("textAreaRecentValuesEmpty")}
        </span>` : n.map((n) => t`<button
            type="button"
            role="menuitem"
            class="recent-value-option"
            title=${n}
            @click=${() => {
		e.recentValuesOpen = !1, e.commitEditedValue(n, n.length, n.length, "programmatic", { groupKind: "discrete" }), e.announce(e.t("textAreaRecentValueSelected")), e.emit("text-area-recent-select", { value: n }), e.focusTextarea(void 0, !1);
	}}
          >
            ${n}
          </button>`);
}
function o(e, r) {
	return e.recentValues === !0 && r.length > 0 ? t`<button
          type="button"
          part="recent-values-clear"
          class="tool-btn"
          @click=${() => e.clearRecentValues()}
        >
          ${e.t("textAreaRecentValuesClear")}
        </button>` : n;
}
export { i as renderRecentValuesMenu, r as styles };
