import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/anchor/features/list.js
function n(n, o, s) {
	let { item: c } = o, l = n.collapsible && !!c.children?.length, u = n.folded.includes(c.id);
	return e`<li style=${`--_level:${o.level}`}>
    ${l ? r(n, c, u) : t}
    ${i(n, o, s)}
    ${a(n, c)}
  </li>`;
}
function r(t, n, r) {
	return e`<button
    type="button"
    part="toggle"
    aria-expanded=${String(!r)}
    aria-label=${t.getText("expand", { label: n.label })}
    @click=${() => {
		t.folded = r ? t.folded.filter((e) => e !== n.id) : [...t.folded, n.id];
	}}
  >
    ${r ? "▸" : "▾"}
  </button>`;
}
function i(n, r, i) {
	let { item: a } = r, o = a.href ?? `#${a.id}`, s = /^\s*(javascript|data|vbscript):/i.test(o) ? "#" : o, u = n.values.includes(a.id) || n.value === a.id, d = c(n, a);
	return e`
    <a
      part="link"
      data-id=${a.id}
      href=${a.disabled ? t : s}
      tabindex=${a.disabled ? "0" : t}
      role=${a.disabled ? "link" : t}
      target=${a.external ? "_blank" : t}
      rel=${a.external ? "noopener noreferrer" : t}
      aria-current=${u ? "location" : t}
      aria-disabled=${a.disabled ? "true" : t}
      aria-posinset=${r.position}
      aria-setsize=${r.size}
      ?data-read=${n.read.has(a.id)}
      @click=${(e) => l(n, e, a, o)}
    >
      ${a.icon ? e`<span aria-hidden="true" style=${i}>${a.icon}</span>` : t}
      <bdi>${a.label}</bdi>
      ${a.badge ? e`<span part="badge">${a.badge}</span>` : t}
      ${d ? e`<span part="meta">${d}</span>` : t}
      ${a.description ? e`<span part="description">${a.description}</span>` : t}
      ${a.external ? e`<span aria-hidden="true">↗</span>` : t}
    </a>
  `;
}
function a(n, r) {
	return e`
    ${n.copyLink && !r.external ? e`<button
            type="button"
            part="copy"
            aria-label=${n.getText("copy", { label: r.label })}
            @click=${() => void n.copy(r.id)}
          >
            ⧉
          </button>` : t}
    ${r.tooltip ? e`<span part="tooltip" role="tooltip">${r.tooltip}</span>` : t}
    ${n.sectionProgress && n.value === r.id ? e`<span
            part="section-progress"
            style=${`inline-size:calc((100% - var(--war-space-md, 1rem)) * ${n.sectionRatio})`}
          ></span>` : t}
  `;
}
function o(e, t) {
	let n = /* @__PURE__ */ new Map(), r = -1;
	for (let i of t) i.level === 1 && r++, e.palette?.length && n.set(i.item.id, `color:${e.palette[r % e.palette.length]}`);
	return n;
}
function s(r, i) {
	let a = o(r, i), s = i.length, c = r.virtual ? Math.max(0, Math.floor(r.listScroll / 32) - 5) : 0, l = r.virtual ? i.slice(c, c + 30) : i;
	return e`<ul
            part="list"
            style=${r.virtual ? "max-block-size:var(--war-anchor-max-height,15rem)" : t}
            @scroll=${(e) => {
		r.virtual && (r.listScroll = e.target.scrollTop);
	}}
          >
            ${c ? e`<li
                    role="presentation"
                    style=${`min-block-size:${c * 32}px`}
                  ></li>` : t}
            ${l.map((e) => n(r, e, a.get(e.item.id) ?? ""))}
            ${r.virtual && c + l.length < s ? e`<li
                    role="presentation"
                    style=${`min-block-size:${(s - c - l.length) * 32}px`}
                  ></li>` : t}
          </ul>`;
}
function c(e, t) {
	let n = e.locale, r = e.numberingSystem ? { numberingSystem: e.numberingSystem } : {}, i = (t, i = {}) => new Intl.NumberFormat(n, {
		...e.numberFormat,
		...i,
		...r
	}).format(t), a = [];
	return t.count !== void 0 && a.push(i(t.count)), t.amount !== void 0 && a.push(i(t.amount, t.currency ? {
		style: "currency",
		currency: t.currency
	} : t.unit ? {
		style: "unit",
		unit: t.unit
	} : {})), t.date !== void 0 && a.push(new Intl.DateTimeFormat(n, {
		...e.dateFormat,
		...r,
		...e.calendar ? { calendar: e.calendar } : {},
		...e.timeZone ? { timeZone: e.timeZone } : {}
	}).format(new Date(t.date))), a.join(" · ");
}
function l(e, t, n, r) {
	n.disabled ? t.preventDefault() : (e.applyInteraction("click", n.id), e.emitValue("navigate", {
		id: n.id,
		href: r
	}, !0) ? n.external || !r.startsWith("#") || t.ctrlKey || t.metaKey || t.shiftKey || e.routerMode === "none" || (t.preventDefault(), e.updateHash && e.view?.history[e.historyMode === "push" ? "pushState" : "replaceState"](e.view.history.state, "", r), e.goTo(n.id)) : t.preventDefault());
}
export { s as render };
