import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-pseudo-localize.mjs";
// packages/components/dist/components/lightbox/features/info-panel.js
var i = (e) => e, a = e`
  .panel {
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem 0.75rem;
    inline-size: 15rem;
    overflow: auto;
    flex: none;
  }
  dialog[data-tier='compact'] .panel {
    display: none;
  }
`;
function o(e) {
	return r(e, {
		expand: !0,
		accent: !0
	});
}
function s(e) {
	let r = i(e), a = r.current;
	if (!a || !(r.showInfo ?? e.infoPanel)) return n;
	let o = e.infoFields ?? Object.keys(a).filter((e) => [
		"title",
		"caption",
		"date",
		"size",
		"author",
		"price"
	].includes(e));
	return e.collator && (o = [...o].sort((e, t) => new Intl.Collator(r.language).compare(e, t))), t`<dl class="panel" part="info">
    ${o.map((e) => {
		let i = a[e];
		return e === "date" && typeof i == "string" && (i = new Date(i)), i === void 0 ? n : t`<dt>${e}</dt>
            <dd><bdi>${r.format(i)}</bdi></dd>`;
	})}
  </dl>`;
}
export { o as pseudoLocalize, s as render, a as styles };
