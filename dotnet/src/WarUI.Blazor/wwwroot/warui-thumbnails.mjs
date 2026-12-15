import { t as e } from "./warui-palettes.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { r } from "./warui-lit.mjs";
import { t as i } from "./warui-style-map.mjs";
// packages/components/dist/components/lightbox/features/thumbnails.js
var a = (e) => e, o = r`
  .thumbs {
    display: flex;
    gap: 0.35rem;
    overflow: auto;
    padding: 0.35rem;
    justify-content: safe center;
  }
  .thumbs[data-side] {
    flex-direction: column;
  }
  .thumbs button {
    padding: 0;
    flex: none;
    inline-size: var(--war-lightbox-thumb-size, 4rem);
    block-size: calc(var(--war-lightbox-thumb-size, 4rem) * 0.75);
    overflow: hidden;
  }
  .thumbs img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  .thumbs button[aria-current='true'] {
    border: 3px solid var(--_accent);
  }
  .overview {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: var(--_gap);
    overflow: auto;
    padding: var(--_gap);
    background: var(--_surface);
  }
  dialog[data-tier='compact'] .thumbs {
    display: none;
  }
`;
function s(r, o) {
	let s = a(r), c = s.slides.length, l = c > 60 ? Math.max(0, Math.min(r.index - 25, c - 50)) : 0, u = c > 60 ? l + 50 : c, d = r.palette ? e(r.palette, 5) : [], f = [...new Set(r.items.map((e) => e.group ?? ""))];
	return t`<div class="thumbs" part="thumbnails" ?data-side=${o}>
    ${c > 60 ? t`<small
            >${s.digits(l + 1)}–${s.digits(u)} /
            ${s.digits(c)}</small
          >` : n}
    ${s.slides.slice(l, u).map((e, n) => {
		let a = l + n, o = s.thumb(e), c = d.length ? d[f.indexOf(e.group ?? "") % d.length] : "";
		return t`<button
        type="button"
        aria-label=${s.name(a)}
        aria-current=${String(a === r.index)}
        style=${i(c ? { border: `3px solid ${c}` } : {})}
        @click=${() => {
			s.panel = null, s.goTo(a, "thumbnail"), s.requestUpdate();
		}}
      >
        ${o ? t`<img src=${o} alt="" loading="lazy" />` : r.typeOf(e)}
      </button>`;
	})}
  </div>`;
}
export { s as render, o as styles };
