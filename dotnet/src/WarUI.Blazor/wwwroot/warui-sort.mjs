import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-view/features/sort.js
function n(n) {
	let r = n.sortDescriptors, i = (e) => n.sortOptions.find((t) => t.field === e)?.label ?? e, a = r.length >= Math.max(1, n.maxSortLevels);
	return e`<ol part="sort-levels" aria-label="Sort levels">
    ${r.map((t, a) => e`<li
          part="sort-level"
          aria-label=${`Sort level ${a + 1} of ${r.length}: ${i(t.field)}, ${t.direction === "desc" ? "descending" : "ascending"}`}
        >
          <select
            part="sort-level-field"
            aria-label=${`Field for level ${a + 1}`}
            @change=${(e) => {
		let r = n.getSort();
		r[a] = {
			...t,
			field: e.target.value
		}, n.setSort(r, "user");
	}}
          >
            ${n.sortOptions.map((n) => e`<option
                  value=${n.field}
                  ?selected=${n.field === t.field}
                  ?disabled=${n.field !== t.field && r.some((e) => e.field === n.field)}
                >
                  ${n.label ?? n.field}
                </option>`)}
          </select>
          <button
            type="button"
            part="sort-level-direction"
            aria-label=${t.direction === "desc" ? "Sort ascending" : "Sort descending"}
            @click=${() => {
		let e = n.getSort();
		e[a] = {
			...t,
			direction: t.direction === "desc" ? "asc" : "desc"
		}, n.setSort(e, "user");
	}}
          >
            ${t.direction === "desc" ? "↓" : "↑"}
          </button>
          <button
            type="button"
            part="sort-level-up"
            aria-label=${`Move level ${a + 1} up`}
            ?disabled=${a === 0}
            @click=${() => n.moveSortLevel(a, a - 1, "user")}
          >
            ▲
          </button>
          <button
            type="button"
            part="sort-level-down"
            aria-label=${`Move level ${a + 1} down`}
            ?disabled=${a === r.length - 1}
            @click=${() => n.moveSortLevel(a, a + 1, "user")}
          >
            ▼
          </button>
          <button
            type="button"
            part="sort-level-remove"
            aria-label=${`Remove level ${a + 1}`}
            @click=${() => n.removeSortLevel(a, "user")}
          >
            ✕
          </button>
        </li>`)}
    <li part="sort-level-actions">
      <button
        type="button"
        part="sort-add-level"
        ?disabled=${a || r.length >= n.sortOptions.length}
        @click=${() => n.addSortLevel(void 0, "asc", "user")}
      >
        Add level
      </button>
      ${a ? e`<span part="sort-level-hint">Maximum levels reached</span>` : t}
      <button
        type="button"
        part="sort-reset"
        ?disabled=${!r.length}
        @click=${() => n.setSort(null, "user")}
      >
        Reset
      </button>
    </li>
  </ol>`;
}
function r(r) {
	if (!r.sortOptions.length) return t;
	let i = r.sortDescriptors[0], a = [...r.showUnsorted ? [{
		field: null,
		label: "Unsorted"
	}] : [], ...r.sortOptions.map((e) => ({
		field: e.field,
		label: e.label ?? e.field
	}))], o = (e) => {
		let t = r.sortOptions.find((t) => t.field === e);
		r.setSort(e === null ? null : {
			field: e,
			direction: i?.field === e ? i.direction : t?.defaultDirection ?? "asc"
		}, "user"), r.sortMenuOpen = !1, r.updateComplete.then(() => r.renderRoot.querySelector("[part=\"sort-button\"]")?.focus());
	};
	return e`<div part="sort" role="group" aria-label="Sort">
    <button
      type="button"
      part="sort-button"
      ?disabled=${r.mode === "server" && r.serverCapabilities.sort === !1}
      title=${r.mode === "server" && r.serverCapabilities.sort === !1 ? "The server does not support sorting" : ""}
      aria-haspopup="listbox"
      aria-expanded=${String(r.sortMenuOpen)}
      @click=${() => {
		r.sortMenuOpen = !r.sortMenuOpen, r.sortMenuOpen && r.updateComplete.then(() => r.renderRoot.querySelector("[part=\"sort-option\"][aria-selected=\"true\"], [part=\"sort-option\"]")?.focus());
	}}
      @keydown=${(e) => {
		e.key === "ArrowDown" && !r.sortMenuOpen && (e.preventDefault(), e.currentTarget.click());
	}}
    >
      ${r.sortLabel()}
    </button>
    ${r.showSortDirection ? e`<button
            type="button"
            part="sort-direction"
            aria-pressed=${String(i?.direction === "desc")}
            aria-label=${i?.direction === "desc" ? "Sort ascending" : "Sort descending"}
            ?disabled=${!i}
            @click=${() => i && r.setSort({
		field: i.field,
		direction: i.direction === "desc" ? "asc" : "desc"
	}, "user")}
          >
            ${i?.direction === "desc" ? "↓" : "↑"}
          </button>` : t}
    ${r.sortMenuOpen && r.multiSort ? n(r) : r.sortMenuOpen ? e`<div
              role="listbox"
              part="sort-list"
              aria-label="Sort by"
              @keydown=${(e) => {
		let t = [...r.renderRoot.querySelectorAll("[part=\"sort-option\"]")], n = t.indexOf(e.target);
		if (e.key === "ArrowDown") t[Math.min(t.length - 1, n + 1)]?.focus();
		else if (e.key === "ArrowUp") t[Math.max(0, n - 1)]?.focus();
		else if (e.key === "Escape") r.sortMenuOpen = !1, r.updateComplete.then(() => r.renderRoot.querySelector("[part=\"sort-button\"]")?.focus());
		else if (e.key === "Enter" || e.key === " ") e.preventDefault(), e.target.click();
		else return;
		e.preventDefault();
	}}
            >
              ${a.map((t) => e`<div
                    role="option"
                    part="sort-option"
                    tabindex="-1"
                    aria-selected=${String((i?.field ?? null) === t.field)}
                    @click=${() => o(t.field)}
                  >
                    ${t.label}
                  </div>`)}
            </div>` : t}
  </div>`;
}
export { n as multiSortPanel, r as render };
