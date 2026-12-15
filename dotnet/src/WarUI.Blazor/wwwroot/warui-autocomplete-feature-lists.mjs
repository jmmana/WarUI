import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-axis.mjs";
import { t as r } from "./warui-style-map.mjs";
import { r as i, t as a } from "./warui-autocomplete-features.mjs";
i("virtual", { VirtualAxis: n });
// packages/components/dist/components/autocomplete/autocomplete-feature-lists.js
function o(n, i, o) {
	let s = n.flatGroupRows(), c = Math.max(1, Math.floor(n.itemHeight) || 32), l = Math.max(0, Math.floor(n.overscan) || 0), u = new (a("virtual")).VirtualAxis({
		count: s.length,
		estimate: c,
		overscan: l * c
	}), { visible: d } = u.visibleRange(n.listScroll, n.listHeight), f;
	for (let e = Math.min(d.start, s.length - 1); e >= 0; e--) {
		let t = s[e];
		if (t && "type" in t && t.type === "header") {
			f = t;
			break;
		}
	}
	let p = (e) => i.indexOf(e);
	return e`${n.stickyGroupHeaders && f ? e`<div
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
		blockSize: `${c}px`,
		boxSizing: "border-box"
	})}
            >
              ${n.renderGroupHeader(f)}
            </div>
          </div>` : t}
    <div
      part="spacer"
      role="presentation"
      style=${r({
		position: "relative",
		blockSize: `${u.totalSize}px`
	})}
    >
      <div
        part="window"
        role="presentation"
        style=${r({
		position: "absolute",
		insetInline: "0",
		insetBlockStart: `${u.offset(d.start)}px`
	})}
      >
        ${s.slice(d.start, d.end).map((t) => "type" in t && t.type === "header" ? e`<div
                part="group-label"
                role="presentation"
                style=${r({
		blockSize: `${c}px`,
		boxSizing: "border-box"
	})}
              >
                ${n.renderGroupHeader(t)}
              </div>` : n.renderOption(t, i, o, {
		index: p(t),
		total: i.length,
		height: c
	}))}
      </div>
    </div>`;
}
function s(t, n, i) {
	let a = t.axis(), { visible: o } = a.visibleRange(t.listScroll, t.listHeight), s = Math.max(1, Math.floor(t.itemHeight) || 32);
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
function c(n, r, i) {
	let a = [];
	for (let e of n.groupRows ?? []) e.type === "header" ? a.push({
		header: e,
		options: []
	}) : e.type === "option" ? a.at(-1)?.options.push(e.option) : a.length > 0 && (a[a.length - 1].more = e.hidden);
	return a.map(({ header: a, options: o, more: s }, c) => e`<div
        part="group"
        role="group"
        aria-labelledby="${n.uid}-group-${c}"
      >
        <div
          part="group-label"
          role="presentation"
          id="${n.uid}-group-${c}"
        >
          ${n.collapsibleGroups ? e`<button
                  part="group-toggle"
                  type="button"
                  tabindex="-1"
                  aria-expanded=${String(!a.collapsed)}
                  @mousedown=${(e) => e.preventDefault()}
                  @click=${() => n.toggleGroup(a.key)}
                >
                  ${n.renderGroupHeader(a)}
                </button>` : n.renderGroupHeader(a)}
          ${n.multiple && n.groupSelectAll ? e`<button
                  part="group-select"
                  type="button"
                  role="checkbox"
                  tabindex="-1"
                  aria-label=${`Select all in ${a.label}`}
                  aria-checked=${String(n.groupSelectionState(a.key))}
                  @mousedown=${(e) => e.preventDefault()}
                  @click=${() => n.groupSelectionState(a.key) === !0 ? n.deselectGroup(a.key) : n.selectGroup(a.key)}
                ></button>` : t}
          ${n.showGroupCount ? e`<span part="group-count"
                  >${n.groupTotals?.[a.key] === void 0 ? a.count : `${a.count} / ${n.groupTotals[a.key]}`}</span
                >` : t}
        </div>
        ${o.map((e) => n.renderOption(e, r, i))}
        ${s ? e`<div
                part="group-more"
                role="presentation"
                @mousedown=${(e) => e.preventDefault()}
                @click=${() => n.showMoreInGroup(a.key)}
              >
                ${n.showMoreText} (${s})
              </div>` : t}
      </div>`);
}
function l(n, r) {
	let i = n.source;
	if (!i || r === 0) return t;
	let a = [];
	return i.loadingMoreItems ? a.push(e`<div part="empty loading-more" role="presentation">
        ${n.loadingMoreText}
      </div>`) : i.pageError === void 0 ? i.hasMore && n.effectiveLoadMode === "button" ? a.push(e`<div part="footer" role="presentation">
        <button
          part="load-more"
          type="button"
          tabindex="-1"
          @mousedown=${(e) => e.preventDefault()}
          @click=${() => i.loadMore()}
        >
          ${n.loadMoreText}
        </button>
      </div>`) : !i.hasMore && n.endText !== "" && a.push(e`<div part="empty end" role="presentation">${n.endText}</div>`) : a.push(e`<div part="empty page-error" role="presentation">
        ${n.errorText}
        <button
          part="retry"
          type="button"
          tabindex="-1"
          @mousedown=${(e) => e.preventDefault()}
          @click=${() => i.loadMore()}
        >
          ${n.retryText}
        </button>
      </div>`), n.showTotal && i.total !== void 0 && a.push(e`<div part="empty total" role="presentation">
        Showing ${r} of
        ${n.totalCountKind === "estimate" ? "about " : ""}${i.total}${n.totalCountKind === "lower-bound" ? "+" : ""}
      </div>`), a;
}
i("lists", {
	renderVirtualGroups: o,
	renderVirtual: s,
	renderGroups: c,
	renderPaging: l
});
