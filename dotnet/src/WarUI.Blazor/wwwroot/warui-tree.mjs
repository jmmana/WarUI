import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/combo-box/features/tree.js
function r(r, i, a) {
	let o = r.typed ? r.inputValue.trim().toLowerCase() : "";
	return i.map((s) => {
		let c = r.treeByOption.get(s.id);
		if (!c) return t;
		let l = c.node.parent?.children ?? r.tree?.nodes ?? [], u = a?.id === s.id, d = r.multiple ? r.checkState(c) : "none", f = c.node.label, p = o ? f.toLowerCase().indexOf(o) : -1;
		return e`<div
      part=${`option${u ? " option-active" : ""}${c.matched ? " option-matched" : ""}`}
      role="treeitem"
      id=${r.optionDomId(s)}
      aria-level=${c.depth + 1}
      aria-setsize=${l.length}
      aria-posinset=${l.indexOf(c.node) + 1}
      aria-expanded=${c.hasChildren ? String(c.expanded) : t}
      aria-selected=${r.multiple ? t : String(r.isSelected(s))}
      aria-checked=${r.multiple && r.checkboxes ? d === "some" ? "mixed" : String(d === "all") : t}
      aria-disabled=${s.disabled ? "true" : t}
      style=${n({ paddingInlineStart: `${c.depth * r.indentSize}px` })}
      @mousedown=${(e) => e.preventDefault()}
      @click=${() => r.choose(s)}
      @mousemove=${() => {
			!u && !s.disabled && (r.tracker.setActiveIndex(i.indexOf(s)), r.requestUpdate());
		}}
    >
      <span
        part="tree-toggle"
        aria-hidden="true"
        @click=${(e) => {
			e.stopPropagation(), c.hasChildren && r.toggleNode(c);
		}}
        >${c.hasChildren ? c.loading ? "…" : c.expanded ? "▾" : "▸" : ""}</span
      >${r.multiple && r.checkboxes ? e`<span part="checkbox" aria-hidden="true"
              >${d === "all" ? "☑" : d === "some" ? "▣" : "☐"}</span
            >` : t}${p >= 0 ? e`${f.slice(0, p)}<mark part="match"
                >${f.slice(p, p + o.length)}</mark
              >${f.slice(p + o.length)}` : f}
    </div>`;
	});
}
export { r as render };
