import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-axis.mjs";
import { t as r } from "./warui-style-map.mjs";
import { r as i, t as a } from "./warui-autocomplete-features.mjs";
i("virtual", { VirtualAxis: n });
// packages/components/dist/components/autocomplete/autocomplete-feature-lists-parts.js
function o(e, t) {
	let n;
	for (let r = Math.min(t, e.length - 1); r >= 0; r--) {
		let t = e[r];
		if (t && "type" in t && t.type === "header") {
			n = t;
			break;
		}
	}
	return n;
}
function s(t, n, i) {
	return e`<div
            part="group-sticky"
            role="presentation"
            style=${r({
		position: "sticky",
		insetBlockStart: "0",
		blockSize: "0",
		overflow: "visible",
		zIndex: "1"
	})}
          >
            <div
              part="group-label group-label-sticky"
              role="presentation"
              style=${r({
		blockSize: `${i}px`,
		boxSizing: "border-box"
	})}
            >
              ${t.renderGroupHeader(n)}
            </div>
          </div>`;
}
function c(t, n, i, a, o) {
	return "type" in n && n.type === "header" ? e`<div
                part="group-label"
                role="presentation"
                style=${r({
		blockSize: `${o}px`,
		boxSizing: "border-box"
	})}
              >
                ${t.renderGroupHeader(n)}
              </div>` : t.renderOption(n, i, a, {
		index: ((e) => i.indexOf(e))(n),
		total: i.length,
		height: o
	});
}
function l(e) {
	let t = [];
	for (let n of e.groupRows ?? []) n.type === "header" ? t.push({
		header: n,
		options: []
	}) : n.type === "option" ? t.at(-1)?.options.push(n.option) : t.length > 0 && (t[t.length - 1].more = n.hidden);
	return t;
}
function u(n, r) {
	return n.multiple && n.groupSelectAll ? e`<button
                  part="group-select"
                  type="button"
                  role="checkbox"
                  tabindex="-1"
                  aria-label=${`Select all in ${r.label}`}
                  aria-checked=${String(n.groupSelectionState(r.key))}
                  @mousedown=${(e) => e.preventDefault()}
                  @click=${() => n.groupSelectionState(r.key) === !0 ? n.deselectGroup(r.key) : n.selectGroup(r.key)}
                ></button>` : t;
}
function d(n, r, i) {
	return e`
        <div
          part="group-label"
          role="presentation"
          id="${n.uid}-group-${i}"
        >
          ${n.collapsibleGroups ? e`<button
                  part="group-toggle"
                  type="button"
                  tabindex="-1"
                  aria-expanded=${String(!r.collapsed)}
                  @mousedown=${(e) => e.preventDefault()}
                  @click=${() => n.toggleGroup(r.key)}
                >
                  ${n.renderGroupHeader(r)}
                </button>` : n.renderGroupHeader(r)}
          ${u(n, r)}
          ${n.showGroupCount ? e`<span part="group-count"
                  >${n.groupTotals?.[r.key] === void 0 ? r.count : `${r.count} / ${n.groupTotals[r.key]}`}</span
                >` : t}
        </div>
  `;
}
function f(n, r, i) {
	return i ? e`<div
                part="group-more"
                role="presentation"
                @mousedown=${(e) => e.preventDefault()}
                @click=${() => n.showMoreInGroup(r.key)}
              >
                ${n.showMoreText} (${i})
              </div>` : t;
}
function p(t, n, r, i, a) {
	let { header: o, options: s, more: c } = n;
	return e`<div
        part="group"
        role="group"
        aria-labelledby="${t.uid}-group-${r}"
      >
        ${d(t, o, r)}
        ${s.map((e) => t.renderOption(e, i, a))}
        ${f(t, o, c)}
      </div>`;
}
function m(t, n, r) {
	n.loadingMoreItems ? r.push(e`<div part="empty loading-more" role="presentation">
        ${t.loadingMoreText}
      </div>`) : n.pageError === void 0 ? n.hasMore && t.effectiveLoadMode === "button" ? r.push(e`<div part="footer" role="presentation">
        <button
          part="load-more"
          type="button"
          tabindex="-1"
          @mousedown=${(e) => e.preventDefault()}
          @click=${() => n.loadMore()}
        >
          ${t.loadMoreText}
        </button>
      </div>`) : !n.hasMore && t.endText !== "" && r.push(e`<div part="empty end" role="presentation">${t.endText}</div>`) : r.push(e`<div part="empty page-error" role="presentation">
        ${t.errorText}
        <button
          part="retry"
          type="button"
          tabindex="-1"
          @mousedown=${(e) => e.preventDefault()}
          @click=${() => n.loadMore()}
        >
          ${t.retryText}
        </button>
      </div>`);
}
function h(t, n, r, i) {
	t.showTotal && n.total !== void 0 && i.push(e`<div part="empty total" role="presentation">
        Showing ${r} of
        ${t.totalCountKind === "estimate" ? "about " : ""}${n.total}${t.totalCountKind === "lower-bound" ? "+" : ""}
      </div>`);
}
// packages/components/dist/components/autocomplete/autocomplete-feature-lists.js
function g(n, i, l) {
	let u = n.getFlatGroupRows(), d = Math.max(1, Math.floor(n.itemHeight) || 32), f = Math.max(0, Math.floor(n.overscan) || 0), p = new (a("virtual")).VirtualAxis({
		count: u.length,
		estimate: d,
		overscan: f * d
	}), { visible: m } = p.visibleRange(n.listScroll, n.listHeight), h = o(u, m.start);
	return e`${n.stickyGroupHeaders && h ? s(n, h, d) : t}
    }
    <div
      part="spacer"
      role="presentation"
      style=${r({
		position: "relative",
		blockSize: `${p.totalSize}px`
	})}
    >
      <div
        part="window"
        role="presentation"
        style=${r({
		position: "absolute",
		insetInline: "0",
		insetBlockStart: `${p.offset(m.start)}px`
	})}
      >
        ${u.slice(m.start, m.end).map((e) => c(n, e, i, l, d))}
      </div>
    </div>`;
}
function _(t, n, i) {
	let a = t.getAxis(), { visible: o } = a.visibleRange(t.listScroll, t.listHeight), s = Math.max(1, Math.floor(t.itemHeight) || 32);
	if (t.getOptionHeight) for (let e = o.start; e < o.end; e++) {
		let r = n[e];
		r && a.measure(e, t.optionHeightFor(r, e), t.listScroll, t.listHeight);
	}
	let c = n.slice(o.start, o.end);
	return e`<div
    part="spacer"
    role="presentation"
    style=${r({
		position: "relative",
		blockSize: `${a.totalSize}px`
	})}
  >
    <div
      part="window"
      role="presentation"
      style=${r({
		position: "absolute",
		insetInline: "0",
		insetBlockStart: `${a.offset(o.start)}px`
	})}
    >
      ${c.map((e, r) => t.renderOption(e, n, i, {
		index: o.start + r,
		total: n.length,
		height: t.getOptionHeight ? t.optionHeightFor(e, o.start + r) : s
	}))}
    </div>
  </div>`;
}
function v(e, t, n) {
	return l(e).map((r, i) => p(e, r, i, t, n));
}
function y(e, n) {
	let r = e.source;
	if (!r || n === 0) return t;
	let i = [];
	return m(e, r, i), h(e, r, n, i), i;
}
i("lists", {
	renderVirtualGroups: g,
	renderVirtual: _,
	renderGroups: v,
	renderPaging: y
});
