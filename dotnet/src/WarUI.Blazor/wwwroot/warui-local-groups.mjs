import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { t as r } from "./warui-features2.mjs";
// packages/components/dist/components/data-view/features/local-groups.js
function i(i) {
	let a = 0;
	return e`${i.localGroups.map((o, s) => {
		let c = o.entries, l = i.layoutGroupHeaderTemplates?.[i.layout] ?? i.groupHeaderTemplate, u = `group-${s}`, d = (e) => {
			let t = i.groupOptions?.groupHeaderClass;
			return (typeof t == "function" ? t(e) : t) ?? "";
		}, f = o.level ?? 0, p = i.groupOptions?.groupSummaryPosition ?? "header", m = r.stickyFor?.(i.stickyGroupHeaders, f) ?? {
			on: i.stickyGroupHeaders === !0,
			top: "0px"
		};
		return e`<div
      role="presentation"
      part="group"
      data-level=${f}
      style=${n({
			"padding-inline-start": `${f * i.groupIndent}px`,
			"--war-data-view-section-spacing": r.sectionGapFor?.(i.groupOptions) ?? "0px"
		})}
    >
      <div
        role="heading"
        aria-level=${f + 3}
        part="group-header"
        class=${d(o)}
        data-key=${o.key}
        data-sticky=${String(m.on)}
        style=${n(m.on ? { "inset-block-start": m.top } : {})}
      >
        ${r.renderGroupCheckbox?.(i, o)}${l ? e`<div
                role="button"
                tabindex="0"
                id="${u}-header"
                aria-setsize=${o.siblings ?? t}
                aria-posinset=${o.position ?? t}
                aria-expanded=${String(!o.collapsed)}
                aria-controls="${u}-region"
                @click=${(e) => r.isGroupToggleEvent?.(e) !== !1 && o.toggle()}
                @keydown=${(e) => {
			e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), o.toggle());
		}}
              >
                ${i.safeTemplate(() => l(o))}
              </div>` : e`<button
                type="button"
                id="${u}-header"
                aria-setsize=${o.siblings ?? t}
                aria-posinset=${o.position ?? t}
                aria-expanded=${String(!o.collapsed)}
                aria-controls="${u}-region"
                @click=${() => o.toggle()}
              >
                ${o.label}${o.countText ? ` ${o.countText}` : ""}${o.summaryText && p !== "footer" ? ` — ${o.summaryText}` : ""}
              </button>`}
      </div>
      ${o.collapsed ? t : e`<div
              role="group"
              id="${u}-region"
              aria-labelledby="${u}-header"
              style=${n(r.sectionStyle?.(o, i.groupOptions) ?? {})}
            >
              ${o.count === 0 && i.groupOptions?.emptyGroupMessage ? e`<div part="group-empty">
                      ${i.groupOptions.emptyGroupMessage}
                    </div>` : t}
              ${c.map(([e, t], n) => i.rowTemplate(e, t, a++, c[n - 1]?.[1]))}
            </div>`}
      ${o.summaryText && p !== "header" && !o.collapsed ? e`<div part="group-footer">${o.summaryText}</div>` : t}
      ${i.groupOptions?.groupFooterTemplate && !o.collapsed ? e`<div part="group-footer">
              ${i.safeTemplate(() => i.groupOptions.groupFooterTemplate(o))}
            </div>` : t}
    </div>`;
	})}${i.groupOptions?.grandTotal ? e`<div part="grand-total">
          ${r.grandTotalText?.(i.visible().map(([, e]) => e), i.groupOptions)}
        </div>` : t}`;
}
export { i as render };
