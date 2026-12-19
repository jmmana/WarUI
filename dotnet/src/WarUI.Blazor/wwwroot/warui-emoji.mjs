import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { f as r, m as i, p as a, w as o } from "./warui-text-area-editing-helpers.mjs";
// packages/components/dist/components/text-area/features/emoji.js
var s = e`
  .emoji-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    margin-block-end: var(--war-space-xs, 0.25rem);
  }

  .emoji-tones {
    display: inline-flex;
    gap: var(--war-space-2xs, 0.125rem);
  }

  .emoji-section-label {
    margin: var(--war-space-2xs, 0.125rem) 0;
    font-size: var(--war-font-size-xs, 0.75rem);
    color: var(--war-color-on-surface-muted, GrayText);
  }

  .emoji-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(2rem, 1fr));
    gap: var(--war-space-2xs, 0.125rem);
    max-block-size: 10rem;
    overflow-y: auto;
  }

  .emoji-option {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 2rem;
    padding: 0;
    border: var(--war-border-width, 1px) solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
    font-size: 1.125rem;
    cursor: pointer;
  }

  .emoji-option:hover {
    background: var(--war-color-primary-container);
    border-color: var(--war-color-primary);
  }

  .emoji-option:focus-visible {
    background: var(--war-color-primary-container);
    border-color: var(--war-color-primary);
    outline: 2px solid var(--war-color-primary, Highlight);
    outline-offset: 1px;
  }
`;
function c(e, t, n, r) {
	if (e.disabled || e.readOnly) return;
	let i = e.getActiveSelectionRange(), a = e.value.slice(0, i.start) + t + e.value.slice(i.end), o = i.start + t.length;
	e.recordRecentEmoji(t), e.emojiPickerOpen = !1, e.commitEditedValue(a, o, o, "emoji", { groupKind: "discrete" }), e.emit("text-area-emoji-select", {
		emoji: t,
		name: n,
		shortcode: r
	}), e.announce(e.t("textAreaEmojiInserted", { name: n })), e.focusTextarea(void 0, !1);
}
function l(e) {
	if (!e.emojiPicker || !e.emojiPickerOpen) return n;
	let r = i(e.emojiSearchQuery), a = [
		e.t("textAreaEmojiSkinToneDefault"),
		e.t("textAreaEmojiSkinTone", { tone: 1 }),
		e.t("textAreaEmojiSkinTone", { tone: 2 }),
		e.t("textAreaEmojiSkinTone", { tone: 3 }),
		e.t("textAreaEmojiSkinTone", { tone: 4 }),
		e.t("textAreaEmojiSkinTone", { tone: 5 })
	];
	return t`<div
      part="emoji-picker"
      class="popover-panel"
      role="dialog"
      aria-label=${e.t("textAreaEmojiPickerLabel")}
      @keydown=${(t) => {
		t.key === "Escape" && (t.preventDefault(), e.emojiPickerOpen = !1, e.focusTextarea(void 0, !1));
	}}
    >
      ${u(e, a)}
      ${d(e)}
      ${f(e, r)}
    </div>`;
}
function u(e, n) {
	return t`<div class="emoji-header">
        <input
          type="search"
          part="emoji-search"
          class="find-input"
          .value=${e.emojiSearchQuery}
          placeholder=${e.t("textAreaEmojiSearchPlaceholder")}
          aria-label=${e.t("textAreaEmojiSearchPlaceholder")}
          @input=${(t) => {
		e.emojiSearchQuery = t.target.value;
	}}
        />
        <div class="emoji-tones" role="group">
          ${o.map((r, i) => t`<button
              type="button"
              class="tool-btn"
              aria-label=${n[i]}
              aria-pressed=${e.emojiSkinTone === i ? "true" : "false"}
              @click=${() => {
		e.emojiSkinTone = i, e.saveEmojiPreferences();
	}}
            >
              ${`👋${r}`}
            </button>`)}
        </div>
      </div>`;
}
function d(e) {
	return t`${e.recentEmojis.length > 0 && !e.emojiSearchQuery.trim() ? t`<div part="emoji-recents">
            <p class="emoji-section-label">${e.t("textAreaEmojiRecents")}</p>
            <div class="emoji-grid">
              ${e.recentEmojis.map((n) => t`<button
                  type="button"
                  part="emoji-option"
                  class="emoji-option"
                  aria-label=${n}
                  @click=${() => c(e, n, n, "recent")}
                >
                  ${n}
                </button>`)}
            </div>
          </div>` : n}`;
}
function f(e, n) {
	return t`${n.length > 0 ? t`<div class="emoji-grid">
            ${n.map((n) => {
		let r = a(n, e.emojiSkinTone);
		return t`<button
                type="button"
                part="emoji-option"
                class="emoji-option"
                aria-label=${`${n.name} (${n.shortcodes[0] ?? ""})`}
                title=${`:${n.shortcodes[0] ?? ""}:`}
                @click=${() => c(e, r, n.name, n.shortcodes[0] ?? "")}
              >
                ${r}
              </button>`;
	})}
          </div>` : t`<p class="emoji-section-label">
            ${e.t("textAreaEmojiEmpty")}
          </p>`}`;
}
export { r as applyShortcodeAtCaret, r as replaceShortcodeAtCaret, l as render, s as styles };
