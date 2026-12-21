import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/combo-box/features/tree.js
function r(t, n) {
	return e`<span
    part="tree-toggle"
    aria-hidden="true"
    @click=${(e) => {
		e.stopPropagation(), n.hasChildren && t.toggleNode(n);
	}}
    >${n.hasChildren ? n.loading ? "…" : n.expanded ? "▾" : "▸" : ""}</span
  >`;
}
function i(n, r) {
	return n.multiple && n.checkboxes ? e`<span part="checkbox" aria-hidden="true"
        >${r === "all" ? "☑" : r === "some" ? "▣" : "☐"}</span
      >` : t;
}
function a(t, n, r) {
	return r >= 0 ? e`${t.slice(0, r)}<mark part="match"
          >${t.slice(r, r + n.length)}</mark
        >${t.slice(r + n.length)}` : t;
}
function o(o, s, c, l, u) {
	let d = o.treeByOption.get(s.id);
	if (!d) return t;
	let f = d.node.parent?.children ?? o.tree?.nodes ?? [], p = l?.id === s.id, m = o.multiple ? o.checkState(d) : "none", h = d.node.label, g = u ? h.toLowerCase().indexOf(u) : -1;
	return e`<div
    part=${`option${p ? " option-active" : ""}${d.matched ? " option-matched" : ""}`}
    role="treeitem"
    id=${o.optionDomId(s)}
    aria-level=${d.depth + 1}
    aria-setsize=${f.length}
    aria-posinset=${f.indexOf(d.node) + 1}
    aria-expanded=${d.hasChildren ? String(d.expanded) : t}
    aria-selected=${o.multiple ? t : String(o.isSelected(s))}
    aria-checked=${o.multiple && o.checkboxes ? m === "some" ? "mixed" : String(m === "all") : t}
    aria-disabled=${s.disabled ? "true" : t}
    style=${n({ paddingInlineStart: `${d.depth * o.indentSize}px` })}
    @mousedown=${(e) => e.preventDefault()}
    @click=${() => o.choose(s)}
    @mousemove=${() => {
		!p && !s.disabled && (o.tracker.setActiveIndex(c.indexOf(s)), o.requestUpdate());
	}}
  >
    ${r(o, d)}${i(o, m)}${a(h, u, g)}
  </div>`;
}
function s(e, t, n) {
	let r = e.typed ? e.inputValue.trim().toLowerCase() : "";
	return t.map((i) => o(e, i, t, n, r));
}
export { s as render };
