import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/select/select-chips.js
function r(e, t, n) {
	let r = e.currentTarget, i = [...r.getRootNode().querySelectorAll("[part=tag-remove]")], a = i.indexOf(r);
	if (e.key === "Escape") {
		e.preventDefault(), n.focusTrigger();
		return;
	}
	let o = n.rtl ? "ArrowRight" : "ArrowLeft", s = n.rtl ? "ArrowLeft" : "ArrowRight";
	if (n.move && e.altKey) {
		let i = n.chips.indexOf(t), a = e.key === o ? i - 1 : e.key === s ? i + 1 : e.key === "Home" ? 0 : e.key === "End" ? n.chips.length - 1 : void 0;
		if (a === void 0) return;
		e.preventDefault(), n.move(i, a);
		let c = r.getRootNode();
		setTimeout(() => c.querySelectorAll("[part=tag-remove]")[Math.max(0, Math.min(n.chips.length - 1, a))]?.focus());
	} else {
		if (e.key === o) i[a - 1]?.focus();
		else if (e.key === s) i[a + 1] ? i[a + 1].focus() : n.focusTrigger();
		else if (e.key === "Delete" || e.key === "Backspace") {
			let e = i[a + 1] ?? i[a - 1];
			n.remove(t.value, "keyboard"), e ? e.focus() : n.focusTrigger();
		} else return;
		e.preventDefault();
	}
}
function i(e) {
	let { chips: i, max: a, expanded: o, readonly: s } = e, c = a > 0 && !o ? i.slice(0, a) : i, l = i.length - c.length;
	return t`<span part="tags" role="list">
    ${c.map((a) => t`<span
          part="tag"
          role="listitem"
          ?data-armed=${e.armed === a.value}
          title=${a.label}
          draggable=${e.move ? "true" : n}
          @dragstart=${(e) => e.dataTransfer?.setData("text/plain", String(i.indexOf(a)))}
          @dragover=${(t) => e.move && t.preventDefault()}
          @drop=${(t) => {
		let n = t.dataTransfer?.getData("text/plain");
		e.move && n && (t.preventDefault(), e.move(Number(n), i.indexOf(a)));
	}}
        >
          <span class="tag-text" dir="auto"
            >${e.render(a.option, a.label, () => e.remove(a.value, "pointer"))}</span
          >
          ${s || a.locked ? n : t`<button
                  part="tag-remove"
                  type="button"
                  tabindex=${e.tabbable ? n : "-1"}
                  aria-label=${e.removeLabel(a.label)}
                  @click=${() => e.remove(a.value, "pointer")}
                  @keydown=${(t) => r(t, a, e)}
                >
                  ×
                </button>`}
        </span>`)}
    ${l ? t`<span
            class="more-wrap"
            @focusout=${(t) => {
		t.currentTarget.contains(t.relatedTarget) || e.popover?.close();
	}}
            @keydown=${(t) => {
		t.key === "Escape" && e.popover?.open && (t.preventDefault(), t.stopPropagation(), e.popover.close(), t.currentTarget.querySelector("[part=more]")?.focus());
	}}
            ><button
              part="more"
              type="button"
              title=${i.slice(a).map((e) => e.label).join(", ")}
              aria-label=${e.overflowLabel(l)}
              aria-haspopup=${e.popover ? "true" : n}
              aria-expanded=${e.popover ? String(e.popover.open) : n}
              @click=${e.popover?.toggle ?? e.expand}
            >
              ${e.overflow ? e.overflow(l, i.slice(a).map((e) => e.option)) : e.moreLabel(l)}
            </button>
            ${e.popover?.open ? t`<span part="overflow-popover" role="list"
                    >${i.slice(a).map((r) => t`<span part="tag" role="listitem"
                            ><span class="tag-text">${r.label}</span>${s || r.locked ? n : t`<button
                                    part="tag-remove"
                                    type="button"
                                    aria-label=${e.removeLabel(r.label)}
                                    @click=${() => e.remove(r.value, "pointer")}
                                  >
                                    ×
                                  </button>`}</span
                          >`)}</span
                  >` : n}</span
          >` : n}
  </span>`;
}
// packages/components/dist/components/select/features/multiple.js
var a = e`
  :host([multiple]) .box {
    flex-wrap: wrap;
  }
  [part='tags'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs);
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  [part='tag'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    max-inline-size: var(--war-select-tag-max-width, 12rem);
    padding-inline: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-select-tag-radius, var(--war-radius-md));
    background: var(
      --war-select-tag-background,
      var(--war-color-surface-subtle)
    );
    color: var(--war-color-on-surface);
  }
  .tag-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .more-wrap {
    position: relative;
    display: inline-flex;
  }
  [part='overflow-popover'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    box-shadow: var(--war-elevation-md);
  }
  [part='tag-remove'],
  [part='more'] {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
    cursor: pointer;
  }
  :host([multiple]) [part='trigger'] {
    min-inline-size: 5rem;
  }
  [part='notice'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    color: var(--war-color-danger);
  }
  [part='select-all'],
  button[part='group-label'] {
    display: flex;
    gap: var(--war-space-xs);
    inline-size: 100%;
    border: 0;
    background: transparent;
    color: var(--war-color-on-surface);
    font: inherit;
    text-align: start;
    cursor: pointer;
    padding: var(--war-space-xs) var(--war-control-padding-inline);
  }
  .check {
    inline-size: 1em;
    flex: none;
  }
  [part~='option'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
  }
  [part~='option'] .text {
    flex: 1;
    min-inline-size: 0;
  }
  [part='description'] {
    display: block;
    font-size: var(--war-font-size-sm);
    font-weight: normal;
    opacity: 0.8;
  }
  [part='badge'] {
    border: var(--war-border-width) solid currentColor;
    border-radius: var(--war-radius-md);
    padding-inline: var(--war-space-xs);
    font-size: var(--war-font-size-sm);
  }
  :host([virtual-active]) [part~='option'] {
    box-sizing: border-box;
    overflow: hidden;
    white-space: nowrap;
    padding-block: 0;
  }
  [part='footer'] {
    display: flex;
    justify-content: flex-end;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
  }
  [part='footer'] button {
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    min-block-size: 2rem;
    cursor: pointer;
  }
  :host([density='compact']) {
    --war-select-block-size: calc(var(--war-control-block-size) * 0.8);
  }
  :host([density='compact']) [part~='option'] {
    padding-block: 0;
  }
  :host([density='comfortable']) [part~='option'] {
    padding-block: var(--war-space-sm);
  }
  @media (pointer: coarse) {
    [part='trigger'],
    [part~='option'],
    [part='tag-remove'],
    [part='clear'] {
      min-block-size: var(--war-select-touch-size, 2.75rem);
    }
  }
  [part='panel'][data-mode='sheet'],
  [part='panel'][data-mode='fullscreen'] {
    position: fixed;
    inset: auto 0 0;
    inline-size: 100%;
    max-inline-size: 100%;
    max-block-size: 75dvh;
    margin: 0;
    box-sizing: border-box;
    padding-block-end: env(safe-area-inset-bottom);
    padding-inline: env(safe-area-inset-left) env(safe-area-inset-right);
  }
  [part='panel'][data-mode='fullscreen'] {
    inset: 0;
    block-size: 100dvh;
    max-block-size: 100dvh;
    padding-block-start: env(safe-area-inset-top);
    border-radius: 0;
  }
  [part='panel']:is([data-mode='sheet'], [data-mode='fullscreen'])
    [part='listbox'] {
    flex: 1;
    max-block-size: none;
    -webkit-overflow-scrolling: touch;
  }

  [part='reason'] {
    display: block;
    font-size: 0.85em;
    opacity: 0.75;
  }
  [part='pin'],
  [part='recent-remove'] {
    margin-inline-start: auto;
    padding-inline: 0.5em;
    cursor: pointer;
  }
  [part='sort-menu'] {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 4px;
  }
  [part='sort-menu'] [aria-pressed='true'] {
    font-weight: 700;
  }
  [part='unavailable'],
  [part='group-empty'],
  [part='inspector'] {
    padding: 4px 8px;
    font-size: 0.85em;
  }
  [part='inspector'] {
    white-space: pre-wrap;
  }
`, o = (e, t) => i(t);
export { o as render, a as styles };
