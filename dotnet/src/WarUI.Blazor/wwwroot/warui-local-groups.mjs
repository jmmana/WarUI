import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { t as r } from "./warui-features2.mjs";
// packages/components/dist/components/data-view/features/local-groups.js
function i(t, i, a) {
	let { level: o, headerClass: s, sticky: c, template: l, id: u, position: d } = a;
	return e`<div
    role="heading"
    aria-level=${o + 3}
    part="group-header"
    class=${s(i)}
    data-key=${i.key}
    data-sticky=${String(c.on)}
    style=${n(c.on ? { "inset-block-start": c.top } : {})}
  >
    ${r.renderGroupCheckbox?.(t, i)}${f(l, u, i, t, d)}
  </div>`;
}
function a(t, i, a, o) {
	let { id: c, entries: l } = a;
	return e`<div
    role="group"
    id="${c}-region"
    aria-labelledby="${c}-header"
    style=${n(r.sectionStyle?.(i, t.groupOptions) ?? {})}
  >
    ${s(i, t)}
    ${l.map(([e, n], r) => t.rowTemplate(e, n, o.index++, l[r - 1]?.[1]))}
  </div>`;
}
function o(n) {
	let r = { index: 0 };
	return e`${n.localGroups.map((o, s) => {
		let u = d(o, n, s), { level: f, position: p } = u;
		return e`<div
      role="presentation"
      part="group"
      data-level=${f}
      style=${c(f, n)}
    >
      ${i(n, o, u)}
      ${o.collapsed ? t : a(n, o, u, r)}
      ${o.summaryText && p !== "header" && !o.collapsed ? e`<div part="group-footer">${o.summaryText}</div>` : t}
      ${l(n, o)}
    </div>`;
	})}${u(n)}`;
}
function s(n, r) {
	return n.count === 0 && r.groupOptions?.emptyGroupMessage ? e`<div part="group-empty">
                      ${r.groupOptions.emptyGroupMessage}
                    </div>` : t;
}
function c(e, t) {
	return n({
		"padding-inline-start": `${e * t.groupIndent}px`,
		"--war-data-view-section-spacing": r.sectionGapFor?.(t.groupOptions) ?? "0px"
	});
}
function l(n, r) {
	return n.groupOptions?.groupFooterTemplate && !r.collapsed ? e`<div part="group-footer">
              ${n.safeTemplate(() => n.groupOptions.groupFooterTemplate(r))}
            </div>` : t;
}
function u(n) {
	return n.groupOptions?.grandTotal ? e`<div part="grand-total">
          ${r.grandTotalText?.(n.visible().map(([, e]) => e), n.groupOptions)}
        </div>` : t;
}
function d(e, t, n) {
	let i = e.entries, a = t.layoutGroupHeaderTemplates?.[t.layout] ?? t.groupHeaderTemplate, o = `group-${n}`, s = (e) => {
		let n = t.groupOptions?.groupHeaderClass;
		return (typeof n == "function" ? n(e) : n) ?? "";
	}, c = e.level ?? 0, l = t.groupOptions?.groupSummaryPosition ?? "header";
	return {
		level: c,
		headerClass: s,
		sticky: r.stickyFor?.(t.stickyGroupHeaders, c) ?? {
			on: t.stickyGroupHeaders === !0,
			top: "0px"
		},
		template: a,
		id: o,
		position: l,
		entries: i
	};
}
function f(n, i, a, o, s) {
	return n ? e`<div
                role="button"
                tabindex="0"
                id="${i}-header"
                aria-setsize=${a.siblings ?? t}
                aria-posinset=${a.position ?? t}
                aria-expanded=${String(!a.collapsed)}
                aria-controls="${i}-region"
                @click=${(e) => r.isGroupToggleEvent?.(e) !== !1 && a.toggle()}
                @keydown=${(e) => {
		e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), a.toggle());
	}}
              >
                ${o.safeTemplate(() => n(a))}
              </div>` : e`<button
                type="button"
                id="${i}-header"
                aria-setsize=${a.siblings ?? t}
                aria-posinset=${a.position ?? t}
                aria-expanded=${String(!a.collapsed)}
                aria-controls="${i}-region"
                @click=${() => a.toggle()}
              >
                ${a.label}${a.countText ? ` ${a.countText}` : ""}${a.summaryText && s !== "footer" ? ` — ${a.summaryText}` : ""}
              </button>`;
}
export { o as render };
