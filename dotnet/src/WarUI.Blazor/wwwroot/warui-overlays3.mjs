import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/lightbox/features/overlays.js
var r = (e) => e, i = e`
  .panorama {
    inline-size: 100%;
    block-size: 100%;
    background-repeat: repeat-x;
    background-size: auto 100%;
    cursor: ew-resize;
  }
  .compare {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
  }
  .compare img {
    position: absolute;
    inset: 0;
  }
  .compare input {
    position: absolute;
    inset-inline: 1rem;
    inset-block-end: 0.5rem;
    inline-size: calc(100% - 2rem);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--_gap);
    inline-size: 100%;
    block-size: 100%;
  }
  .hotspot {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
  }
  .mark {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    font-size: 1.5em;
    color: var(--_accent);
  }
  .help,
  .menu,
  .popup,
  .tip {
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem 0.75rem;
  }
  .help,
  .menu,
  .popup {
    position: absolute;
    z-index: 4;
    inset-block-start: 3rem;
    inset-inline-end: var(--_gap);
    display: grid;
    gap: 0.35rem;
  }
  progress {
    accent-color: var(--_accent);
  }
  .dot {
    min-inline-size: 0.8rem;
    min-block-size: 0.8rem;
    inline-size: 0.8rem;
    block-size: 0.8rem;
    padding: 0;
    border-radius: 50%;
  }
  .dot[aria-current='true'] {
    background: var(--_accent);
  }
  dialog[data-density='compact'] {
    --_gap: 0.2rem;
    --war-lightbox-control-size: 1.75rem;
  }
  dialog[data-density='spacious'] {
    --_gap: 1rem;
  }
  dialog[data-size='sm'] {
    font-size: var(--war-font-size-sm, 0.875rem);
    inline-size: min(32rem, 92vw);
    block-size: min(24rem, 80vh);
  }
  dialog[data-size='lg'] {
    inline-size: 98vw;
    block-size: 96vh;
  }
  dialog[data-touch='large'] {
    --war-lightbox-control-size: 3.25rem;
  }
  dialog[data-touch='comfortable'] {
    --war-lightbox-control-size: 2.75rem;
  }
  dialog[data-theme='high-contrast'] {
    border: 3px solid var(--_text);
  }
  dialog[data-theme='high-contrast'] button {
    border: 2px solid var(--_text);
  }
  .sheet {
    display: none;
  }
  dialog[data-printing] .sheet {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
    gap: var(--_gap);
    position: absolute;
    inset: 0;
    z-index: 5;
    background: var(--_surface);
    padding: 1rem;
    overflow: auto;
  }
  .sheet-close {
    position: absolute;
    inset: auto auto 0.5rem 0.5rem;
    z-index: 6;
  }
`;
function a(e, i) {
	let a = r(e);
	if (i === "indicator") {
		let r = a.slides.length;
		if (e.indicator === "none" || !r) return n;
		if (e.indicator === "bar") return t`<progress
        max=${r}
        .value=${e.index + 1}
        aria-label=${a.counterText}
      ></progress>`;
		if (e.indicator === "dots") {
			let n = Math.max(0, Math.min(e.index - 4, r - 9));
			return t`<span>
        ${a.slides.slice(n, n + 9).map((r, i) => t`<button
                type="button"
                class="dot"
                aria-label=${a.name(n + i)}
                aria-current=${String(n + i === e.index)}
                @click=${() => a.goTo(n + i, "button")}
              ></button>`)}
      </span>`;
		}
		return t`<span class="counter" part="counter"
      >${a.counterText}</span
    >`;
	}
	let o = a.current;
	return t`${a.panel === "help" ? t`<div class="help" role="note">
          <strong>${a.text("lightboxHelp")}</strong>
          <span>${a.text("lightboxKeys")}</span>
          ${Object.entries(e.keymap ?? {}).map(([e, n]) => t`<span>${e}: ${n}</span>`)}
        </div>` : n}${a.panel === "menu" ? t`<div class="menu" role="menu">
          ${(e.contextMenuItems ?? []).map((n) => t`<button
                type="button"
                role="menuitem"
                @click=${() => {
		a.send("action", {
			id: n.id,
			index: e.index,
			item: o
		}), a.panel = null, a.requestUpdate();
	}}
              >
                ${n.label}
              </button>`)}
        </div>` : n}${a.printing ? t`<div class="sheet" aria-hidden="true">
            ${(e.printLayout === "sheet" ? a.slides : o ? [o] : []).map((e) => t`<figure>
                  <img src=${a.thumb(e)} alt="" />
                  <figcaption>${e.title ?? e.alt}</figcaption>
                </figure>`)}
          </div>
          <button
            type="button"
            class="sheet-close"
            @click=${() => {
		a.printing = !1, a.requestUpdate();
	}}
          >
            ${a.text("lightboxClose")} ⎙
          </button>` : n}`;
}
export { a as render, i as styles };
